import assert from "node:assert/strict"

import { assertFetchedRepoTimes, assertLastFetchedRepo, assertSearchParam } from "./assert.ts"
import { it } from "./it.ts"

it("returns a content api url", async ({ client, endpoint }) => {
	const res = new URL(await client.buildQueryURL())
	assert.equal(res.origin, new URL(endpoint).origin)
	assert.equal(res.pathname, new URL("documents/search", endpoint).pathname)
})

it("includes master ref", async ({ client, repository }) => {
	const masterRef = await repository.getMasterRef()
	const res = await client.buildQueryURL()
	assertSearchParam(res, "ref", masterRef)
})

it("supports params", async ({ client }) => {
	const res = await client.buildQueryURL({ lang: "fr-fr", page: 2 })
	assertSearchParam(res, "lang", "fr-fr")
	assertSearchParam(res, "page", "2")
})

it("supports default params", async ({ client }) => {
	client.defaultParams = { lang: "fr-fr" }
	const res = await client.buildQueryURL({ page: 2 })
	assertSearchParam(res, "lang", "fr-fr")
	assertSearchParam(res, "page", "2")
})

it("uses cached repository metadata within the client's repository cache TTL", async ({
	client,
	clock,
}) => {
	await client.buildQueryURL()
	await client.buildQueryURL()
	clock.tick(5000)
	await client.buildQueryURL()
	assertFetchedRepoTimes(client, 2)
})

it("supports fetch options", async ({ client }) => {
	await client.buildQueryURL({ fetchOptions: { cache: "no-cache" } })
	assertLastFetchedRepo(client, {}, { cache: "no-cache" })
})

it("supports default fetch options", async ({ client }) => {
	client.fetchOptions = { cache: "no-cache" }
	await client.buildQueryURL({ fetchOptions: { headers: { foo: "bar" } } })
	assertLastFetchedRepo(client, {}, { cache: "no-cache", headers: { foo: "bar" } })
})

it("supports signal", async ({ client }) => {
	await assert.rejects(
		async () => client.buildQueryURL({ fetchOptions: { signal: AbortSignal.abort() } }),
		/aborted/,
	)
})

it("shares concurrent equivalent network requests", async ({ client }) => {
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.buildQueryURL(),
		client.buildQueryURL(),
		client.buildQueryURL({ signal: controller1.signal }),
		client.buildQueryURL({ signal: controller1.signal }),
		client.buildQueryURL({ signal: controller2.signal }),
		client.buildQueryURL({ signal: controller2.signal }),
	])
	await client.buildQueryURL()
	assertFetchedRepoTimes(client, 3)
})
