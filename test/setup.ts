// Creates the test repositories, runs the tests, and deletes the repositories.
import process from "node:process"
import { pipeline } from "node:stream/promises"
import { run } from "node:test"
import { spec } from "node:test/reporters"

import type { PrismicDocument, Ref } from "@prismicio/client"
import type { CustomType } from "@prismicio/types-internal/lib/customtypes"

import { fetchJSON, fetchPrismic, getEndpoint, getPrismicURL, parseBody, waitFor } from "./utils.ts"

type PageDocument = PrismicDocument & { uid: string }

/** The content that `utils.ts` reads. */
export type Context = {
	endpoint: string
	repositoryName: string
	/** For tests that publish the migration release, which other tests also change. */
	publishRepositoryName: string
	writeToken: string
	accessToken: string
	masterRef: string
	release: Ref
	docs: {
		default: PageDocument
		default2: PageDocument
		default3: PageDocument
		default4: PageDocument
		french: PageDocument
		defaultSingle: PrismicDocument
	}
}

const page: CustomType = {
	id: "page",
	status: true,
	label: "Page",
	format: "page",
	repeatable: true,
	json: {
		Main: {
			uid: { type: "UID" },
			link: { type: "Link", config: { allowText: true } },
			var_link: { type: "Link", config: { variants: ["foo"] } },
			image: { type: "Image", config: { thumbnails: [{ name: "square" }] } },
			richtext: { type: "StructuredText", config: { multi: "paragraph,image,hyperlink" } },
		},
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

const email = process.env.E2E_PRISMIC_EMAIL
const password = process.env.E2E_PRISMIC_PASSWORD
if (!email || !password) {
	throw new Error("Set E2E_PRISMIC_EMAIL and E2E_PRISMIC_PASSWORD. See .env.test.example.")
}

const repositoryName = createRepositoryName()
const publishRepositoryName = createRepositoryName()
const endpoint = getEndpoint(repositoryName)
let writeToken: string

export async function globalSetup(): Promise<void> {
	try {
		// The response has a JSON content type, but its body is the bare token.
		const login = getPrismicURL("login", "auth")
		const res = await fetchPrismic(login, { method: "POST", body: { email, password } })
		writeToken = await res.text()
		await createRepository(publishRepositoryName, [page])
		await createRepository(repositoryName, [page, single])
		process.env.TEST_CONTEXT = JSON.stringify(await createContext())
	} catch (error) {
		await globalTeardown().catch(console.error)
		throw error
	}
}

export async function globalTeardown(): Promise<void> {
	const deletions = await Promise.allSettled([
		deleteRepository(repositoryName),
		deleteRepository(publishRepositoryName),
	])
	for (const deletion of deletions) if (deletion.status === "rejected") throw deletion.reason
}

async function createContext(): Promise<Context> {
	const app = await postWroom("settings/security/oauthapp", { app_name: "test" }, repositoryName)
	const { token: accessToken } = await postWroom(
		"settings/security/authorizations",
		{ app: app.id, scope: "master+releases" },
		repositoryName,
	)
	const { id: releaseID } = await postWroom("app/releases", { label: "test" }, repositoryName)
	const content = await postWroom("app/releases", { label: "content" }, repositoryName)
	const ids = await Promise.all([
		createDocument(content.id, { custom_type_id: "page", tags: ["foo"] }),
		createDocument(content.id, { custom_type_id: "page", tags: ["bar"] }),
		createDocument(content.id, { custom_type_id: "page", tags: ["foo", "bar"] }),
		createDocument(content.id, { custom_type_id: "page", tags: ["foo", "bar"] }),
		createDocument(content.id, { custom_type_id: "page", locale: "fr-fr" }),
		createDocument(content.id, { custom_type_id: "single" }),
	])
	const masterRef = await publishRelease(content.id)
	const refs = await getRefs(accessToken)
	const [doc, default2, default3, default4, french, defaultSingle] = await getDocuments(
		ids,
		masterRef,
	)
	return {
		endpoint,
		repositoryName,
		publishRepositoryName,
		writeToken,
		accessToken,
		masterRef,
		release: refs.find((ref) => ref.id === releaseID)!,
		docs: { default: doc, default2, default3, default4, french, defaultSingle } as Context["docs"],
	}
}

function createRepositoryName() {
	return `e2e-tests-prismicio-client-${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`
}

async function createRepository(name: string, models: CustomType[]) {
	await postWroom("authentication/newrepository", {
		domain: name,
		framework: "next",
		plan: "personal",
		isAnnual: "false",
		role: "developer",
	})
	await postWroom("app/settings/multilanguages/en-us/createMasterLang", undefined, name)
	await postWroom("app/settings/multilanguages", { languages: ["fr-fr"] }, name)
	for (const body of models) {
		const url = getPrismicURL("customtypes/insert", "customtypes")
		await fetchJSON(url, { method: "POST", body, headers: getHeaders(name) })
	}
}

async function deleteRepository(name: string) {
	const data = { confirm: name, password }
	try {
		await postWroom("app/settings/delete", data, name)
	} catch {
		// The deletion can return a 500 but succeed. A second attempt then returns a 404.
		await postWroom("app/settings/delete", data, name).catch((error) => {
			if (!/returned 404/.test(error.message)) throw error
		})
	}
}

async function createDocument(
	releaseID: string,
	params: { custom_type_id: string; locale?: string; tags?: string[] },
): Promise<string> {
	const { id } = await postCore("documents", {
		title: "",
		tags: [],
		locale: "en-us",
		integration_field_ids: [],
		release_id: releaseID,
		data: { uid: crypto.randomUUID(), uid_TYPE: "UID" },
		...params,
	})
	return id
}

/** Publishes a release and returns the new master ref. */
async function publishRelease(id: string): Promise<string> {
	const previous = await getMasterRef()
	await postCore(`releases/${id}/publish`)

	// For a few seconds, some requests can still return the previous ref. Parallel requests use
	// separate connections, which can reach different servers.
	let lastStale = Date.now()
	return await waitFor(async () => {
		const refs = await Promise.all(Array.from({ length: 5 }, getMasterRef))
		if (refs.includes(previous)) lastStale = Date.now()
		return Date.now() - lastStale >= 5000 && refs[0]
	}, 60_000)
}

async function getMasterRef() {
	return (await getRefs()).find((ref) => ref.isMasterRef)!.ref
}

async function getRefs(accessToken?: string): Promise<Ref[]> {
	const url = new URL(endpoint)
	if (accessToken) url.searchParams.set("access_token", accessToken)
	return (await fetchJSON(url)).refs
}

/** Returns documents in the order of their IDs. */
async function getDocuments(ids: string[], ref: string): Promise<PrismicDocument[]> {
	const url = new URL("documents/search", endpoint)
	url.searchParams.set("ref", ref)
	url.searchParams.set("q", `[[in(document.id, ${JSON.stringify(ids)})]]`)
	url.searchParams.set("lang", "*")
	url.searchParams.set("routes", JSON.stringify([{ type: "page", path: "/:uid" }]))
	return await waitFor(async () => {
		const { results }: { results: PrismicDocument[] } = await fetchJSON(url)
		const documents = ids.map((id) => results.find((result) => result.id === id))
		return documents.every((document) => document !== undefined) && documents
	})
}

function getHeaders(repositoryName: string) {
	return { authorization: `Bearer ${writeToken}`, repository: repositoryName }
}

async function postCore(path: string, body?: unknown) {
	const url = getPrismicURL(`core/${path}`, repositoryName)
	return await fetchJSON(url, { method: "POST", body, headers: getHeaders(repositoryName) })
}

const cookies = new Map<string, string>()

/** Posts to the API behind Prismic's dashboard, which uses a cookie session. */
// oxlint-disable-next-line no-explicit-any
async function postWroom(path: string, body?: unknown, subdomain?: string): Promise<any> {
	const signIn = "authentication/signin"
	if (cookies.size === 0 && path !== signIn) await postWroom(signIn, { email, password })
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

// Once Node.js 22 support ends, delete everything below and run the tests with
// `node --test --test-global-setup=test/setup.ts`.
const files = process.argv.slice(2)

// An interrupted run stops the tests and continues to the teardown.
const interruption = new AbortController()
process.on("SIGINT", () => interruption.abort())

await globalSetup()
try {
	const tests = run({
		globPatterns: files.length > 0 ? files : ["test/*.test.ts"],
		concurrency: true,
		timeout: 600_000,
		signal: interruption.signal,
	})
	tests.on("test:fail", () => {
		process.exitCode = 1
	})
	await pipeline(tests, new spec(), process.stdout, { end: false })
} finally {
	await globalTeardown()
}
