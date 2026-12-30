import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { accessToken, createTestClient, release } from "./utils.ts"

test("returns release with matching ID", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	const res = await client.getReleaseByID(release.id)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if release with ID is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getReleaseByID("invalid"), PrismicError)
})
