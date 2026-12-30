import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { accessToken, createTestClient, release } from "./utils.ts"

test("returns ref with matching label", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	const res = await client.getRefByLabel(release.label)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if ref with label is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getRefByLabel("invalid"), PrismicError)
})
