import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const ids = [docs.default.id, docs.default2.id]
	const res = await client.getByIDs(ids)
	expect(res.results.map((doc) => doc.id).sort()).toEqual([...ids].sort())
})
