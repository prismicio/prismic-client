import process from "node:process"
import type { Mock, TestContext } from "node:test"
import { mock } from "node:test"
import { setImmediate } from "node:timers/promises"

import type {
	Client,
	Migration,
	PrismicDocument,
	PrismicMigrationAsset,
	PrismicMigrationDocument,
	WriteClient,
} from "@prismicio/client"
import { createClient, createWriteClient } from "@prismicio/client"
import type { CustomType } from "@prismicio/types-internal/lib/customtypes"

import type { Context } from "./setup.ts"

export type MigrationDocument = {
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

const fields = {
	link: { type: "Link", config: { allowText: true } },
	var_link: { type: "Link", config: { variants: ["foo"] } },
	image: { type: "Image", config: { thumbnails: [{ name: "square" }] } },
	richtext: { type: "StructuredText", config: { multi: "paragraph,image,hyperlink" } },
} satisfies CustomType["json"][string]

const page: CustomType = {
	id: "page",
	status: true,
	label: "Page",
	format: "page",
	repeatable: true,
	json: {
		Main: { uid: { type: "UID" }, ...fields, group: { type: "Group", config: { fields } } },
	},
}

const single: CustomType = {
	id: "single",
	status: true,
	label: "Single",
	format: "custom",
	repeatable: false,
	json: { Main: {} },
}

const context: Context = JSON.parse(process.env.TEST_CONTEXT ?? "{}")

export const { docs, masterRef, release, writeToken, accessToken } = context
export const { repositoryName, endpoint } = context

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

export async function createTestRepository(t: TestContext): Promise<string> {
	const name = createRepositoryName()
	t.after(() => deleteRepository(name))
	await createRepository(name, writeToken)
	return name
}

export function mockFetch<T extends Client>(client: T): MockedClient<T> {
	return Object.assign(client, { fetchFn: mock.fn(client.fetchFn) })
}

export function getSearches(client: MockedClient): URLSearchParams[] {
	return getRequests(client, "/api/v2/documents/search")
}

export function getRepositoryRequests(client: MockedClient): URLSearchParams[] {
	return getRequests(client, "/api/v2")
}

function getRequests(client: MockedClient, pathname: string) {
	return client.fetchFn.mock.calls
		.map((call) => new URL(call.arguments[0]))
		.filter((url) => url.pathname.replace(/\/$/, "") === pathname)
		.map((url) => url.searchParams)
}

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
	refExpired: (ref: string): Response =>
		Response.json({ message: `Master ref is: ${ref}` }, { status: 410 }),
	search: (results: Partial<PrismicDocument>[], payload?: { next_page?: string }): Response =>
		Response.json({ results, ...payload }),
}

export function mockResponses(
	client: MockedClient,
	{ repository = response.repository("ref"), search = [response.search([])] } = {},
): void {
	const searches = [...search]
	client.fetchFn.mock.mockImplementation(async (url) => {
		if (!url.includes("/documents/search")) return repository.clone()
		return (searches.length > 1 ? searches.shift()! : searches[0]).clone()
	})
}

export async function getWaitTime(fn: () => unknown): Promise<number> {
	mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.now() })
	const now = mock.method(performance, "now", () => Date.now())
	try {
		const start = Date.now()
		let done = false
		const waitTime = Promise.resolve(fn())
			.then(() => Date.now() - start)
			.finally(() => (done = true))
		waitTime.catch(() => {})
		while (!done) {
			for (let i = 0; i < 10; i++) await setImmediate()
			if (!done) mock.timers.tick(10)
		}
		return await waitTime
	} finally {
		now.mock.restore()
		mock.timers.reset()
	}
}

type MockMigrateRequest = {
	name: string
	headers: Record<string, string>
	// oxlint-disable-next-line no-explicit-any
	body: any
	signal: unknown
}

