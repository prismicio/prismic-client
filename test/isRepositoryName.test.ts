import assert from "node:assert/strict"
import { test } from "node:test"

import { isRepositoryName } from "@prismicio/client"

test("returns true if the input is a repository name", async () => {
	const res = isRepositoryName("example")
	assert.equal(res, true)
})

test("returns false if the input is not a repository name", async () => {
	const res1 = isRepositoryName("https://example.cdn.prismic.io/api/v2")
	assert.equal(res1, false)
	const res2 = isRepositoryName("this is invalid")
	assert.equal(res2, false)
})
