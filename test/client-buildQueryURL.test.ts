import { it } from "./it"

it("returns a content api url", async ({ expect, client, endpoint }) => {
	const res = new URL(await client.buildQueryURL())
	expect(res.origin).toBe(new URL(endpoint).origin)
	expect(res.pathname).toBe(new URL("documents/search", endpoint).pathname)
})

it("includes master ref", async ({ expect, client, masterRef }) => {
	const res = await client.buildQueryURL()
	expect(res).toHaveSearchParam("ref", masterRef)
})

it("supports params", async ({ expect, client }) => {
	const res = await client.buildQueryURL({ lang: "fr-fr", page: 2 })
	expect(res).toHaveSearchParam("lang", "fr-fr")
	expect(res).toHaveSearchParam("page", "2")
})

it("supports default params", async ({ expect, client }) => {
	client.defaultParams = { lang: "fr-fr" }
	const res = await client.buildQueryURL({ page: 2 })
	expect(res).toHaveSearchParam("lang", "fr-fr")
	expect(res).toHaveSearchParam("page", "2")
})
