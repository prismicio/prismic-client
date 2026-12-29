import process from "node:process"

import type { PrismicDocument, Ref } from "@prismicio/client"
import type { CustomType } from "@prismicio/types-internal/lib/customtypes"

// oxlint-disable-next-line no-explicit-any
export type Document = PrismicDocument<Record<string, any>>

export type CoreDocument = {
	id: string
	custom_type_id: string
	group_lang_id: string
	versions: { version_id: string; uid?: string }[]
}

export type CoreDocuments = { total: number; cursor: string; results: CoreDocument[] }

export type DocumentParams = {
	title?: string
	locale?: string
	release_id?: string
	tags?: string[]
	data?: Record<string, unknown>
}

export type Asset = {
	id: string
	url: string
	filename: string
	alt?: string
	credits?: string
	notes?: string
	tags: { name: string }[]
}

type Release = { id: string; label: string; migration: boolean }

const baseURL = process.env.PRISMIC_WROOM_BASE_URL || "https://prismic.io"
const auth = {
	email: process.env.E2E_PRISMIC_EMAIL,
	password: process.env.E2E_PRISMIC_PASSWORD,
}

export async function createRepository(customTypes: CustomType[]): Promise<Repository> {
	const name = `e2e-tests-prismicio-client-${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`
	await postWroom(new URL("authentication/newrepository", baseURL), {
		domain: name,
		framework: "next",
		plan: "personal",
		isAnnual: "false",
		role: "developer",
	})
	const repository = new Repository(name)
	await repository.configure(customTypes)
	return repository
}

export class Repository {
	name: string
	endpoint: string

	constructor(name: string) {
		this.name = name
		this.endpoint = new URL("api/v2/", withSubdomain(`${name}.cdn`)).toString()
	}

	async configure(customTypes: CustomType[]): Promise<void> {
		await this.#postWroom("app/settings/multilanguages/en-us/createMasterLang")
		await this.#postWroom("app/settings/multilanguages", { languages: ["fr-fr"] })
		for (const customType of customTypes) {
			await this.#fetch(new URL("customtypes/insert", withSubdomain("customtypes")), {
				method: "POST",
				body: customType,
			})
		}
	}

	async delete(): Promise<void> {
		const data = { confirm: this.name, password: auth.password }
		try {
			await this.#postWroom("app/settings/delete", data)
		} catch {
			// The deletion can return a 500 but succeed. A second attempt then returns a 404.
			await this.#postWroom("app/settings/delete", data, [404])
		}
	}

	async createAccessToken(): Promise<string> {
		const app = await this.#postWroom("settings/security/oauthapp", { app_name: "test" })
		const authorization = await this.#postWroom("settings/security/authorizations", {
			app: app.id,
			scope: "master+releases",
		})
		return authorization.token
	}

	async createRelease(label: string): Promise<Release> {
		return await this.#postWroom("app/releases", { label })
	}

	async publishRelease(id: string): Promise<void> {
		const previous = await this.getMasterRef()
		await this.#fetch(this.#core(`releases/${id}/publish`), { method: "POST" })

		// For a few seconds, some requests can still return the previous ref. Parallel requests use
		// separate connections, which can reach different servers.
		let lastStale = Date.now()
		await waitFor(async () => {
			const refs = await Promise.all(Array.from({ length: 5 }, () => this.getMasterRef()))
			if (refs.includes(previous)) lastStale = Date.now()
			return Date.now() - lastStale >= 5000
		}, 60_000)
	}

	async getMigrationRelease(): Promise<Release> {
		const res = await this.#fetch(this.#core("releases?include_migration_releases=true"))
		const { results }: { results: Release[] } = await res.json()
		const release = results.find((release) => release.migration)
		if (!release) throw new Error("The repository does not have a migration release.")
		return release
	}

	async createDocument(
		type: string,
		params: DocumentParams = {},
		accessToken?: string,
	): Promise<Document> {
		const res = await this.#fetch(this.#core("documents"), {
			method: "POST",
			body: {
				custom_type_id: type,
				title: "",
				tags: [],
				locale: "en-us",
				integration_field_ids: [],
				...params,
				data: { uid: crypto.randomUUID(), uid_TYPE: "UID", ...params.data },
			},
		})
		const { id }: CoreDocument = await res.json()
		if (!params.release_id) {
			await this.#waitForNewMasterRef(() =>
				this.#fetch(this.#core(`documents/${id}/draft`), {
					method: "PATCH",
					body: { status: "published" },
				}),
			)
		}

		return await waitFor(async () => {
			const refs = await this.getRefs(accessToken)
			const ref = refs.find((ref) =>
				params.release_id ? ref.id === params.release_id : ref.isMasterRef,
			)
			if (!ref) return
			const url = new URL("documents/search", this.endpoint)
			url.search = new URLSearchParams({
				ref: ref.ref,
				q: `[[at(document.id, "${id}")]]`,
				lang: "*",
				routes: JSON.stringify([{ type: "page", path: "/:uid" }]),
				...(accessToken ? { access_token: accessToken } : {}),
			}).toString()
			const res = await fetch(url)
			const { results }: { results?: Document[] } = await res.json()
			return results?.[0]
		})
	}

	async getDocuments(body: {
		language?: string
		statuses?: string[]
		groupLangIds?: string[]
	}): Promise<CoreDocuments> {
		const res = await this.#fetch(this.#core("documents/search"), { method: "POST", body })
		return await res.json()
	}

	// oxlint-disable-next-line no-explicit-any
	async getDocumentData(versionID: string): Promise<any> {
		const res = await this.#fetch(this.#core(`documents/data/${versionID}`))
		return await res.json()
	}

	async getAsset(params: { id: string } | { filename: string }): Promise<Asset> {
		// Need to wait for new assets to be indexed.
		return await waitFor(async () => {
			const res = await this.#fetch(new URL("assets?limit=100", withSubdomain("asset-api")))
			const { items }: { items: Asset[] } = await res.json()
			return items.find((item) =>
				"id" in params ? item.id === params.id : item.filename === params.filename,
			)
		}, 30_000)
	}

	async getMetadata(accessToken?: string): Promise<{ refs: Ref[]; languages: unknown[] }> {
		const url = new URL(this.endpoint)
		if (accessToken) url.searchParams.set("access_token", accessToken)
		const res = await fetch(url)
		if (!res.ok) throw new Error(`GET ${url.pathname} returned ${res.status}.`)
		return await res.json()
	}

	async getRefs(accessToken?: string): Promise<Ref[]> {
		return (await this.getMetadata(accessToken)).refs
	}

	async getMasterRef(): Promise<string> {
		return (await this.getRefs()).find((ref) => ref.isMasterRef)!.ref
	}

	/** Returns the release that the setup created. */
	async getRelease(accessToken: string): Promise<Ref> {
		return (await this.getRefs(accessToken)).find((ref) => ref.label === "test")!
	}

	async #waitForNewMasterRef(publish: () => Promise<unknown>): Promise<void> {
		const previous = await this.getMasterRef()
		await publish()
		await waitFor(async () => (await this.getMasterRef()) !== previous)
	}

	#core(path: string): URL {
		return new URL(`core/${path}`, withSubdomain(this.name))
	}

	// oxlint-disable-next-line no-explicit-any
	async #postWroom(path: string, data?: unknown, allowedStatuses?: number[]): Promise<any> {
		return await postWroom(new URL(path, withSubdomain(this.name)), data, allowedStatuses)
	}

	async #fetch(url: URL, init: { method?: string; body?: unknown } = {}): Promise<Response> {
		const { method = "GET", body } = init
		const res = await fetch(url, {
			method,
			body: JSON.stringify(body),
			headers: {
				authorization: `Bearer ${await getWriteToken()}`,
				repository: this.name,
				...(body ? { "content-type": "application/json" } : {}),
			},
		})
		if (!res.ok) throw new Error(`${method} ${url} returned ${res.status}: ${await res.text()}`)
		return res
	}
}

