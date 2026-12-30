import { vi } from "vitest"

import { version } from "../package.json"
import { ForbiddenError, NotFoundError, PrismicError, createWriteClient } from "../src"
import { getWaitTime, it } from "./it"
import { model } from "./setup.global"

// The Migration API is slow and has low rate limits.
vi.setConfig({ testTimeout: 20000 })

// Requests to the same host share a queue. A new host for each client keeps mocked tests fast.
function createMockedClient(response: Response) {
	return createWriteClient("example", {
		writeToken: "token",
		migrationAPIEndpoint: `https://${crypto.randomUUID()}.example.com`,
		fetch: vi.fn(async () => response.clone()),
	})
}

it("does not throttle the first request", async ({ expect }) => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	expect(await getWaitTime(() => client.publishMigrationRelease())).toBe(0)
})

it("waits between requests and retries rate limited requests", async ({ expect }) => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	const headers = { "retry-after": "5" }
	vi.mocked(client.fetchFn).mockResolvedValueOnce(new Response(null, { status: 429, headers }))
	let times: number[] = []
	await getWaitTime(async () => {
		const start = performance.now()
		const publish = async () => {
			await client.publishMigrationRelease()

			return performance.now() - start
		}
		times = await Promise.all([publish(), publish(), publish()])
	})
	// The first request is rate limited, so it finishes last.
	expect(times[1]).toBeCloseTo(1500, -2)
	expect(times[2]).toBeCloseTo(3000, -2)
	expect(times[0]).toBeCloseTo(5000, -2)
	expect(client.fetchFn).toHaveBeenCalledTimes(4)
})

it("sends the token and version", async ({ expect }) => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	await client.publishMigrationRelease()
	const [url, init] = vi.mocked(client.fetchFn).mock.lastCall!
	expect(url).toBe(new URL("migration-release/publish", client.migrationAPIEndpoint).toString())
	expect(init).toMatchObject({
		method: "POST",
		body: "{}",
		headers: {
			"content-type": "application/json",
			"x-client": `prismicio-client/${version}`,
			authorization: "Bearer token",
			repository: "example",
		},
	})
})

it("throws a ForbiddenError with the authorizer's message on a 403 response", async ({
	expect,
}) => {
	const client = createMockedClient(Response.json({ Message: "denied" }, { status: 403 }))
	const res = client.publishMigrationRelease()
	await expect(res).rejects.toThrow(ForbiddenError)
	await expect(res).rejects.toThrow("denied")
})

it("publishes the migration release and returns the total", async ({
	expect,
	isolatedWriteClient,
	migration,
}) => {
	migration.createDocument(
		{
			type: model.id,
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await isolatedWriteClient.migrate(migration)
	const result = await isolatedWriteClient.publishMigrationRelease()
	expect(result).toStrictEqual({ totalItems: 1 })
})

it("throws if using an invalid token", async ({ expect, writeClient }) => {
	writeClient.writeToken = "invalid"
	await expect(() => writeClient.publishMigrationRelease()).rejects.toThrow(ForbiddenError)
})

it("throws a NotFoundError on a 404 response", async ({ expect }) => {
	const client = createMockedClient(Response.json({ message: "not found" }, { status: 404 }))
	await expect(() => client.publishMigrationRelease()).rejects.toThrow(NotFoundError)
})

it("throws a PrismicError on a 500 response", async ({ expect }) => {
	const client = createMockedClient(Response.json({ message: "server error" }, { status: 500 }))
	await expect(() => client.publishMigrationRelease()).rejects.toThrow(PrismicError)
})

it("supports fetch options", async ({ expect, isolatedWriteClient, migration }) => {
	migration.createDocument(
		{
			type: model.id,
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await isolatedWriteClient.migrate(migration)
	await isolatedWriteClient.publishMigrationRelease({
		fetchOptions: { cache: "no-cache", headers: { foo: "bar" } },
	})
	expect(isolatedWriteClient.fetchFn).toHaveBeenCalledWith(
		expect.anything(),
		expect.objectContaining({
			cache: "no-cache",
			headers: expect.objectContaining({
				foo: "bar",
			}),
		}),
	)
})

it("supports the client's fetch options", async ({ expect }) => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	const { signal } = new AbortController()
	client.fetchOptions = { cache: "no-cache", headers: { foo: "bar" }, signal }
	await client.publishMigrationRelease()
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]
	expect(init).toMatchObject({ cache: "no-cache", headers: { foo: "bar" } })
	expect(init?.signal).toBe(signal)
})

it("supports signal", async ({ expect, writeClient }) => {
	await expect(() =>
		writeClient.publishMigrationRelease({ signal: AbortSignal.abort() }),
	).rejects.toThrow(/aborted/i)
})