export async function mockMigrate(
	migration: Migration,
	params: Parameters<WriteClient["migrate"]>[1] & { responses?: Record<string, Response> } = {},
): Promise<{
	assets: PrismicMigrationAsset[]
	documents: PrismicMigrationDocument[]
	requests: MockMigrateRequest[]
}> {
	const { responses = {}, ...migrateParams } = params
	const requests: MockMigrateRequest[] = []
	const createdAssets: Record<string, object> = {}
	const client = createWriteClient("example", {
		writeToken: "token",
		fetch: async (input, { method = "GET", headers = {}, body, signal } = {}) => {
			const url = new URL(input)
			const [, resource, id] = url.pathname.split("/")
			const name = `${method} ${url.pathname}`
			const data = typeof body === "string" ? JSON.parse(body) : Object.fromEntries(body ?? [])
			requests.push({ name, headers, body: data, signal })
			if (responses[name]) return responses[name].clone()

			switch (`${method} ${resource}`) {
				case "GET api":
					return Response.json({ languages: [{ id: "en-us" }, { id: "fr-fr" }] })
				case "GET tags":
					return Response.json({ items: [{ id: "existing-id", name: "existing" }] })
				case "POST tags":
					return Response.json({ id: `${data.name}-id`, name: data.name }, { status: 201 })
				case "POST assets": {
					const { file, ...metadata } = data
					const asset = {
						id: `${file.name}-id`,
						url: `https://images.prismic.io/example/${file.name}?auto=format`,
						width: 1,
						height: 2,
						...metadata,
					}
					createdAssets[asset.id] = asset

					return Response.json(asset)
				}
				case "PATCH assets":
					return Response.json(createdAssets[id])
				case "POST documents":
					return Response.json({ id: `${data.title}-id` }, { status: 201 })
				case "PUT documents":
					return Response.json({})
				default:
					return new Response("file", { headers: { "content-type": "image/png" } })
			}
		},
	})
	const assets: PrismicMigrationAsset[] = []
	const documents: PrismicMigrationDocument[] = []
	await getWaitTime(() =>
		client.migrate(migration, {
			...migrateParams,
			reporter: (event) => {
				if (event.type === "assets:creating") assets.push(event.data.asset)
				if (event.type === "documents:updating") documents.push(event.data.document)
			},
		}),
	)

	return { assets, documents, requests }
}

export async function getMigrationDocuments(language?: string): Promise<MigrationDocument[]> {
	const { results: releases } = await fetchCore("releases?include_migration_releases=true")
	const release = releases.find((release: { migration: boolean }) => release.migration)
	return await searchDocuments({ language, statuses: [`release:${release.id}`] })
}

// oxlint-disable-next-line no-explicit-any
export async function getDocumentData(versionId: string): Promise<any> {
	return await fetchCore(`documents/data/${versionId}`)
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

export function createRepositoryName(): string {
	return `e2e-tests-prismicio-client-${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`
}

export async function createRepository(name: string, writeToken: string): Promise<void> {
	await postWroom("authentication/newrepository", {
		domain: name,
		framework: "next",
		plan: "personal",
		isAnnual: "false",
		role: "developer",
	})
	await postWroom("app/settings/multilanguages/en-us/createMasterLang", undefined, name)
	await postWroom("app/settings/multilanguages", { languages: ["fr-fr"] }, name)
	const headers = { authorization: `Bearer ${writeToken}`, repository: name }
	for (const body of [page, single]) {
		const url = getPrismicURL("customtypes/insert", "customtypes")
		await fetchJSON(url, { method: "POST", body, headers })
	}
}

export async function deleteRepository(name: string): Promise<void> {
	const data = { confirm: name, password: process.env.E2E_PRISMIC_PASSWORD }
	try {
		await postWroom("app/settings/delete", data, name)
	} catch {
		await postWroom("app/settings/delete", data, name).catch((error) => {
			if (!/returned 404/.test(error.message)) throw error
		})
	}
}

const cookies = new Map<string, string>()

// oxlint-disable-next-line no-explicit-any
export async function postWroom(path: string, body?: unknown, subdomain?: string): Promise<any> {
	const signIn = "authentication/signin"
	if (cookies.size === 0 && path !== signIn) {
		const { E2E_PRISMIC_EMAIL: email, E2E_PRISMIC_PASSWORD: password } = process.env
		await postWroom(signIn, { email, password })
	}
	const url = getPrismicURL(path, subdomain)
	const xsrf = cookies.get("X_XSRF")
	if (xsrf) url.searchParams.set("_", xsrf)
	const cookie = [...cookies].map(([name, value]) => `${name}=${value}`).join("; ")
	const res = await fetchPrismic(url, { method: "POST", body, headers: { cookie } })
	for (const cookie of res.headers.getSetCookie()) {
		const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/)!
		cookies.set(name, value)
	}
	return await parseBody(res)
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
	if (!text || !res.headers.get("content-type")?.includes("json")) return
	try {
		return JSON.parse(text)
	} catch {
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
