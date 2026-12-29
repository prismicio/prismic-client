import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, docs, getSearches } from "./utils.ts"

test("returns paginated response", async () => {
	const client = createTestClient()
	const res = await client.getByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assert.ok(Array.isArray(res.results))
})

test("includes filter", async () => {
	const client = createTestClient()
	await client.getByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assert.deepEqual(getSearches(client).at(-1)?.getAll("q"), [
		`[[at(document.type, "${docs.default.type}")]]`,
		`[[in(my.${docs.default.type}.uid, ["${docs.default.uid}", "${docs.default2.uid}"])]]`,
	])
})
