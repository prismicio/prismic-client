import { PrismicError } from "../src"
import { it } from "./it"

it("returns release with matching ID", async ({ expect, client, accessToken, release }) => {
	client.accessToken = accessToken
	const res = await client.getReleaseByID(release.id)
	expect(res).toMatchObject({ ref: release.ref })
})

it("throws if release with ID is not found", async ({ expect, client }) => {
	await expect(() => client.getReleaseByID("invalid")).rejects.toThrow(PrismicError)
})
