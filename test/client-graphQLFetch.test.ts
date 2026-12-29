import assert from "node:assert/strict"

import { assertFetchedRepoTimes, assertSearchParam } from "./assert.ts"
import { it } from "./it.ts"

it("performs a graphql query", async ({ client, endpoint }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	const res = await client.graphQLFetch(input.toString())
	const json = await res.json()
	assert.ok("data" in json)
})

it("includes prismic-ref header with master ref", async ({ client, endpoint, repository }) => {
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": masterRef })
})

it("supports access token", async ({ client, endpoint, accessToken }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	client.accessToken = accessToken
	await client.graphQLFetch(input.toString())
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { authorization: `Token ${accessToken}` })
})

it("supports custom headers", async ({ client, endpoint, repository }) => {
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString(), { headers: { foo: "bar" } })
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": masterRef })
	assert.partialDeepStrictEqual(init.headers, { foo: "bar" })
})

it("includes ref URL parameter for cache-busting", async ({ client, endpoint, repository }) => {
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(url, "ref", masterRef)
})

it("optimizes queries by removing whitespace", async ({ client, endpoint }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set(
		"query",
		`{
  _allDocuments {
    totalCount
  }
}
`.trim(),
	)
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(url, "query", "{_allDocuments{totalCount}}")
})

it("supports signal", async ({ client }) => {
	await assert.rejects(async () =>
		client.graphQLFetch("https://foo.cdn.prismic.io/graphql", {
			signal: AbortSignal.abort(),
		}),
	)
})

it("does not share concurrent equivalent network requests", async ({ client, endpoint }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await Promise.all([client.graphQLFetch(input.toString()), client.graphQLFetch(input.toString())])
	assertFetchedRepoTimes(client, 1)
	const graphqlCalls = client.fetchFn.mock.calls.filter(
		(call) => new URL(call.arguments[0]).pathname === "/graphql",
	)
	assert.equal(graphqlCalls.length, 2)
})
