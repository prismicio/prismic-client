import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const { type, uid } = docs.default
	const res = await client.getByUIDs(type, [uid, docs.default2.uid])
	expect(res.results.map((doc) => doc.id).sort()).toEqual(
		[docs.default.id, docs.default2.id].sort(),
	)
})
