import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { assertFetchedRepoTimes } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("returns ref with matching ID", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const res = await client.getRefByID(release.id)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if ref is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getRefByID("invalid"), PrismicError)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getRefByID(release.id),
		client.getRefByID(release.id),
		client.getRefByID(release.id, { signal: controller1.signal }),
		client.getRefByID(release.id, { signal: controller1.signal }),
		client.getRefByID(release.id, { signal: controller2.signal }),
		client.getRefByID(release.id, { signal: controller2.signal }),
	])
	await client.getRefByID(release.id)
	assertFetchedRepoTimes(client, 3)
})
