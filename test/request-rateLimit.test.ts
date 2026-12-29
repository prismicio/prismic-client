import { expect, it, vi } from "vitest"

import { createClient } from "../src"

const setup = (headers: HeadersInit) => {
	vi.useFakeTimers()

	let searches = 0
	const client = createClient("example", {
		fetch: async (url) => {
			if (!url.includes("/documents/search")) {
				return Response.json({
					refs: [{ id: "master", ref: "ref", label: "Master", isMasterRef: true }],
				})
			}

			searches++

			return searches === 1
				? Response.json({}, { status: 429, headers })
				: Response.json({ results: [] })
		},
	})

	return { client, getSearches: () => searches }
}

it.for([
	{ name: "without a retry-after header", headers: {}, delay: 1500 },
	{ name: "with an invalid retry-after header", headers: { "retry-after": "foo" }, delay: 1500 },
	{ name: "with a retry-after header", headers: { "retry-after": "1" }, delay: 1000 },
	{ name: "with a retry-after header of 0", headers: { "retry-after": "0" }, delay: 0 },
])("waits $delay ms to retry a 429 response $name", async ({ headers, delay }) => {
	const { client, getSearches } = setup(headers as HeadersInit)

	const res = client.get()

	if (delay > 0) {
		await vi.advanceTimersByTimeAsync(delay - 1)
		expect(getSearches()).toBe(1)
	}

	await vi.advanceTimersByTimeAsync(1)
	expect(getSearches()).toBe(2)
	await expect(res).resolves.toStrictEqual({ results: [] })
})
