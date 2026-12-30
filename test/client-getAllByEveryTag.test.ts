import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const tags = docs.default3.tags
	const res = await client.getAllByEveryTag(tags, { routes: [] })
	expect(res.map((doc) => doc.id).sort()).toEqual([docs.default3.id, docs.default4.id].sort())
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[at(document.tags, ["${tags[0]}", "${tags[1]}"])]]`],
	])
})
