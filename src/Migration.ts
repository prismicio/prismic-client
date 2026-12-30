import { PrismicError } from "./errors.js"
import { pickText } from "./internal.js"
import type { FilledContentRelationshipField, FilledLinkToMediaField } from "./types.js"
import type { AnyOEmbed, EmbedField, FilledImageFieldImage, LinkToMediaField } from "./types.js"
import type { OEmbedExtra, PrismicDocument, PrismicDocumentWithUID } from "./types.js"
import type { RTImageNode, SharedSlice } from "./types.js"

type Of<TDocuments extends { type: string }, TType extends TDocuments["type"]> =
	Extract<TDocuments, { type: TType }> extends never
		? TDocuments
		: Extract<TDocuments, { type: TType }>
type FileLike = string | URL | File | NonNullable<ConstructorParameters<typeof File>[0]>[0]
type AssetTag = {
	id: string
	name: string
	created_at: number
	last_modified: number
	uploader_id?: string
	count?: number
}
type Asset = {
	id: string
	url: string
	created_at: number
	last_modified: number
	filename: string
	extension: string
	size: number
	kind: "audio" | "document" | "image" | "video"
	width?: number
	height?: number
	notes?: string
	credits?: string
	alt?: string
	tags?: AssetTag[]
	origin_url?: string
	uploader_id?: string
	search_highlight?: {
		filename?: string[]
		notes?: string[]
		credits?: string[]
		alt?: string[]
	}
}

type AssetMetadata = { notes?: string; credits?: string; alt?: string; tags?: string[] }
type AssetConfig = { id: FileLike; file: FileLike; filename: string } & AssetMetadata
type AssetField = FilledImageFieldImage | FilledLinkToMediaField

export class PrismicMigrationAsset {
	asset?: Asset
	constructor(
		public config: AssetConfig,
		public originalField?: AssetField | RTImageNode,
	) {}
}

export type MigrationImage =
	| PrismicMigrationAsset
	| ({ id: PrismicMigrationAsset } & Record<string, PrismicMigrationAsset>)
export type MigrationLinkToMedia = Pick<LinkToMediaField<"filled">, "link_type" | "text"> & {
	id: PrismicMigrationAsset
}
export type MigrationRTImageNode = InjectMigrationSpecificTypes<
	Pick<RTImageNode, "type" | "linkTo">
> & { id: PrismicMigrationAsset }
type Target<TDocuments extends PrismicDocument> =
	| TDocuments
	| PrismicMigrationDocument<TDocuments>
	| undefined
type TargetOrThunk<TDocuments extends PrismicDocument> =
	| Target<TDocuments>
	| (() => Promise<Target<TDocuments>> | Target<TDocuments>)
export type MigrationContentRelationship<TDocuments extends PrismicDocument = PrismicDocument> =
	| TargetOrThunk<TDocuments>
	| { link_type: "Any" | "Document"; id: TargetOrThunk<TDocuments> }

export type InjectMigrationSpecificTypes<T> = T extends RTImageNode
	? | T
		| (Omit<T, "linkTo"> & InjectMigrationSpecificTypes<Pick<T, "linkTo">>)
		| MigrationRTImageNode
		| undefined
	: T extends FilledImageFieldImage
		? T | MigrationImage | undefined
		: T extends FilledLinkToMediaField
			? T | MigrationLinkToMedia | undefined
			: T extends FilledContentRelationshipField
				? T | MigrationContentRelationship
				: T extends EmbedField<AnyOEmbed & OEmbedExtra, "filled">
					? T | Pick<T, "embed_url">
					: T extends SharedSlice
						? T | InjectMigrationSpecificTypes<Omit<T, "id" | "slice_label" | "version">>
						: // oxlint-disable-next-line no-explicit-any
							T extends Record<any, any>
							? { [P in keyof T]: InjectMigrationSpecificTypes<T[P]> }
							: T extends Array<infer U>
								? Array<InjectMigrationSpecificTypes<U>>
								: T
type TypeAndData<TDocument extends PrismicDocument> =
	TDocument extends PrismicDocument<infer TData, infer TType>
		? {
				type: TType
				data: InjectMigrationSpecificTypes<TData>
			} & (TDocument extends PrismicDocumentWithUID
				? Pick<TDocument, "uid">
				: Partial<Pick<TDocument, "uid">>)
		: never
