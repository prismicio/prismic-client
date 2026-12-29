import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { assertFetchedRepoTimes } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("returns ref with matching label", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const res = await client.getRefByLabel(release.label)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if ref with label is not found", async () => {
	const client = createTestClient()
	await assert.rejects(async () => client.getRefByLabel("invalid"), PrismicError)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getRefByLabel(release.label),
		client.getRefByLabel(release.label),
		client.getRefByLabel(release.label, { signal: controller1.signal }),
		client.getRefByLabel(release.label, { signal: controller1.signal }),
		client.getRefByLabel(release.label, { signal: controller2.signal }),
		client.getRefByLabel(release.label, { signal: controller2.signal }),
	])
	await client.getRefByLabel(release.label)
	assertFetchedRepoTimes(client, 3)
})
