import { it } from "./it"

it("returns the matching document", async ({ expect, client, docs }) => {
	const { id, type } = docs.defaultSingle
	const res = await client.getSingle(type, { routes: [] })
	expect(res.id).toBe(id)
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[at(document.type, "${type}")]]`],
	])
})