export type PendingPrismicDocument<TDocument extends PrismicDocument = PrismicDocument> = Pick<
	TDocument,
	"lang"
> &
	Partial<Pick<TDocument, "tags">> &
	TypeAndData<TDocument>
export type ExistingPrismicDocument<TDocument extends PrismicDocument = PrismicDocument> = Omit<
	TDocument,
	"uid" | "type" | "data"
> &
	TypeAndData<TDocument>
type AnyDocument<TDocument extends PrismicDocument> =
	| PendingPrismicDocument<TDocument>
	| ExistingPrismicDocument<TDocument>

export class PrismicMigrationDocument<TDocument extends PrismicDocument = PrismicDocument> {
	document: AnyDocument<TDocument> & Partial<Pick<TDocument, "id">>
	title?: string
	masterLanguageDocument?: MigrationContentRelationship
	originalPrismicDocument?: ExistingPrismicDocument<PrismicDocument>

	constructor(
		document: AnyDocument<TDocument>,
		title?: string,
		params?: {
			masterLanguageDocument?: MigrationContentRelationship
			originalPrismicDocument?: ExistingPrismicDocument<PrismicDocument>
		},
	) {
		this.document = document
		this.title = title
		this.masterLanguageDocument = params?.masterLanguageDocument
		this.originalPrismicDocument = params?.originalPrismicDocument
	}
}
// oxlint-disable-next-line no-explicit-any
type Value = any
const hasAll = (value: Value, keys: string) => keys.split(" ").every((key) => key in value)
const isRelationship = (value: Value) =>
	value.link_type === "Document" && !("version" in value) && hasAll(value, "id type tags lang")
const isMedia = (value: Value) =>
	value.link_type === "Media" && !("version" in value) && hasAll(value, "id name kind url size")
const isImage = (value: Value) =>
	typeof value?.url === "string" &&
	(!("version" in value) || typeof value.version === "object") &&
	hasAll(value, "id dimensions edit alt copyright")

export class Migration<TDocuments extends PrismicDocument = PrismicDocument> {
	_assets: Map<FileLike, PrismicMigrationAsset> = new Map()
	_documents: PrismicMigrationDocument<TDocuments>[] = []

	/**
	 * Adds a media file to import.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createasset}
	 */
	createAsset(asset: Asset): PrismicMigrationAsset
	/**
	 * Adds a media file to import.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createasset}
	 */
	createAsset(imageOrLinkToMediaField: AssetField): PrismicMigrationAsset
	/**
	 * Adds a media file to import.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createasset}
	 */
	createAsset(file: FileLike, filename: string, params?: AssetMetadata): PrismicMigrationAsset
	createAsset(
		source: FileLike | Asset | AssetField,
		filename?: string,
		metadata: AssetMetadata = {},
	): PrismicMigrationAsset {
		const { config, field } = toConfig(source, filename, metadata)
		validate(config)
		const asset = new PrismicMigrationAsset(config, field)
		const existing = this._assets.get(config.id)?.config
		if (existing) {
			existing.notes ||= config.notes
			existing.credits ||= config.credits
			existing.alt ||= config.alt
			existing.tags = [...new Set([...(existing.tags ?? []), ...(config.tags ?? [])])]
		} else {
			this._assets.set(config.id, asset)
		}
		return asset
	}

	/**
	 * Adds a new document to import.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createdocument}
	 */
	createDocument<TType extends TDocuments["type"]>(
		document: Of<PendingPrismicDocument<TDocuments>, TType>,
		title: string,
		params?: { masterLanguageDocument?: MigrationContentRelationship },
	): PrismicMigrationDocument<Of<TDocuments, TType>> {
		return this.#add(new PrismicMigrationDocument(document as Value, title, params))
	}
	/**
	 * Adds changes to a document that already exists.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#updatedocument}
	 */
	updateDocument<TType extends TDocuments["type"]>(
		document: Of<ExistingPrismicDocument<TDocuments>, TType>,
		title?: string,
	): PrismicMigrationDocument<Of<TDocuments, TType>> {
		return this.#add(new PrismicMigrationDocument(document as Value, title))
	}
	/**
	 * Adds a document copied from another Prismic repository.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createdocumentfromprismic}
	 */
	createDocumentFromPrismic<TType extends TDocuments["type"]>(
		document: Of<ExistingPrismicDocument<TDocuments>, TType>,
		title: string,
	): PrismicMigrationDocument<Of<TDocuments, TType>> {
		const { type, lang, uid, tags, data } = document
		const pending = { type, lang, uid, tags, data: this.#extract(data) } as Value
		return this.#add(
			new PrismicMigrationDocument(pending, title, { originalPrismicDocument: document }),
		)
	}
	/**
	 * Finds a document you added, such as to link to it.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getbyuid-1}
	 */
	getByUID<TType extends TDocuments["type"]>(
		type: TType,
		uid: string,
	): PrismicMigrationDocument<Of<TDocuments, TType>> | undefined {
		return this.#find(({ document }) => document.type === type && document.uid === uid)
	}
	/**
	 * Finds a one-of-a-kind document you added, such as to link to it.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#getsingle-1}
	 */
	getSingle<TType extends TDocuments["type"]>(
		type: TType,
	): PrismicMigrationDocument<Of<TDocuments, TType>> | undefined {
		return this.#find(({ document }) => document.type === type)
	}
	_getByOriginalID(id: string): PrismicMigrationDocument | undefined {
		return this.#find((doc) => doc.originalPrismicDocument?.id === id)
	}

