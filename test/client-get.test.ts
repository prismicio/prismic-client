import assert from "node:assert/strict"

import { it } from "./it.ts"

it("returns paginated response", async ({ client }) => {
	const res = await client.get()
	assert.ok(Array.isArray(res.results))
})

it("does not include filters by default", async ({ client }) => {
	await client.get()
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.has("q"), false)
})
