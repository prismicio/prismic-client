import { it } from "./it"

it("returns master ref", async ({ expect, client, masterRef }) => {
	const res = await client.getMasterRef()
	expect(res).toMatchObject({ ref: masterRef })
})