	#add(doc: PrismicMigrationDocument<Value>) {
		this._documents.push(doc)
		return doc
	}
	#find(predicate: (doc: PrismicMigrationDocument<TDocuments>) => boolean): Value {
		return this._documents.find(predicate)
	}
	#extract(value: Value): Value {
		if (Array.isArray(value)) return value.map((item) => this.#extract(item))
		if (!value || typeof value !== "object") return value
		if (isRelationship(value)) {
			const id = value.isBroken ? "_____broken_____" : () => this._getByOriginalID(value.id)
			return {
				...pickText(value),
				link_type: "Document",
				id,
				...(value.isBroken && { isBroken: true }),
			}
		}
		if (isMedia(value)) {
			return { ...pickText(value), link_type: "Media", id: this.createAsset(value) }
		}
		if (isImage(value)) {
			const id = this.createAsset(value)
			if (value.type === "image") {
				return { type: "image", id, ...(value.linkTo && { linkTo: this.#extract(value.linkTo) }) }
			}
			const thumbnails = Object.entries<Value>(value)
				.filter(([, thumbnail]) => isImage(thumbnail))
				.map(([name, thumbnail]) => [name, this.createAsset(thumbnail)])
			return { id, ...Object.fromEntries(thumbnails) }
		}
		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => [key, this.#extract(item)]),
		)
	}
}

function toConfig(source: Value, filename = "", metadata: AssetMetadata) {
	if (typeof source !== "object" || !("url" in source)) {
		const { notes, credits, alt, tags } = metadata
		return { config: { id: source, file: source, filename, notes, credits, alt, tags } }
	}
	const { id, notes, alt } = source
	if ("dimensions" in source || "link_type" in source) {
		const file: string = source.url.split("?")[0]
		const config = {
			id,
			file,
			filename: source.name ?? file.split("/").pop()!.split("_").pop()!,
			notes: undefined,
			credits: source.copyright || undefined,
			alt: alt || undefined,
			tags: undefined,
		}
		return { config, field: "dimensions" in source ? source : undefined }
	}
	const tags = source.tags?.map((tag: { name: string }) => tag.name)
	const { url: file, credits } = source
	return { config: { id, file, filename: source.filename, notes, credits, alt, tags } }
}

function validate({ notes, credits, alt, tags }: AssetMetadata) {
	const errors = Object.entries({ notes, credits, alt })
		.filter(([, value]) => value && value.length > 500)
		.map(([name]) => `\`${name}\` must be at most 500 characters`)
	if (tags?.some((tag) => tag.length < 3 || tag.length > 20)) {
		errors.push("tags must be at least 3 characters long and 20 characters at most")
	}
	if (errors.length) {
		const response = { notes, credits, alt, tags }
		throw new PrismicError(
			`Errors validating asset metadata: ${errors.join(", ")}`,
			undefined,
			response,
		)
	}
}

export interface CreateMigration {
	/**
	 * Creates a list of content to import with `migrate`.
	 *
	 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#createmigration}
	 */
	<TDocuments extends PrismicDocument>(
		...args: ConstructorParameters<typeof Migration>
	): Migration<TDocuments>
}
export const createMigration: CreateMigration = <TDocuments extends PrismicDocument>() =>
	new Migration<TDocuments>()
