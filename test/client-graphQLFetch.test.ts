import assert from "node:assert/strict"
import { test } from "node:test"

import {
	accessToken,
	createTestClient,
	endpoint,
	getRepositoryRequests,
	masterRef,
	mockResponses,
} from "./utils.ts"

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
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString(), { headers: { foo: "bar" } })
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": masterRef })
	assert.partialDeepStrictEqual(init.headers, { foo: "bar" })
})

test("includes ref URL parameter for cache-busting", async () => {
	const client = createTestClient()
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const url = client.fetchFn.mock.calls.at(-1)!.arguments[0]
	assert.equal(new URL(url).searchParams.get("ref"), masterRef)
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
	assert.equal(new URL(url).searchParams.get("query"), "{_allDocuments{totalCount}}")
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
	assert.equal(
		new URL(url).searchParams.get("query"),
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
	assert.equal(new URL(url).searchParams.get("query"), "{_allDocuments{ totalCount}}")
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
	assert.equal(getRepositoryRequests(client).length, 1)
	const graphqlCalls = client.fetchFn.mock.calls.filter(
		(call) => new URL(call.arguments[0]).pathname === "/graphql",
	)
	assert.equal(graphqlCalls.length, 2)
})

test("works when detached from the client and given a Request", async () => {
	const client = createTestClient()
	mockResponses(client)
	const { graphQLFetch } = client
	await graphQLFetch(new Request("https://example.com/graphql?query=foo"))
	const [url, init] = client.fetchFn.mock.calls.at(-1)!.arguments
	assert.equal(new URL(url).searchParams.get("query"), "foo")
	assert.deepEqual(init!.headers, { "prismic-ref": "ref" })
})

test("prefers given headers", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.accessToken = "token"
	const headers = { "Prismic-Ref": "foo", Authorization: "bar" }
	await client.graphQLFetch("https://example.com/graphql", { headers })
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.deepEqual(init.headers, { "prismic-ref": "foo", authorization: "bar" })
})

test("uses the preview ref", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.enableAutoPreviewsFromReq({ headers: { cookie: "io.prismic.preview=foo" } })
	await client.graphQLFetch("https://example.com/graphql")
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-ref": "foo" })
})

test("includes the integration fields ref", async () => {
	const client = createTestClient()
	const refs = [{ ref: "ref", isMasterRef: true }]
	mockResponses(client, { repository: Response.json({ refs, integrationFieldsRef: "foo" }) })
	await client.graphQLFetch("https://example.com/graphql")
	const init = client.fetchFn.mock.calls.at(-1)!.arguments[1]!
	assert.partialDeepStrictEqual(init.headers, { "prismic-integration-field-ref": "foo" })
})

test("fetches the repository with the client's access token and fetch options", async () => {
	const client = createTestClient()
	mockResponses(client)
	client.accessToken = "token"
	client.fetchOptions = { cache: "no-cache" }
	await client.graphQLFetch("https://example.com/graphql")
	assert.equal(getRepositoryRequests(client)[0].get("access_token"), "token")
	assert.partialDeepStrictEqual(client.fetchFn.mock.calls[0].arguments[1], { cache: "no-cache" })
})
