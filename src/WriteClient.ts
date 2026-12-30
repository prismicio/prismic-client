import { Client, type ClientConfig } from "./Client.js"
import { ForbiddenError, InvalidDataError, NotFoundError, PrismicError } from "./errors.js"
import { getServiceURL, hasAll, pickText, toURL, warn } from "./internal.js"
import { link as isFilledLink } from "./isFilled.js"
import { type Migration, PrismicMigrationAsset, PrismicMigrationDocument } from "./Migration.js"
import { type FetchParams, type Reply, enqueue, send } from "./send.js"
import type { PrismicDocument, PublishMigrationReleaseResult } from "./types.js"
import { version } from "./version.js"

// oxlint-disable-next-line no-explicit-any
type Value = any
type Progress = { current: number; remaining: number; total: number }
type Counts = { documents: number; assets: number }
type Event<Type, Data> = { type: Type; data: Data }
type DocumentProgress = Progress & { document: PrismicMigrationDocument }
export type MigrateReporterEvents =
	| Event<"start", { pending: Counts }>
	| Event<"end", { migrated: Counts }>
	| Event<"assets:creating", Progress & { asset: PrismicMigrationAsset }>
	| Event<"assets:created", { created: number }>
	| Event<"documents:masterLocale", { masterLocale: string }>
	| Event<"documents:creating", DocumentProgress>
	| Event<"documents:created", { created: number }>
	| Event<"documents:updating", DocumentProgress>
	| Event<"documents:updated", { updated: number }>

export type WriteClientConfig = {
	writeToken: string
	assetAPIEndpoint?: string
	migrationAPIEndpoint?: string
} & ClientConfig

export class WriteClient<
	TDocuments extends PrismicDocument = PrismicDocument,
