import assert from "node:assert/strict"
import { test } from "node:test"

import { assertFetchedRepoTimes } from "./assert.ts"
import { createTestClient, repository } from "./utils.ts"

test("returns master ref", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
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
	assertFetchedRepoTimes(client, 3)
})
