import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { createTestClient, masterRef, mockResponses } from "./utils.ts"

test("returns master ref", async () => {
	const client = createTestClient()
	const res = await client.getMasterRef()
	assert.partialDeepStrictEqual(res, { ref: masterRef })
})

test("throws if there is no master ref", async () => {
	const client = createTestClient()
	mockResponses(client, { repository: Response.json({ refs: [] }) })
	const res = client.getMasterRef()
	await assert.rejects(res, PrismicError)
	await assert.rejects(res, /master ref could not be found/i)
})
