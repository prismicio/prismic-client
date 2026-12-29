import assert from "node:assert/strict"

import { assertFetchedRepoTimes } from "./assert.ts"
import { it } from "./it.ts"

it("returns list of releases", async ({ client, accessToken }) => {
	client.accessToken = accessToken
	const res = await client.getReleases()
	assert.ok(res.some((item) => typeof item.ref === "string"))
	assert.equal(
		res.some((item) => item.isMasterRef === true),
		false,
	)
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
