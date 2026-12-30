import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const [tag] = docs.default.tags
	const res = await client.getAllByTag(tag)
	expect(res.map((doc) => doc.id).sort()).toEqual(
		[docs.default.id, docs.default3.id, docs.default4.id].sort(),
	)
})
