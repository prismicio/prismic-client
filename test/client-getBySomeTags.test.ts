import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns paginated response", async ({ client, docs }) => {
	const res = await client.getBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assert.ok(Array.isArray(res.results))
})

it("includes filter", async ({ client, docs }) => {
	await client.getBySomeTags([docs.default.tags[0], docs.default2.tags[0]])
	assertLastFetchedContentAPI(client, {
		q: `[[any(document.tags, ["${docs.default.tags[0]}", "${docs.default2.tags[0]}"])]]`,
	})
})
