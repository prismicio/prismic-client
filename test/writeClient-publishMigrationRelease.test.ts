import assert from "node:assert/strict"
import { test } from "node:test"

import {
	ForbiddenError,
	NotFoundError,
	PrismicError,
	createWriteClient,
	createMigration,
} from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import {
	createTestRepository,
	createTestWriteClient,
	getWaitTime,
	mockFetch,
	queueResponses,
} from "./utils.ts"

function createMockedClient(response: Response) {
	return mockFetch(
		createWriteClient("example", {
			writeToken: "token",
			migrationAPIEndpoint: `https://${crypto.randomUUID()}.example.com`,
			fetch: async () => response.clone(),
		}),
	)
}

test("does not throttle the first request", async () => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	assert.equal(await getWaitTime(() => client.publishMigrationRelease()), 0)
})

test("waits between requests and retries rate limited requests", async () => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	const headers = { "retry-after": "5" }
	queueResponses(client, async () => new Response(null, { status: 429, headers }))
	let times: number[] = []
	await getWaitTime(async () => {
		const start = performance.now()
		const publish = async () => {
			await client.publishMigrationRelease()

			return performance.now() - start
		}
		times = await Promise.all([publish(), publish(), publish()])
	})
	assert.ok(Math.abs(times[1] - 1500) < 50)
	assert.ok(Math.abs(times[2] - 3000) < 50)
	assert.ok(Math.abs(times[0] - 5000) < 50)
	assert.equal(client.fetchFn.mock.callCount(), 4)
})

test("sends the token and version", async () => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	await client.publishMigrationRelease()
	const [url, init] = client.fetchFn.mock.calls.at(-1)!.arguments
	assert.equal(url, new URL("migration-release/publish", client.migrationAPIEndpoint).toString())
	assert.partialDeepStrictEqual(init, {
		method: "POST",
		body: "{}",
		headers: {
			"content-type": "application/json",
			"x-client": `prismicio-client/${pkg.version}`,
			authorization: "Bearer token",
			repository: "example",
		},
	})
})

test("throws a ForbiddenError with the authorizer's message on a 403 response", async () => {
	const client = createMockedClient(Response.json({ Message: "denied" }, { status: 403 }))
	const res = client.publishMigrationRelease()
	await assert.rejects(res, ForbiddenError)
	await assert.rejects(res, /denied/)
})

test("publishes the migration release and returns the total", async (t) => {
	const isolatedWriteClient = createTestWriteClient(await createTestRepository(t))
	const migration = createMigration()
	migration.createDocument(
		{
			type: "page",
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await isolatedWriteClient.migrate(migration)
	const result = await isolatedWriteClient.publishMigrationRelease()
	assert.deepEqual(result, { totalItems: 1 })
})

test("throws if using an invalid token", async () => {
	const writeClient = createTestWriteClient()
	writeClient.writeToken = "invalid"
	await assert.rejects(async () => writeClient.publishMigrationRelease(), ForbiddenError)
})

test("throws a NotFoundError on a 404 response", async () => {
	const client = createMockedClient(Response.json({ message: "not found" }, { status: 404 }))
	await assert.rejects(async () => client.publishMigrationRelease(), NotFoundError)
})

test("throws a PrismicError on a 500 response", async () => {
	const client = createMockedClient(Response.json({ message: "server error" }, { status: 500 }))
	await assert.rejects(async () => client.publishMigrationRelease(), PrismicError)
})

test("supports fetch options", async () => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	const fetchOptions = { cache: "no-cache", headers: { foo: "bar" } } as const
	await client.publishMigrationRelease({ fetchOptions })
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)!.arguments[1], fetchOptions)
})

test("supports the client's fetch options", async () => {
	const client = createMockedClient(Response.json({ totalItems: 0 }, { status: 202 }))
	const { signal } = new AbortController()
	client.fetchOptions = { cache: "no-cache", headers: { foo: "bar" }, signal }
	await client.publishMigrationRelease()
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]
	assert.partialDeepStrictEqual(init, { cache: "no-cache", headers: { foo: "bar" } })
	assert.equal(init?.signal, signal)
})

test("supports signal", async () => {
	const writeClient = createTestWriteClient()
	await assert.rejects(
		async () => writeClient.publishMigrationRelease({ signal: AbortSignal.abort() }),
		/aborted/i,
	)
})
