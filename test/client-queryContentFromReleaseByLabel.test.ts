import { test } from "node:test"

import { assertFetchedRepoTimes, assertLastFetchedContentAPI } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("fetches content from a release", async () => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: release.ref })
})

test("uses the cached release ref within the refs TTL", async (t) => {
	const client = createTestClient()
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	await client.get({ accessToken })
	const now = performance.now()
	t.mock.method(performance, "now", () => now + 5000)
	await client.get({ accessToken })
	assertFetchedRepoTimes(client, 2)
})
