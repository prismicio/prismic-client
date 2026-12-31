import assert from "node:assert/strict"
import { test } from "node:test"

import { accessToken, createTestClient, docs, endpoint, mockResponses } from "./utils.ts"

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
	client.fetchFn.mock.mockImplementation(async () => Response.json({ tags: ["foo"], forms: {} }))
	const res = await client.getTags()
	assert.deepEqual(res, ["foo"])
})

test("uses repo meta if the form endpoint fails", async () => {
	const client = createTestClient()
	const forms = { tags: { action: "https://example.com/tags" } }
	client.fetchFn.mock.mockImplementation(async (url) =>
		url === forms.tags.action
			? Response.json([], { status: 500 })
			: Response.json({ tags: ["foo"], forms }),
	)
	assert.deepEqual(await client.getTags(), ["foo"])
})

test("sends fetch options with the repository request", async () => {
	const client = createTestClient()
	mockResponses(client, { repository: Response.json({ tags: ["foo"], forms: {} }) })
	const fetchOptions = { headers: { foo: "bar" } }
	assert.deepEqual(await client.getTags({ fetchOptions }), ["foo"])
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls[0].arguments[1], fetchOptions)
})