let writeToken: Promise<string> | undefined
export function getWriteToken(): Promise<string> {
	return (writeToken ??= (async () => {
		const res = await fetch(new URL("login", withSubdomain("auth")), {
			method: "POST",
			body: JSON.stringify(auth),
			headers: { "content-type": "application/json" },
		})
		if (!res.ok) throw new Error("Could not log in to Prismic. Check your credentials.")
		return await res.text()
	})())
}

const cookies = new Map<string, string>()
// oxlint-disable-next-line no-explicit-any
async function postWroom(url: URL, data?: unknown, allowedStatuses: number[] = []): Promise<any> {
	const signin = new URL("authentication/signin", baseURL)
	if (cookies.size === 0 && url.href !== signin.href) await postWroom(signin, auth)
	const xsrf = cookies.get("X_XSRF")
	if (xsrf) url.searchParams.set("_", xsrf)
	const res = await fetch(url, {
		method: "POST",
		body: JSON.stringify(data),
		headers: {
			cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
			...(data ? { "content-type": "application/json" } : {}),
		},
	})
	for (const cookie of res.headers.getSetCookie()) {
		const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/)!
		cookies.set(name, value)
	}
	if (!res.ok && !allowedStatuses.includes(res.status)) {
		throw new Error(`POST ${url.pathname} returned ${res.status}: ${await res.text()}`)
	}
	return res.headers.get("content-type")?.includes("json") ? await res.json() : undefined
}

function withSubdomain(subdomain: string): URL {
	const url = new URL(baseURL)
	url.hostname = `${subdomain}.${url.hostname}`
	return url
}

async function waitFor<T>(fn: () => Promise<T | undefined | false>, timeout = 10_000): Promise<T> {
	const deadline = Date.now() + timeout
	while (Date.now() < deadline) {
		const res = await fn()
		if (res) return res
		await new Promise((resolve) => setTimeout(resolve, 1000))
	}
	throw new Error(`Timed out after ${timeout}ms.`)
}
