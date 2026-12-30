import { vi } from "vitest"

import { it, mockResponses } from "./it"

it("performs a graphql query", async ({ expect, client, endpoint }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	const res = await client.graphQLFetch(input.toString())
	const json = await res.json()
	expect(json).toHaveProperty("data")
})

it("includes prismic-ref header with master ref", async ({
	expect,
	client,
	endpoint,
	masterRef,
}) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toHaveProperty("prismic-ref", masterRef)
})

it("supports access token", async ({ expect, client, endpoint, accessToken }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	client.accessToken = accessToken
	await client.graphQLFetch(input.toString())
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toHaveProperty("authorization", `Token ${accessToken}`)
})

it("supports custom headers", async ({ expect, client, endpoint, masterRef }) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString(), { headers: { foo: "bar" } })
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toHaveProperty("prismic-ref", masterRef)
	expect(init.headers).toHaveProperty("foo", "bar")
})

it("includes ref URL parameter for cache-busting", async ({
	expect,
	client,
	endpoint,
	masterRef,
}) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await client.graphQLFetch(input.toString())
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam("ref", masterRef)
})

it("optimizes queries by removing whitespace", async ({ expect, client, endpoint }) => {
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
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam("query", "{_allDocuments{totalCount}}")
})

it("preserves strings when optimizing queries", async ({ expect, client, endpoint }) => {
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
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam(
		"query",
		String.raw`{_allDocuments(tags: ["a  { b }", "\"  # c", """
    "d"  \"""  { e }
  """]){totalCount}}`,
	)
})

it("removes comments when optimizing queries", async ({ expect, client, endpoint }) => {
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
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam("query", "{_allDocuments{ totalCount}}")
})

it("supports signal", async ({ expect, client }) => {
	await expect(() =>
		client.graphQLFetch("https://foo.cdn.prismic.io/graphql", {
			signal: AbortSignal.abort(),
		}),
	).rejects.toThrow()
})

it("does not share concurrent equivalent network requests", async ({
	expect,
	client,
	endpoint,
}) => {
	const input = new URL("/graphql", endpoint)
	input.searchParams.set("query", "{_allDocuments{totalCount}}")
	await Promise.all([client.graphQLFetch(input.toString()), client.graphQLFetch(input.toString())])
	expect(client).toHaveFetchedRepoTimes(1)
	const graphqlCalls = vi
		.mocked(client.fetchFn)
		.mock.calls.filter(([url]) => new URL(url).pathname === "/graphql")
	expect(graphqlCalls).toHaveLength(2)
})

it("works when detached from the client and given a Request", async ({ expect, client }) => {
	mockResponses(client, {})
	const { graphQLFetch } = client
	await graphQLFetch(new Request("https://example.com/graphql?query=foo"))
	const [url, init] = vi.mocked(client.fetchFn).mock.lastCall!
	expect(url).toHaveSearchParam("query", "foo")
	expect(init!.headers).toStrictEqual({ "prismic-ref": "ref" })
})

it("prefers given headers", async ({ expect, client }) => {
	mockResponses(client, {})
	client.accessToken = "token"
	const headers = { "Prismic-Ref": "foo", Authorization: "bar" }
	await client.graphQLFetch("https://example.com/graphql", { headers })
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toStrictEqual({ "prismic-ref": "foo", authorization: "bar" })
})

it("uses the preview ref", async ({ expect, client }) => {
	mockResponses(client, {})
	client.enableAutoPreviewsFromReq({ headers: { cookie: "io.prismic.preview=foo" } })
	await client.graphQLFetch("https://example.com/graphql")
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toHaveProperty("prismic-ref", "foo")
})

it("includes the integration fields ref", async ({ expect, client }) => {
	const refs = [{ ref: "ref", isMasterRef: true }]
	mockResponses(client, { repository: Response.json({ refs, integrationFieldsRef: "foo" }) })
	await client.graphQLFetch("https://example.com/graphql")
	const init = vi.mocked(client.fetchFn).mock.lastCall![1]!
	expect(init.headers).toHaveProperty("prismic-integration-field-ref", "foo")
})

it("fetches the repository with the client's access token and fetch options", async ({
	expect,
	client,
}) => {
	mockResponses(client, {})
	client.accessToken = "token"
	client.fetchOptions = { cache: "no-cache" }
	await client.graphQLFetch("https://example.com/graphql")
	expect(client).toHaveFetchedRepo({ access_token: "token" }, { cache: "no-cache" })
})

it("sends the access token and fetch options with the repository request", async ({
	expect,
	client,
	endpoint,
}) => {
	mockResponses(client, {})
	client.accessToken = "token"
	client.fetchOptions = { headers: { foo: "bar" } }
	await client.graphQLFetch(new URL("/graphql", endpoint).toString())
	expect(client).toHaveFetchedRepo({ access_token: "token" }, client.fetchOptions)
})
