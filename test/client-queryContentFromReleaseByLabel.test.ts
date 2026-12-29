import assert from "node:assert/strict"
import { test } from "node:test"

import {
	accessToken,
	createTestClient,
	getRepositoryRequests,
	getSearches,
	release,
} from "./utils.ts"

test("fetches content from a release", async () => {
	const client = createTestClient()
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	assert.equal(getSearches(client).at(-1)?.get("ref"), release.ref)
})

test("uses the cached release ref within the refs TTL", async (t) => {
	const client = createTestClient()
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	await client.get({ accessToken })
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.get({ accessToken })
	assert.equal(getRepositoryRequests(client).length, 2)
})
