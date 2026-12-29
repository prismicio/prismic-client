import assert from "node:assert/strict"

import { assertFetchedRepoTimes } from "./assert.ts"
import { it } from "./it.ts"

it("returns master ref", async ({ client, repository }) => {
	const masterRef = await repository.getMasterRef()
	const res = await client.getMasterRef()
	assert.partialDeepStrictEqual(res, { ref: masterRef })
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
