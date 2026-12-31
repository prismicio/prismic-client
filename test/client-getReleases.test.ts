import assert from "node:assert/strict"
import { test } from "node:test"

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
