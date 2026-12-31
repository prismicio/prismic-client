import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { accessToken, createTestClient, release } from "./utils.ts"

test("returns ref with matching ID", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	const res = await client.getRefByID(release.id)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if ref is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getRefByID("invalid"), PrismicError)
})
