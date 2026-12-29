import { filter } from "../src"
import { it } from "./it"

it("returns paginated response", async ({ expect, client, docs }) => {
	const res = await client.getByType(docs.default.type)
	expect(res).toMatchObject({ results: expect.any(Array) })
})

it("includes filter", async ({ expect, client, docs }) => {
	await client.getByType(docs.default.type)
	expect(client).toHaveLastFetchedContentAPI({
		q: `[[at(document.type, "${docs.default.type}")]]`,
	})
})

it("supports string filters", async ({ expect, client, docs }) => {
	const filters = filter.not("document.id", docs.default.id)
	await client.getByType(docs.default.type, { filters })
	expect(client).toHaveLastFetchedContentAPI([
		["q", `[${filters}]`],
		["q", `[[at(document.type, "${docs.default.type}")]]`],
	])
})
