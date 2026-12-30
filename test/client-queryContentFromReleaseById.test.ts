import assert from "node:assert/strict"
import { test } from "node:test"

import { accessToken, createTestClient, getSearches, release } from "./utils.ts"

test("fetches content from a release", async () => {
	const client = createTestClient()
	client.queryContentFromReleaseByID(release.id)
	await client.get({ accessToken })
	assert.equal(getSearches(client).at(-1)?.get("ref"), release.ref)
})
