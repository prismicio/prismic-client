import assert from "node:assert/strict"
import { test } from "node:test"

import { PrismicError } from "@prismicio/client"

import { assertFetchedRepoTimes } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("returns release with matching label", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const res = await client.getReleaseByLabel(release.label)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

test("throws if release with label is not found", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	await assert.rejects(async () => client.getReleaseByLabel("invalid"), PrismicError)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getReleaseByLabel(release.label),
		client.getReleaseByLabel(release.label),
		client.getReleaseByLabel(release.label, { signal: controller1.signal }),
		client.getReleaseByLabel(release.label, { signal: controller1.signal }),
		client.getReleaseByLabel(release.label, { signal: controller2.signal }),
		client.getReleaseByLabel(release.label, { signal: controller2.signal }),
	])
	await client.getReleaseByLabel(release.label)
	assertFetchedRepoTimes(client, 3)
})
