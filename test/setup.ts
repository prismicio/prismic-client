import process from "node:process"
import { pipeline } from "node:stream/promises"
import { run } from "node:test"
import { spec } from "node:test/reporters"

import type { PrismicDocument, Ref } from "@prismicio/client"

import {
	createRepository,
	createRepositoryName,
	deleteRepository,
	fetchJSON,
	fetchPrismic,
	getEndpoint,
	getPrismicURL,
	postWroom,
	waitFor,
} from "./utils.ts"

type PageDocument = PrismicDocument & { uid: string }

export type Context = {
	endpoint: string
	repositoryName: string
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

const email = process.env.E2E_PRISMIC_EMAIL
const password = process.env.E2E_PRISMIC_PASSWORD
if (!email || !password) {
	throw new Error("Set E2E_PRISMIC_EMAIL and E2E_PRISMIC_PASSWORD. See .env.test.example.")
}

const repositoryName = createRepositoryName()
const endpoint = getEndpoint(repositoryName)
let writeToken: string

export async function globalSetup(): Promise<void> {
	try {
		const login = getPrismicURL("login", "auth")
		const res = await fetchPrismic(login, { method: "POST", body: { email, password } })
		writeToken = await res.text()
		await createRepository(repositoryName, writeToken)
		process.env.TEST_CONTEXT = JSON.stringify(await createContext())
	} catch (error) {
		await globalTeardown().catch(console.error)
		throw error
	}
}

export async function globalTeardown(): Promise<void> {
	await deleteRepository(repositoryName)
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
		writeToken,
		accessToken,
		masterRef,
		release: refs.find((ref) => ref.id === releaseID)!,
		docs: { default: doc, default2, default3, default4, french, defaultSingle } as Context["docs"],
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

async function publishRelease(id: string): Promise<string> {
	const previous = await getMasterRef()
	await postCore(`releases/${id}/publish`)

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

async function postCore(path: string, body?: unknown) {
	const url = getPrismicURL(`core/${path}`, repositoryName)
	const headers = { authorization: `Bearer ${writeToken}`, repository: repositoryName }
	return await fetchJSON(url, { method: "POST", body, headers })
}

const files = process.argv.slice(2)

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
