import assert from "node:assert/strict"

import { PrismicError } from "@prismicio/client"

import { assertFetchedRepoTimes } from "./assert.ts"
import { it } from "./it.ts"

it("returns ref with matching ID", async ({ client, accessToken, repository }) => {
	const release = await repository.getRelease(accessToken)
	client.accessToken = accessToken
	const res = await client.getRefByID(release.id)
	assert.partialDeepStrictEqual(res, { ref: release.ref })
})

it("throws if ref is not found", async ({ client }) => {
	await assert.rejects(async () => client.getRefByID("invalid"), PrismicError)
})

it("shares concurrent equivalent network requests", async ({ client, accessToken, repository }) => {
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
