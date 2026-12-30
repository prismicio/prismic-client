import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const tags = docs.default3.tags
	const res = await client.getAllByEveryTag(tags)
	expect(res.map((doc) => doc.id).sort()).toEqual([docs.default3.id, docs.default4.id].sort())
})
