import { vi } from "vitest"

import { it, mockResponses } from "./it"

it("returns list of tags", async ({ expect, client, docs }) => {
	const res = await client.getTags()
	expect(res).toHaveLength(2)
	expect(res).toContain(docs.default.tags[0])
	expect(res).toContain(docs.default2.tags[0])
})

it("uses form endpoint if available", async ({ expect, client, endpoint }) => {
	await client.getTags()
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toBe(new URL("tags", endpoint).toString())
})

it("sends access token to the form endpoint", async ({ expect, client, accessToken }) => {
	client.accessToken = accessToken
	await client.getTags()
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam("access_token", accessToken)
})

it("uses repo meta if tags form is undefined", async ({ expect, client }) => {
	vi.mocked(client.fetchFn).mockResolvedValue(Response.json({ tags: ["foo"], forms: {} }))
	const res = await client.getTags()
	expect(res).toStrictEqual(["foo"])
})

it("uses cached repository within the client's repository cache TTL", async ({
	expect,
	client,
}) => {
	vi.useFakeTimers({ toFake: ["Date", "performance"] })
	await client.getTags()
	await client.getTags()
	vi.advanceTimersByTime(5000)
	await client.getTags()
	expect(client).toHaveFetchedRepoTimes(2)
	vi.useRealTimers()
})

it("uses repo meta if the form endpoint fails", async ({ expect, client }) => {
	const forms = { tags: { action: "https://example.com/tags" } }
	vi.mocked(client.fetchFn).mockImplementation(async (url) =>
		url === forms.tags.action
			? Response.json([], { status: 500 })
			: Response.json({ tags: ["foo"], forms }),
	)
	expect(await client.getTags()).toStrictEqual(["foo"])
})

it("sends fetch options with the repository request", async ({ expect, client }) => {
	mockResponses(client, { repository: Response.json({ tags: ["foo"], forms: {} }) })
	const fetchOptions = { headers: { foo: "bar" } }
	expect(await client.getTags({ fetchOptions })).toStrictEqual(["foo"])
	expect(client).toHaveFetchedRepo({}, fetchOptions)
})
