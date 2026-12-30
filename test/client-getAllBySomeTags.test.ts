import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const tags = docs.default3.tags
	const res = await client.getAllBySomeTags(tags, { routes: [] })
	expect(res.map((doc) => doc.id).sort()).toEqual(
		[docs.default.id, docs.default2.id, docs.default3.id, docs.default4.id].sort(),
	)
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[any(document.tags, ["${tags[0]}", "${tags[1]}"])]]`],
	])
})
