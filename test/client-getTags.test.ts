import assert from "node:assert/strict"

import { assertFetchedRepoTimes, assertSearchParam } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns list of tags", async ({ client, docs }) => {
	const res = await client.getTags()
	assert.equal(res.length, 2)
	assert.ok(res.includes(docs.default.tags[0]))
	assert.ok(res.includes(docs.default2.tags[0]))
})

it("uses form endpoint if available", async ({ client, endpoint }) => {
	await client.getTags()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(url, new URL("tags", endpoint).toString())
})

it("sends access token to the form endpoint", async ({ client, accessToken }) => {
	client.accessToken = accessToken
	await client.getTags()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(url, "access_token", accessToken)
})

it("uses repo meta if tags form is undefined", async ({ client }) => {
	queueResponses(client, async () => Response.json({ tags: ["foo"], forms: {} }))
	const res = await client.getTags()
	assert.deepEqual(res, ["foo"])
})

it("uses cached repository within the client's repository cache TTL", async ({ client, clock }) => {
	await client.getTags()
	await client.getTags()
	clock.tick(5000)
	await client.getTags()
	assertFetchedRepoTimes(client, 2)
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
	assertFetchedRepoTimes(client, 3)
})
