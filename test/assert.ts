import assert from "node:assert/strict"
import type { Mock } from "node:test"

import type { Client } from "@prismicio/client"

import type { CoreDocuments } from "./prismic.ts"
import type { MockedClient } from "./utils.ts"

type Params = ConstructorParameters<typeof URLSearchParams>[0]

export function assertFetchedContentAPI(client: MockedClient, params?: Params): void {
	assert.ok(hasFetchedContentAPI(client, params), `Did not fetch: ${new URLSearchParams(params)}`)
}

export function assertNotFetchedContentAPI(client: MockedClient, params?: Params): void {
	assert.ok(!hasFetchedContentAPI(client, params), `Fetched: ${new URLSearchParams(params)}`)
}

export function assertLastFetchedContentAPI(
	client: MockedClient,
	params?: Params,
	init?: RequestInit,
): void {
	assert.deepEqual(...compareLastCall(client, contentAPIURL(client), params, init))
}

export function assertNotLastFetchedContentAPI(client: MockedClient, params?: Params): void {
	assert.notDeepEqual(...compareLastCall(client, contentAPIURL(client), params))
}

export function assertLastFetchedRepo(
	client: MockedClient,
	params?: Params,
	init?: RequestInit,
): void {
	assert.deepEqual(...compareLastCall(client, repositoryURL(client), params, init))
}

export function assertFetchedContentAPITimes(client: MockedClient, times: number): void {
	assert.equal(countCalls(client, contentAPIURL(client)), times)
}

export function assertFetchedRepoTimes(client: MockedClient, times: number): void {
	assert.equal(countCalls(client, repositoryURL(client)), times)
}

export function assertFetchedWithHeaders(
	client: MockedClient,
	headers: Record<string, string>,
): void {
	const calls = client.fetchFn.mock.calls.map((call) => call.arguments[1]?.headers ?? {})
	assert.ok(
		calls.some((actual) =>
			Object.entries(headers).every(([key, value]) => Object(actual)[key] === value),
		),
		`No request had the headers: ${JSON.stringify(headers)}`,
	)
}

export function assertSearchParam(url: string | URL, key: string, value?: string): void {
	const { searchParams } = new URL(url)
	assert.ok(searchParams.has(key, value), `"${key}: ${value}" is not in ?${searchParams}`)
}

export function assertContainsDocument(documents: CoreDocuments, id: string): void {
	assert.ok(documents.results.some((result) => result.id === id))
}

export function assertContainsDocumentWithUID(
	documents: CoreDocuments,
	type: string,
	uid: string | null | undefined,
): void {
	assert.ok(
		documents.results.some(
			(result) => result.custom_type_id === type && result.versions[0].uid === uid,
		),
	)
}

export function warned(warn: Mock<typeof console.warn>, pattern: RegExp): boolean {
	return warn.mock.calls.some((call) => pattern.test(String(call.arguments[0])))
}

function hasFetchedContentAPI(client: MockedClient, params?: Params) {
	const url = contentAPIURL(client)
	const expected = [...new URLSearchParams(params)]

	return client.fetchFn.mock.calls.some(({ arguments: [actual] }) => {
		const { searchParams } = new URL(actual)

		return (
			withoutSearch(actual) === url &&
			expected.every(([key, value]) => searchParams.getAll(key).join() === value)
		)
	})
}

/** Reduces the last request to the expected parameters and options, so it can be compared to them. */
function compareLastCall(
	client: MockedClient,
	expectedURL: string,
	params?: Params,
	expectedInit: RequestInit = {},
) {
	const [url, init] = client.fetchFn.mock.calls.at(-1)!.arguments
	const { searchParams } = new URL(url)
	const expectedParams = new URLSearchParams(params)
	const keys = [...new Set(expectedParams.keys())]

	return [
		{
			url: withoutSearch(url),
			params: keys.map((key) => [key, searchParams.getAll(key)]),
			init: Object.fromEntries(
				Object.entries(init ?? {}).filter(([key]) => Object.hasOwn(expectedInit, key)),
			),
		},
		{
			url: expectedURL,
			params: keys.map((key) => [key, expectedParams.getAll(key)]),
			init: expectedInit,
		},
	] as const
}

function countCalls(client: MockedClient, url: string) {
	return client.fetchFn.mock.calls.filter((call) => withoutSearch(call.arguments[0]) === url).length
}

function withoutSearch(url: string | URL) {
	const { origin, pathname } = new URL(url)

	return origin + pathname
}

function repositoryURL(client: Client) {
	return withoutSearch(client.documentAPIEndpoint).replace(/\/?$/, "/")
}

function contentAPIURL(client: Client) {
	return new URL("documents/search", repositoryURL(client)).toString()
}
