import assert from "node:assert/strict"

import { assertFetchedRepoTimes } from "./assert.ts"
import { it } from "./it.ts"

it("returns list of refs", async ({ client }) => {
	const res = await client.getRefs()
	assert.ok(res.some((item) => typeof item.ref === "string"))
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
