import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns paginated response", async ({ client, docs }) => {
	const res = await client.getByType(docs.default.type)
	assert.ok(Array.isArray(res.results))
})

it("includes filter", async ({ client, docs }) => {
	await client.getByType(docs.default.type)
	assertLastFetchedContentAPI(client, {
		q: `[[at(document.type, "${docs.default.type}")]]`,
	})
})
