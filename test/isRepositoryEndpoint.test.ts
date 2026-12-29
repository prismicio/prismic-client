import assert from "node:assert/strict"

import { isRepositoryEndpoint } from "@prismicio/client"

import { it } from "./it.ts"

it("returns true if the input is a valid url", async () => {
	const res = isRepositoryEndpoint("https://example.com/endpoint")
	assert.equal(res, true)
})

it("returns false if the input is an invalid url", async () => {
	const res = isRepositoryEndpoint("qwerty")
	assert.equal(res, false)
})
