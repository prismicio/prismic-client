import { it } from "./it"

it("returns the matching document", async ({ expect, client, docs }) => {
	const { id } = docs.default
	const res = await client.getByID(id)
	expect(res.id).toBe(id)
})
