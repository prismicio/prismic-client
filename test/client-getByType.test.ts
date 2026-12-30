import { it } from "./it"

it("returns matching documents", async ({ expect, client, docs }) => {
	const { type } = docs.default
	const res = await client.getByType(type, { routes: [] })
	expect(res.results.map((doc) => doc.id)).toEqual(
		expect.arrayContaining([docs.default.id, docs.default2.id, docs.default3.id, docs.default4.id]),
	)
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[at(document.type, "${type}")]]`],
	])
})
