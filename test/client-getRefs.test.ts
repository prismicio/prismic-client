import assert from "node:assert/strict"
import { test } from "node:test"

import { createTestClient } from "./utils.ts"

test("returns list of refs", async () => {
	const client = createTestClient()
	const res = await client.getRefs()
	assert.ok(res.some((item) => typeof item.ref === "string"))
})
