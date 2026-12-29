import assert from "node:assert/strict"
import { test } from "node:test"

import { assertFetchedRepoTimes } from "./assert.ts"
import { accessToken, createTestClient } from "./utils.ts"

test("returns list of releases", async () => {
	const client = createTestClient()
	client.accessToken = accessToken
	const res = await client.getReleases()
	assert.ok(res.some((item) => typeof item.ref === "string"))
	assert.equal(
		res.some((item) => item.isMasterRef === true),
		false,
	)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getReleases(),
		client.getReleases(),
		client.getReleases({ signal: controller1.signal }),
		client.getReleases({ signal: controller1.signal }),
		client.getReleases({ signal: controller2.signal }),
		client.getReleases({ signal: controller2.signal }),
	])
	await client.getReleases()
	assertFetchedRepoTimes(client, 3)
})
