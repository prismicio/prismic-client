import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { assertFetchedRepoTimes } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("returns release with matching ID", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const res = await client.getReleaseByID(release.id)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if release with ID is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getReleaseByID("invalid"), PrismicError)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getReleaseByID(release.id),
		client.getReleaseByID(release.id),
		client.getReleaseByID(release.id, { signal: controller1.signal }),
		client.getReleaseByID(release.id, { signal: controller1.signal }),
		client.getReleaseByID(release.id, { signal: controller2.signal }),
		client.getReleaseByID(release.id, { signal: controller2.signal }),
	])
	await client.getReleaseByID(release.id)
	assertFetchedRepoTimes(client, 3)
})
