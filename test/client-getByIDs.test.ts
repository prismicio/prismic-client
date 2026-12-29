import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns paginated response", async ({ client, docs }) => {
	const res = await client.getByIDs([docs.default.id, docs.default2.id])
	assert.ok(Array.isArray(res.results))
})

it("includes filter", async ({ client, docs }) => {
	await client.getByIDs([docs.default.id, docs.default2.id])
	assertLastFetchedContentAPI(client, {
		q: `[[in(document.id, ["${docs.default.id}", "${docs.default2.id}"])]]`,
	})
})
