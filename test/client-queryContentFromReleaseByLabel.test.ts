import assert from "node:assert/strict"
import { test } from "node:test"

import { accessToken, createTestClient, getSearches, release } from "./utils.ts"

test("fetches content from a release", async () => {
	const client = createTestClient()
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	assert.equal(getSearches(client).at(-1)?.get("ref"), release.ref)
})
