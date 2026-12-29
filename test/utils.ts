import process from "node:process"
import type { Mock } from "node:test"
import { mock } from "node:test"

import type { Client, PrismicDocument, WriteClient } from "@prismicio/client"
import { createClient, createWriteClient } from "@prismicio/client"

import type { Context } from "./setup.ts"

type MigrationDocument = {
	id: string
	custom_type_id: string
	group_lang_id: string
	versions: { version_id: string; uid?: string }[]
}

type Asset = {
	id: string
	url: string
	filename: string
	alt?: string
	credits?: string
	notes?: string
	tags: { name: string }[]
}

type MockedClient<T extends Client = Client> = T & { fetchFn: Mock<Client["fetchFn"]> }

// `setup.ts` also imports this file, before it creates the context.
const context: Context = JSON.parse(process.env.TEST_CONTEXT ?? "{}")

export const { docs, masterRef, release, writeToken, accessToken } = context
export const { repositoryName, publishRepositoryName, endpoint } = context

const headers = { authorization: `Bearer ${writeToken}`, repository: repositoryName }

export function createTestClient(): MockedClient {
	return mockFetch(
		createClient(endpoint, {
			routes: [
				{ type: "page", path: "/:uid" },
				{ type: "single", path: "/single" },
			],
		}),
	)
}

export function createTestWriteClient(name = repositoryName): MockedClient<WriteClient> {
	const documentAPIEndpoint = getEndpoint(name)
	return mockFetch(createWriteClient(name, { documentAPIEndpoint, writeToken }))
}

export function mockFetch<T extends Client>(client: T): MockedClient<T> {
	return Object.assign(client, { fetchFn: mock.fn(client.fetchFn) })
}

/** Returns the URL parameters of each document search that a client requested. */
export function getSearches(client: MockedClient): URLSearchParams[] {
	return getRequests(client, "/api/v2/documents/search")
}

/** Returns the URL parameters of each request that a client made for its repository. */
export function getRepositoryRequests(client: MockedClient): URLSearchParams[] {
	return getRequests(client, "/api/v2/")
}

function getRequests(client: MockedClient, pathname: string) {
	return client.fetchFn.mock.calls
		.map((call) => new URL(call.arguments[0]))
		.filter((url) => url.pathname === pathname)
		.map((url) => url.searchParams)
}

/** Replaces the implementation of the next requests, one implementation per request. */
export function queueResponses(client: MockedClient, ...responses: Client["fetchFn"][]): void {
	const { mock } = client.fetchFn
	responses.forEach((response, i) => mock.mockImplementationOnce(response, mock.callCount() + i))
}

export const response = {
	repository: (ref: string): Response => Response.json({ refs: [{ ref, isMasterRef: true }] }),
	refNotFound: (ref: string): Response =>
		Response.json(
			{ type: "api_notfound_error", message: `Master ref is: ${ref}` },
			{ status: 404 },
		),
	search: (results: Partial<PrismicDocument>[], payload?: { next_page?: string }): Response =>
		Response.json({ results, ...payload }),
}

/** Returns a document from the migration release. */
export async function getMigrationDocument(
	id: string | undefined,
	language?: string,
	// oxlint-disable-next-line no-explicit-any
): Promise<MigrationDocument & { uid?: string; data: any }> {
	const { results: releases } = await fetchCore("releases?include_migration_releases=true")
	const release = releases.find((release: { migration: boolean }) => release.migration)
	const documents = await searchDocuments({ language, statuses: [`release:${release.id}`] })
	const document = documents.find((document) => document.id === id)
	if (!document) throw new Error(`Document ${id} is not in the migration release.`)
	const { version_id, uid } = document.versions[0]
	return { ...document, uid, data: await fetchCore(`documents/data/${version_id}`) }
}

export async function searchDocuments(params: {
	language?: string
	statuses?: string[]
	groupLangIds?: string[]
}): Promise<MigrationDocument[]> {
	return (await fetchCore("documents/search", { method: "POST", body: params })).results
}

export async function getAsset(params: { id: string } | { filename: string }): Promise<Asset> {
	const [key, value] = Object.entries(params)[0]
	// Need to wait for new assets to be indexed.
	return await waitFor(async () => {
		const url = getPrismicURL("assets?limit=100", "asset-api")
		const { items } = await fetchJSON(url, { headers })
		return items.find((item: Record<string, unknown>) => item[key] === value)
	}, 30_000)
}

async function fetchCore(path: string, options?: { method: string; body: unknown }) {
	const url = getPrismicURL(`core/${path}`, repositoryName)
	return await fetchJSON(url, { headers, ...options })
}

export function getEndpoint(repositoryName: string): string {
	return getPrismicURL("api/v2/", `${repositoryName}.cdn`).toString()
}

export function getPrismicURL(path: string, subdomain?: string): URL {
	const url = new URL(path, process.env.PRISMIC_WROOM_BASE_URL || "https://prismic.io")
	if (subdomain) url.hostname = `${subdomain}.${url.hostname}`
	return url
}

type Options = { method?: string; body?: unknown; headers?: Record<string, string> }

// oxlint-disable-next-line no-explicit-any
export async function fetchJSON(url: URL, options?: Options): Promise<any> {
	return await parseBody(await fetchPrismic(url, options))
}

/** Fetches a URL with an optional JSON body, and throws if the response is not successful. */
export async function fetchPrismic(url: URL, options: Options = {}): Promise<Response> {
	const { method, body, headers } = options
	const res = await fetch(url, {
		method,
		body: JSON.stringify(body),
		headers: { ...headers, ...(body ? { "content-type": "application/json" } : {}) },
	})
	if (!res.ok) {
		throw new Error(`${url.origin}${url.pathname} returned ${res.status}: ${await res.text()}`)
	}
	return res
}

// oxlint-disable-next-line no-explicit-any
export async function parseBody(res: Response): Promise<any> {
	const text = await res.text()
	// Some responses have a JSON content type but no body.
	if (!text || !res.headers.get("content-type")?.includes("json")) return
	try {
		return JSON.parse(text)
	} catch {
		// The original error would print the body, which can contain a token.
		throw new Error(`${res.url.split("?")[0]} returned invalid JSON.`)
	}
}

export async function waitFor<T>(
	fn: () => Promise<T | undefined | false>,
	timeout = 10_000,
): Promise<T> {
	const deadline = Date.now() + timeout
	while (Date.now() < deadline) {
		const res = await fn()
		if (res) return res
		await new Promise((resolve) => setTimeout(resolve, 1000))
	}
	throw new Error(`Timed out after ${timeout}ms.`)
}
