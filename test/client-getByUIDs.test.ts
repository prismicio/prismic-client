import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const { type, uid } = docs.default
	const res = await client.getByUIDs(type, [uid, docs.default2.uid], { routes: [] })
	expect(res.results.map((doc) => doc.id).sort()).toEqual(
		[docs.default.id, docs.default2.id].sort(),
	)
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[at(document.type, "${type}")]]`],
		["q", `[[in(my.${type}.uid, ["${uid}", "${docs.default2.uid}"])]]`],
	])
})
