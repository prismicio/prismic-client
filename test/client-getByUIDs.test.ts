import assert from "node:assert/strict"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("returns paginated response", async ({ client, docs }) => {
	const res = await client.getByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	assert.ok(Array.isArray(res.results))
})

it("includes filter", async ({ client, docs }) => {
	await client.getByUIDs(docs.default.type, [docs.default.uid, docs.default2.uid])
	const params = new URLSearchParams()
	params.append("q", `[[at(document.type, "${docs.default.type}")]]`)
	params.append(
		"q",
		`[[in(my.${docs.default.type}.uid, ["${docs.default.uid}", "${docs.default2.uid}"])]]`,
	)
	assertLastFetchedContentAPI(client, params)
})
