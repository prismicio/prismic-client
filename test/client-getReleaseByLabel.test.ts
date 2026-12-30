import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { accessToken, createTestClient, release } from "./utils.ts"

test("returns release with matching label", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	const res = await client.getReleaseByLabel(release.label)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if release with label is not found", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	await assert.rejects(async () => client.getReleaseByLabel("invalid"), PrismicError)
})
