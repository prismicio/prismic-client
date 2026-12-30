import { PrismicError } from "../src"
import { it } from "./it"

it("returns ref with matching ID", async ({ expect, client, accessToken, release }) => {
	client.accessToken = accessToken
	const res = await client.getRefByID(release.id)
	expect(res).toMatchObject({ ref: release.ref })
})

it("throws if ref is not found", async ({ expect, client }) => {
	await expect(() => client.getRefByID("invalid")).rejects.toThrow(PrismicError)
})
