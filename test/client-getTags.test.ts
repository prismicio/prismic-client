import assert from "node:assert/strict"
import { test } from "node:test"

import {
	accessToken,
	createTestClient,
	docs,
	endpoint,
	getRepositoryRequests,
	queueResponses,
} from "./utils.ts"

test("returns list of tags", async () => {
	const client = createTestClient()
	const res = await client.getTags()
	assert.equal(res.length, 2)
	assert.ok(res.includes(docs.default.tags[0]))
	assert.ok(res.includes(docs.default2.tags[0]))
})

test("uses form endpoint if available", async () => {
	const client = createTestClient()
	await client.getTags()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(url, new URL("tags", endpoint).toString())
})

test("sends access token to the form endpoint", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	await client.getTags()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.get("access_token"), accessToken)
})

test("uses repo meta if tags form is undefined", async () => {
	const client = createTestClient()
	queueResponses(client, async () => Response.json({ tags: ["foo"], forms: {} }))
	const res = await client.getTags()
	assert.deepEqual(res, ["foo"])
})

test("uses cached repository within the client's repository cache TTL", async (t) => {
	const client = createTestClient()
	await client.getTags()
	await client.getTags()
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.getTags()
	assert.equal(getRepositoryRequests(client).length, 2)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getTags(),
		client.getTags(),
		client.getTags({ signal: controller1.signal }),
		client.getTags({ signal: controller1.signal }),
		client.getTags({ signal: controller2.signal }),
		client.getTags({ signal: controller2.signal }),
	])
	await client.getTags()
	assert.equal(getRepositoryRequests(client).length, 3)
})
