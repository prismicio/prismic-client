import assert from "node:assert/strict"
import { test } from "node:test"

import { assertFetchedRepoTimes } from "./assert.ts"
import { createTestClient } from "./utils.ts"

test("returns list of refs", async () => {
	const client = createTestClient()
	const res = await client.getRefs()
	assert.ok(res.some((item) => typeof item.ref === "string"))
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getRefs(),
		client.getRefs(),
		client.getRefs({ signal: controller1.signal }),
		client.getRefs({ signal: controller1.signal }),
		client.getRefs({ signal: controller2.signal }),
		client.getRefs({ signal: controller2.signal }),
	])
	await client.getRefs()
	assertFetchedRepoTimes(client, 3)
})
