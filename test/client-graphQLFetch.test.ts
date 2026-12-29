import assert from "node:assert/strict"
import { test } from "node:test"

import { assertFetchedRepoTimes, assertSearchParam } from "./assert.ts"
import { accessToken, createTestClient, endpoint, repository } from "./utils.ts"

test("performs a graphql query", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	const res = await client.graphQLFetch(input.toString())
	const json = await res.json()
	assert.ok("data" in json)
})

test("includes prismic-ref header with master ref", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": masterRef })
})

test("supports access token", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	client.accessToken = accessToken
	await client.graphQLFetch(input.toString())
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { authorization: `Token ${accessToken}` })
})

test("supports custom headers", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString(), { headers: { foo: "bar" } })
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": masterRef })
	assert.partialDeepStrictEqual(init.headers, { foo: "bar" })
})

test("includes ref URL parameter for cache-busting", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(url, "ref", masterRef)
})

test("optimizes queries by removing whitespace", async () => {
	const client = createTestClient()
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

test("preserves strings when optimizing queries", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set(
		"query",
		String.raw`{
  _allDocuments(tags: ["a  { b }", "\"  # c", """
    "d"  \"""  { e }
  """]) {
    totalCount
  }
}`,
	)
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(
		url,
		"query",
		String.raw`{_allDocuments(tags: ["a  { b }", "\"  # c", """
    "d"  \"""  { e }
  """]){totalCount}}`,
	)
})

test("removes comments when optimizing queries", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set(
		"query",
		`# It's "the" { count }
{
  _allDocuments { # All documents
    totalCount
  }
}`,
	)
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assertSearchParam(url, "query", "{_allDocuments{ totalCount}}")
})

test("supports signal", async () => {
	const client = createTestClient()
	await assert.rejects(async () =>
		client.graphQLFetch("https://foo.cdn.prismic.io/graphql", {
			signal: AbortSignal.abort(),
		}),
	)
})

test("does not share concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await Promise.all([client.graphQLFetch(input.toString()), client.graphQLFetch(input.toString())])
	assertFetchedRepoTimes(client, 1)
	const graphqlCalls = client.fetchFn.mock.calls.filter(
		(call) => new URL(call.arguments[0]).pathname === "/graphql",
	)
	assert.equal(graphqlCalls.length, 2)
})
