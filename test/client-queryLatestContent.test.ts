import { test } from "node:test"

import { assertLastFetchedContentAPI } from "./assert.ts"
import { accessToken, createTestClient, repository } from "./utils.ts"

test("fetches the latest content", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByID(release.id)
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: release.ref })
	client.queryLatestContent()
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: masterRef })
})
