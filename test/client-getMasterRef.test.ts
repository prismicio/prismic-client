import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient, getRepositoryRequests, masterRef } from "./utils.ts"

test("returns master ref", async () => {
	const client = createTestClient()
	const res = await client.getMasterRef()
	assert.partialDeepStrictEqual(res, { ref: masterRef })
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getMasterRef(),
		client.getMasterRef(),
		client.getMasterRef({ signal: controller1.signal }),
		client.getMasterRef({ signal: controller1.signal }),
		client.getMasterRef({ signal: controller2.signal }),
		client.getMasterRef({ signal: controller2.signal }),
	])
	await client.getMasterRef()
	assert.equal(getRepositoryRequests(client).length, 3)
})
