import { it } from "./it"

it("fetches content from a release", async ({ expect, client, accessToken, release }) => {
	client.queryContentFromReleaseByID(release.id)
	await client.get({ accessToken })
	expect(client).toHaveLastFetchedContentAPI({ ref: release.ref })
})
