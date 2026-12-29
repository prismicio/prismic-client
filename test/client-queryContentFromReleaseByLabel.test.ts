import { assertFetchedRepoTimes, assertLastFetchedContentAPI } from "./assert.ts"
import { it } from "./it.ts"

it("fetches content from a release", async ({ client, accessToken, repository }) => {
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	assertLastFetchedContentAPI(client, { ref: release.ref })
})

it("uses the cached release ref within the refs TTL", async ({
	client,
	accessToken,
	clock,
	repository,
}) => {
	const release = await repository.getRelease(accessToken)
	client.queryContentFromReleaseByLabel(release.label)
	await client.get({ accessToken })
	await client.get({ accessToken })
	clock.tick(5000)
	await client.get({ accessToken })
	assertFetchedRepoTimes(client, 2)
})
