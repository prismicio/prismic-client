import { it } from "./it"

it("returns list of refs", async ({ expect, client }) => {
	const res = await client.getRefs()
	expect(res).toContainEqual(expect.objectContaining({ ref: expect.any(String) }))
})
