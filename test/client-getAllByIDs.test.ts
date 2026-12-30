import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const ids = [docs.default.id, docs.default2.id]
	const res = await client.getAllByIDs(ids, { routes: [] })
	expect(res.map((doc) => doc.id).sort()).toEqual([...ids].sort())
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[in(document.id, ["${ids[0]}", "${ids[1]}"])]]`],
	])
})
