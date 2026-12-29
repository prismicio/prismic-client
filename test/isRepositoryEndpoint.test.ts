import assert from "node:assert/strict"
import { test } from "node:test"

import { isRepositoryEndpoint } from "@prismicio/client"

test("returns true if the input is a valid url", async () => {
	const res = isRepositoryEndpoint("https://example.com/endpoint")
	assert.equal(res, true)
})

test("returns false if the input is an invalid url", async () => {
	const res = isRepositoryEndpoint("qwerty")
	assert.equal(res, false)
})
