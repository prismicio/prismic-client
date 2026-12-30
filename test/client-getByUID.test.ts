import { it } from "./it"

it("returns the matching document", async ({ expect, client, docs }) => {
	const { id, type, uid } = docs.default
	const res = await client.getByUID(type, uid, { routes: [] })
	expect(res.id).toBe(id)
	expect(client).toHaveLastFetchedContentAPI([
		["routes", "[]"],
		["q", `[[at(document.type, "${type}")]]`],
		["q", `[[at(my.${type}.uid, "${uid}")]]`],
	])
})
