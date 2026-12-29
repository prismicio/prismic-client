import { assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("fetches the latest content", async ({ client, accessToken, repository }) => {
	const masterRef = await repository.getMasterRef()
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByID(release.id)
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: release.ref })
	client.queryLatestContent()
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: masterRef })
})
