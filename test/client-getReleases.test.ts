import { it } from "./it"

it("returns list of releases", async ({ expect, client, accessToken }) => {
	client.accessToken = accessToken
	const res = await client.getReleases()
	expect(res).toContainEqual(expect.objectContaining({ ref: expect.any(String) }))
	expect(res).not.toContainEqual(expect.objectContaining({ isMasterRef: true }))
})
