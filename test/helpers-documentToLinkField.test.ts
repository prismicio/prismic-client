import assert from "node:assert/strict"
import { test } from "node:test"

import { LinkType, documentToLinkField } from "@prismicio/client"

import { docs } from "./utils.ts"

test("returns equivalent link field from document", async () => {
	const res = documentToLinkField(docs.default)
	assert.deepEqual(res, {
		link_type: LinkType.Document,
		id: docs.default.id,
		uid: docs.default.uid,
		type: docs.default.type,
		tags: docs.default.tags,
		lang: docs.default.lang,
		url: docs.default.url,
		slug: docs.default.slugs?.[0],
		data: docs.default.data,
	})
})

test("includes data field when present", async () => {
	const res = documentToLinkField({ ...docs.default, data: { foo: "bar" } })
	assert.deepEqual(res.data, { foo: "bar" })
})

test("supports documents without slugs field", async () => {
	const res = documentToLinkField({ ...docs.default, slugs: undefined })
	assert.equal(res.slug, undefined)
})
