import { it } from "./it"

it("returns the matching document", async ({ expect, client, docs }) => {
	const { id, type, uid } = docs.default
	const res = await client.getByUID(type, uid)
	expect(res.id).toBe(id)
})