> extends Client<TDocuments> {
	writeToken: string

	#assetAPIEndpoint?: string
	#migrationAPIEndpoint?: string

	constructor(repositoryName: string, options: WriteClientConfig) {
		super(repositoryName, options)
		if (globalThis.window) {
			warn(
				"avoid-write-client-in-browser",
				"Prismic write client appears to be running in a browser environment. This is not recommended as it exposes your write token. Consider using Prismic write client in a server environment only, preferring the regular client for browser environment.",
			)
		}
		const { writeToken, assetAPIEndpoint, migrationAPIEndpoint } = options
		this.writeToken = writeToken
		if (assetAPIEndpoint) this.#assetAPIEndpoint = `${assetAPIEndpoint}/`
		if (migrationAPIEndpoint) this.#migrationAPIEndpoint = `${migrationAPIEndpoint}/`
	}

	set assetAPIEndpoint(value: string) {
		this.#assetAPIEndpoint = value
	}
	get assetAPIEndpoint(): string {
		return this.#assetAPIEndpoint ?? `${getServiceURL("asset-api", this.host)}/`
	}
	set migrationAPIEndpoint(value: string) {
		this.#migrationAPIEndpoint = value
	}
	get migrationAPIEndpoint(): string {
		return this.#migrationAPIEndpoint ?? `${getServiceURL("migration", this.host)}/`
	}

	/**
	 * Imports a migration's content as drafts to review.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#migrate}
	 */
	async migrate(
		migration: Migration<TDocuments>,
		{
			reporter,
			...params
		}: { reporter?: (event: MigrateReporterEvents) => void } & FetchParams = {},
	): Promise<void> {
		const report = (type: string, data: object) =>
			reporter?.({ type, data } as MigrateReporterEvents)
		const each = async <T>(
			items: { values(): Iterable<T> },
			[name, doing, done]: string[],
			task: (item: T) => Promise<void>,
		) => {
			let current = 0
			for (const item of items.values()) {
				const total = [...items.values()].length
				const progress = { current: ++current, remaining: total - current, total }
				report(`${name}s:${doing}`, { ...progress, [name]: item })
				await task(item)
			}
			report(`${name}s:${done}`, { [done]: current })
		}
		const documents = migration._documents
		const count = () => ({ documents: documents.length, assets: migration._assets.size })
		report("start", { pending: count() })
		await each(migration._assets, ["asset", "creating", "created"], async (asset) => {
			asset.asset = await this.#createAsset(asset, params)
		})

		const masterLocale = (await this.getRepository(params)).languages[0].id
		report("documents:masterLocale", { masterLocale })
		const pending = documents.filter(({ document }) => !document.id)
		const isMaster = ({ document }: (typeof documents)[0]) => document.lang === masterLocale
		const ordered = [...pending.filter(isMaster).reverse(), ...pending.filter((d) => !isMaster(d))]
		await each(ordered, ["document", "creating", "created"], async (migrated) => {
			const { document, masterLanguageDocument, originalPrismicDocument, title } = migrated
			const original = originalPrismicDocument?.alternate_languages.find(
				({ lang }) => lang === masterLocale,
			)
			const master = masterLanguageDocument
				? await resolveLink(masterLanguageDocument)
				: original && migration._getByOriginalID(original.id)?.document
			const { type, uid, lang, tags } = document
			const languages = { lang, alternate_language_id: master?.id }
			const body = { title, type, uid: uid || undefined, ...languages, tags, data: {} }
			document.id = (
				await this.#write("migration", "POST", "documents", 201, params, body)
			).json().id
		})
		await each(documents, ["document", "updating", "updated"], async ({ document, title }) => {
			const { id, uid, tags } = document
			const data = await resolveData(document.data, migration)
			const body = { title, uid: uid || undefined, tags, data }
			await this.#write("migration", "PUT", `documents/${id}`, 200, params, body)
		})
		report("end", { migrated: count() })
	}

	/**
	 * Publishes the content you imported.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#publishmigrationrelease}
	 */
	async publishMigrationRelease(params?: FetchParams): Promise<PublishMigrationReleaseResult> {
		const path = "migration-release/publish"
		const { totalItems } = (await this.#write("migration", "POST", path, 202, params, {})).json()
		return { totalItems }
	}

	async #createAsset(
		{ config }: PrismicMigrationAsset,
		params: FetchParams,
	): Promise<PrismicMigrationAsset["asset"]> {
		const { file, filename, notes, credits, alt, tags } = config
		const isRemote = file instanceof URL || (typeof file === "string" && toURL(file))
		const content = isRemote ? await this.#download(String(file), params) : (file as BlobPart)
		const body = new FormData()
		const type = content instanceof File ? content.type : undefined
		body.append("file", new File([content], filename, { type }))
		for (const [name, value] of Object.entries({ notes, credits, alt })) {
			if (value) body.append(name, value)
		}
		const asset = (await this.#write("asset", "POST", "assets", 200, params, body)).json()
		if (!tags?.length) return asset
		const ids = await enqueue(`${this.repositoryName} tags`, 0, () => this.#getTagIDs(tags))
		return (
			await this.#write("asset", "PATCH", `assets/${asset.id}`, 200, {}, { tags: ids })
		).json()
	}

	async #download(url: string, params: FetchParams): Promise<File> {
		const reply = await send(this, new URL(url), params)
		if (!reply.ok) throw new PrismicError("Could not fetch foreign asset", url, undefined)
		return new File([reply.bytes], "", { type: reply.headers.get("content-type") || undefined })
	}

	async #getTagIDs(names: string[]): Promise<string[]> {
		const { items } = (await this.#write("asset", "GET", "tags", 200)).json()
		const ids = new Map<string, string>(
			items.map((tag: { id: string; name: string }) => [tag.name, tag.id]),
		)
		for (const name of names) {
			if (!ids.has(name)) {
				ids.set(name, (await this.#write("asset", "POST", "tags", 201, {}, { name })).json().id)
			}
		}
		return names.map((name) => ids.get(name)!)
	}
	async #write(
		api: "asset" | "migration",
		method: string,
		path: string,
		status: number,
		params?: FetchParams,
		body?: FormData | Record<string, unknown>,
	): Promise<Reply> {
		const isMigration = api === "migration"
		const url = new URL(path, isMigration ? this.migrationAPIEndpoint : this.assetAPIEndpoint)
		const isJSON = body && !(body instanceof FormData)
		const reply = await send(this, url, params, {
			method,
			body: isJSON ? JSON.stringify(body) : body,
			headers: {
				...(isJSON && { "content-type": "application/json" }),
				...(isMigration && { "x-client": `prismicio-client/${version}` }),
				repository: this.repositoryName,
				authorization: `Bearer ${this.writeToken}`,
			},
		})
		if (reply.status === status) return reply
		const json = reply.json()
		const errors = {
			400: InvalidDataError,
			401: ForbiddenError,
			403: ForbiddenError,
			404: NotFoundError,
		}
		const ErrorType = errors[reply.status as keyof typeof errors] ?? PrismicError
		const message = isMigration ? (json.message ?? json.Message) : json.error
		throw new ErrorType<unknown>(message, reply.url, json)
	}
}

async function resolveLink(target: Value, text = {}): Promise<Value> {
	if (typeof target === "function") return resolveLink(await target(), text)
	const { id, link_type } =
		(target instanceof PrismicMigrationDocument ? target.document : target) ?? {}
	const properties = link_type ? { ...text, ...pickText(target) } : text
	if (typeof id === "string") return { ...properties, link_type: "Document", id }
	return id ? resolveLink(id, properties) : { ...properties, link_type: "Any" }
}

function resolveImage(image: Value, migration: Migration<Value>): Value {
	const { id: master, ...thumbnails } =
		image instanceof PrismicMigrationAsset ? { id: image } : image
	const asset = migration._assets.get(master.config.id)?.asset
	if (!asset) return undefined
	const { originalField } = master
	const query = (originalField?.url || asset.url).split("?")[1]
	return {
		id: asset.id,
		url: asset.url.split("?")[0] + (query ? `?${query}` : ""),
		dimensions: { width: asset.width, height: asset.height },
		edit: originalField?.edit ?? { x: 0, y: 0, zoom: 1, background: "transparent" },
		alt: master.config.alt || asset.alt || null,
		copyright: asset.credits || null,
		...Object.fromEntries(
			Object.entries(thumbnails).map(([name, image]) => [name, resolveImage(image, migration)]),
		),
	}
}
async function resolveData(value: Value, migration: Migration<Value>): Promise<Value> {
	if (typeof value === "function") return resolveData(await value(), migration)
	if (!value || typeof value !== "object") return value

	const { id, link_type } = value
	const isAsset = (value: unknown) => value instanceof PrismicMigrationAsset
	const isDocument = (value: Value) =>
		value instanceof PrismicMigrationDocument ||
		(typeof value.href === "string" &&
			toURL(value.href) &&
			Array.isArray(value.tags) &&
			hasAll(value, "id type lang"))
	if (isDocument(value)) return resolveLink(value)
	if (link_type === "Document" && (typeof id === "function" || typeof id === "object")) {
		return resolveLink(value)
	}
	if (isAsset(value) || (isAsset(id) && Object.values(value).every(isAsset))) {
		return resolveImage(value, migration)
	}
	if (isAsset(id) && link_type === "Media") {
		const asset = migration._assets.get(id.config.id)?.asset
		const link = asset ? { id: asset.id, link_type } : { link_type: "Any" }
		return { ...pickText(value), ...link }
	}
	if (isAsset(id) && value.type === "image") {
		const image = resolveImage(id, migration)
		const linkTo = await resolveData(value.linkTo, migration)
		return image && { ...image, type: "image", linkTo: isFilledLink(linkTo) ? linkTo : undefined }
	}
	const entries: [string, Value][] = []
	for (const [key, item] of Object.entries(value)) {
		entries.push([key, await resolveData(item, migration)])
	}
	if (Array.isArray(value)) return entries.map(([, item]) => item).filter(Boolean)
	return Object.fromEntries(entries)
}

export interface CreateWriteClient {
	/**
	 * Creates a client for importing content from a script or server.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createwriteclient}
	 */
	<TDocuments extends PrismicDocument>(
		...args: ConstructorParameters<typeof WriteClient>
	): WriteClient<TDocuments>
}
export const createWriteClient: CreateWriteClient = <TDocuments extends PrismicDocument>(
	...args: ConstructorParameters<typeof WriteClient>
) => new WriteClient<TDocuments>(...args)
