import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, endpoint, getRepositoryRequests, masterRef } from "./utils.ts"

test("returns a content api url", async () => {
	const client = createTestClient()
	const res = new URL(await client.buildQueryURL())
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

test("includes master ref", async () => {
	const client = createTestClient()
	const res = await client.buildQueryURL()
	assert.equal(new URL(res).searchParams.get("ref"), masterRef)
})

test("supports params", async () => {
	const client = createTestClient()
	const res = await client.buildQueryURL({ lang: "fr-fr", page: 2 })
	assert.equal(new URL(res).searchParams.get("lang"), "fr-fr")
	assert.equal(new URL(res).searchParams.get("page"), "2")
})

test("supports default params", async () => {
	const client = createTestClient()
	client.defaultParams = { lang: "fr-fr" }
	const res = await client.buildQueryURL({ page: 2 })
	assert.equal(new URL(res).searchParams.get("lang"), "fr-fr")
	assert.equal(new URL(res).searchParams.get("page"), "2")
})

test("uses cached repository metadata within the client's repository cache TTL", async (t) => {
	const client = createTestClient()
	await client.buildQueryURL()
	await client.buildQueryURL()
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.buildQueryURL()
	assert.equal(getRepositoryRequests(client).length, 2)
})

test("supports fetch options", async () => {
	const client = createTestClient()
	await client.buildQueryURL({ fetchOptions: { cache: "no-cache" } })
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
		cache: "no-cache",
	})
})

test("supports default fetch options", async () => {
	const client = createTestClient()
	client.fetchOptions = { cache: "no-cache" }
	await client.buildQueryURL({ fetchOptions: { headers: { foo: "bar" } } })
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls.at(-1)?.arguments[1], {
		cache: "no-cache",
		headers: { foo: "bar" },
	})
})

test("supports signal", async () => {
	const client = createTestClient()
	await assert.rejects(
		async () => client.buildQueryURL({ fetchOptions: { signal: AbortSignal.abort() } }),
		/aborted/,
	)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.buildQueryURL(),
		client.buildQueryURL(),
		client.buildQueryURL({ signal: controller1.signal }),
		client.buildQueryURL({ signal: controller1.signal }),
		client.buildQueryURL({ signal: controller2.signal }),
		client.buildQueryURL({ signal: controller2.signal }),
	])
	await client.buildQueryURL()
	assert.equal(getRepositoryRequests(client).length, 3)
})
