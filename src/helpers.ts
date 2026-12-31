import { getNodeName } from "./internal.js"
import * as isFilled from "./isFilled.js"
import { type RichTextMapSerializer, serialize, asText as richTextToText } from "./richtext.js"
import type {
	AnyOEmbed,
	DateField,
	FilledContentRelationshipField,
	FilledLinkToMediaField,
	FilledLinkToWebField,
	ImageFieldImage,
	LinkField,
	OEmbedExtra,
	PrismicDocument,
	RTAnyNode,
	RTLinkNode,
	RichTextField,
	RichTextNodeTypes,
	Slice,
	TimestampField,
} from "./types.js"

/**
 * Converts a date field to a `Date` so you can format it.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#asdate}
 */
export function asDate<Field extends DateField | TimestampField | null | undefined>(
	dateOrTimestampField: Field,
): Field extends DateField<"filled"> ? Date : null
export function asDate(field?: string | null): Date | null {
	if (!field) return null
	return new Date(field.replace?.(/(T.{8})(\+|-)(\d{2})(\d{2})$/, "$1.000$2$3:$4") ?? field)
}

type Linkable = LinkField | PrismicDocument | null | undefined
type FilledLinkable =
	| FilledLinkToWebField
	| FilledLinkToMediaField
	| FilledContentRelationshipField
	| PrismicDocument
export type LinkResolverFunction<ReturnType = string | null | undefined> = (
	linkToDocumentField: FilledContentRelationshipField,
) => ReturnType
type AsLinkReturnType<LinkResolverReturnType, Field> = Field extends FilledLinkable
	? LinkResolverReturnType | string | null
	: null
type Href<LinkResolverReturnType, Field> =
	| NonNullable<AsLinkReturnType<LinkResolverReturnType, Field>>
	| undefined

/** Turns a document into a link field that points to it. */
export function documentToLinkField<
	TDocument extends Omit<PrismicDocument, "slugs"> & { slugs?: string[] },
>(
	prismicDocument: TDocument,
): FilledContentRelationshipField<TDocument["type"], TDocument["lang"], TDocument["data"]> {
	const { id, uid, type, tags, lang, url, slugs, data } = prismicDocument
	return {
		link_type: "Document",
		id,
		uid: uid || undefined,
		type,
		tags,
		lang,
		url: url ?? undefined,
		slug: slugs?.[0],
		...(data && Object.keys(data).length > 0 ? { data } : {}),
	}
}

/**
 * Converts a link field or document to a URL.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#aslink}
 */
export function asLink<
	LinkResolverReturnType = string | null | undefined,
	Field extends Linkable = Linkable,
>(
	linkFieldOrDocument: Field,
	config?: { linkResolver?: LinkResolverFunction<LinkResolverReturnType> | null },
): AsLinkReturnType<LinkResolverReturnType, Field>
/**
 * Converts a link field or document to a URL.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#aslink}
 */
export function asLink<
	LinkResolverReturnType = string | null | undefined,
	Field extends Linkable = Linkable,
>(
	linkFieldOrDocument: Field,
	...config: [linkResolver?: LinkResolverFunction<LinkResolverReturnType> | null]
): AsLinkReturnType<LinkResolverReturnType, Field>
export function asLink(
	field: Linkable,
	config?: { linkResolver?: LinkResolverFunction<unknown> | null } | LinkResolverFunction | null,
): unknown {
	if (!field) return null
	const link = "link_type" in field ? field : documentToLinkField(field)
	const url = "url" in link ? link.url : null
	if (link.link_type === "Web" || link.link_type === "Media") return url
	if (link.link_type !== "Document") return null
	const linkResolver = typeof config === "function" ? config : config?.linkResolver
	const resolved = "id" in link && linkResolver ? linkResolver(link) : null
	return resolved ?? (url || null)
}

export type AsLinkAttrsConfig<
	LinkResolverReturnType = string | null | undefined,
	Field extends Linkable = Linkable,
> = {
	linkResolver?: LinkResolverFunction<LinkResolverReturnType>
	rel?: (args: {
		href: Href<LinkResolverReturnType, Field>
		isExternal: boolean
		target?: string
	}) => string | undefined | void
}
/**
 * Converts a link field or document to props for an `<a>`.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#aslinkattrs}
 */
export function asLinkAttrs<
	LinkResolverReturnType = string | null | undefined,
	Field extends Linkable = Linkable,
>(
	linkFieldOrDocument: Field,
	config: AsLinkAttrsConfig<LinkResolverReturnType> = {},
): { href?: Href<LinkResolverReturnType, Linkable>; target?: string; rel?: string } {
	const field: Linkable = linkFieldOrDocument
	if (!field || ("link_type" in field && !isFilled.link(field))) return {}
	const target = "target" in field ? field.target : undefined
	const href = asLink<LinkResolverReturnType>(field, config.linkResolver) ?? undefined
	const isExternal = typeof href === "string" && !/^(\/(?!\/)|#)/.test(href)
	const rel = config.rel ? config.rel({ href, isExternal, target }) : isExternal && "noreferrer"
	return { href, target, rel: rel || rel === "" ? rel : undefined }
}

type SizeParam = "w" | "width" | "h" | "height" | "maxW" | "maxH" | "minW" | "minH" | "dpr" | "pad"
type FocalPointParam = "fpX" | "fpY" | "fpZ"
type AdjustmentParam =
	| "blur"
	| "bri"
	| "con"
	| "exp"
	| "gam"
	| "hue"
	| "sat"
	| "sharp"
	| "vib"
	| "sepia"
	| "rot"
	| "q"
type KnownParams = { [Param in SizeParam | FocalPointParam | AdjustmentParam]?: number } & {
	ar?: `${number}:${number}`
	fit?: "clamp" | "clip" | "crop" | "facearea" | "fill" | "fillmax" | "max" | "min" | "scale"
	crop?: ("top" | "bottom" | "left" | "right" | "faces" | "entropy" | "edges" | "focalpoint")[]
	rect?: [
		x: number | "left" | "center" | "right",
		y: number | "top" | "middle" | "bottom",
		width: number,
		height: number,
	]
	fill?: "solid" | "blur" | "gen" | "generative" | "gradient"
	fillColor?: string
	bg?: string
	fm?:
		| "gif"
		| "jpg"
		| "jp2"
		| "json"
		| "jxr"
		| "pjpg"
		| "mp4"
		| "png"
		| "png8"
		| "png32"
		| "webp"
		| "webm"
		| "blurhash"
		| "avif"
	auto?: ("enhance" | "format" | "redeye" | "compress" | "true")[]
	lossless?: boolean
	orient?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 90 | 180 | 270
	monochrome?: string
}
type ImgixURLParams = KnownParams & {
	[Param in string & {}]?: string | number | boolean | (string | number)[]
}

function buildImgixURL(url: string, params: ImgixURLParams): string {
	const result = new URL(url)
	const { searchParams } = result
	for (const [name, value] of Object.entries(params ?? {})) {
		const param = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
		if (value === undefined) searchParams.delete(param)
		else searchParams.set(param, String(value))
	}
	const signature = searchParams.get("s")
	if (signature) {
		searchParams.delete("s")
		searchParams.append("s", signature)
	}
	return result.toString()
}

type SrcSet<Field> =
	Field extends ImageFieldImage<"filled"> ? { src: string; srcset: string } : null
type Image = ImageFieldImage | null | undefined
type DensityConfig = Omit<ImgixURLParams, "dpr"> & { pixelDensities?: number[] }
const DEFAULT_WIDTHS = [640, 828, 1200, 2048, 3840]

/**
 * Converts an image field to a URL, with optional resizing and effects.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#asimagesrc}
 */
export function asImageSrc<Field extends Image>(
	field: Field,
	config?: ImgixURLParams,
): Field extends ImageFieldImage<"filled"> ? string : null
export function asImageSrc(field: Image, config: ImgixURLParams = {}): string | null {
	return isFilled.imageThumbnail(field) ? buildImgixURL(field.url, config) : null
}

/**
 * Converts an image field to a `srcset` for fixed-size images.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#asimagepixeldensitysrcset}
 */
export function asImagePixelDensitySrcSet<Field extends Image>(
	field: Field,
	config?: DensityConfig,
): SrcSet<Field>
export function asImagePixelDensitySrcSet(
	field: Image,
	{ pixelDensities = [1, 2, 3], ...params }: DensityConfig = {},
): SrcSet<ImageFieldImage> {
	if (!isFilled.imageThumbnail(field)) return null
	const candidates = pixelDensities.map(
		(dpr) => `${buildImgixURL(field.url, { ...params, dpr })} ${dpr}x`,
	)
	return { src: buildImgixURL(field.url, params), srcset: candidates.join(", ") }
}

type WidthConfig = Omit<ImgixURLParams, "width" | "w" | "height" | "h"> & {
	widths?: "thumbnails" | number[]
}
/**
 * Converts an image field to a `srcset` for responsive images.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#asimagewidthsrcset}
 */
export function asImageWidthSrcSet<Field extends Image>(
	field: Field,
	config?: WidthConfig,
): SrcSet<Field>
export function asImageWidthSrcSet(
	field: Image,
	{ widths = DEFAULT_WIDTHS, ...params }: WidthConfig = {},
): SrcSet<ImageFieldImage> {
	if (!isFilled.imageThumbnail(field)) return null
	const { id: _id, url, dimensions, alt: _alt, copyright: _copyright, edit: _edit, ...rest } = field
	const thumbnails: ImageFieldImage<"filled">[] = Object.values(rest)
	const sources =
		widths === "thumbnails" && thumbnails.length > 0
			? [{ url, dimensions }, ...thumbnails].map(({ url, dimensions }) => ({
					url,
					width: dimensions.width,
				}))
			: (widths === "thumbnails" ? DEFAULT_WIDTHS : widths).map((width) => ({ url, width }))
	const size = { w: undefined, h: undefined, height: undefined }
	const candidates = sources.map(
		({ url, width }) => `${buildImgixURL(url, { ...params, ...size, width })} ${width}w`,
	)
	return { src: buildImgixURL(url, params), srcset: candidates.join(", ") }
}

// oxlint-disable-next-line no-explicit-any
type Any = any
type LazyModule<T> = () => Promise<T | { default: T }>
type RestSlice<Type extends string = string> = Pick<Slice<Type>, "id" | "slice_type">
type GraphQLSlice<Type extends string = string> = { type: Type }
type SliceLike<Type extends string = string> = RestSlice<Type> | GraphQLSlice<Type>
type SliceTypeOf<TSlice> = TSlice extends RestSlice
	? TSlice["slice_type"]
	: TSlice extends GraphQLSlice
		? TSlice["type"]
		: never
export type SliceMapper<
	TSlice extends SliceLike = SliceLike,
	TMappedSlice extends Record<string, unknown> | undefined | void =
		| Record<string, unknown>
		| undefined
		| void,
	TContext = unknown,
> = (args: {
	slice: TSlice
	index: number
	slices: readonly (TSlice extends GraphQLSlice ? GraphQLSlice : RestSlice)[]
	context: TContext
}) => TMappedSlice | Promise<TMappedSlice>
type SliceMappers<TSlice extends SliceLike, TContext> = {
	[P in SliceTypeOf<TSlice>]?:
		| SliceMapper<Extract<TSlice, SliceLike<P>>, Any, TContext>
		| LazyModule<SliceMapper<Extract<TSlice, SliceLike<P>>, Any, TContext>>
}
type Unlazy<TMapper> =
	TMapper extends LazyModule<SliceMapper>
		? Awaited<ReturnType<TMapper>> extends { default: infer TDefault }
			? TDefault
			: Awaited<ReturnType<TMapper>>
		: TMapper
type Mapped<TSlice extends SliceLike<Any>, TMappers> = TSlice extends Slice | GraphQLSlice
	? SliceTypeOf<TSlice> extends keyof TMappers
		? Unlazy<TMappers[SliceTypeOf<TSlice>]> extends (...args: Any[]) => infer TResult
			? (TSlice extends RestSlice
					? RestSlice<SliceTypeOf<TSlice>>
					: GraphQLSlice<SliceTypeOf<TSlice>>) & {
					__mapped: true
				} & Awaited<TResult>
			: TSlice
		: TSlice
	: never

/**
 * Prepares slices for your components, such as by fetching extra data.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#mapslicezone}
 */
export function mapSliceZone<
	TSliceLike extends SliceLike,
	TSliceMappers extends SliceMappers<TSliceLike, TContext>,
	TContext = unknown,
>(
	sliceZone: readonly TSliceLike[],
	mappers: TSliceMappers,
	context?: TContext,
): Promise<Mapped<TSliceLike, TSliceMappers>[]>
export function mapSliceZone(
	sliceZone: readonly SliceLike[],
	mappers: Record<string, Any>,
	context?: unknown,
): Promise<unknown[]> {
	return Promise.all(
		sliceZone.map(async (slice, index, slices) => {
			const identity =
				"slice_type" in slice
					? { id: slice.id, slice_type: slice.slice_type }
					: { type: slice.type }
			const mapper = mappers["slice_type" in slice ? slice.slice_type : slice.type]
			if (!mapper) return slice
			const args = { slice, slices, index, context }
			let result = await mapper(args)
			const isModule = "default" in Object(result)
			if (mapper.length < 1 && (isModule || typeof result === "function")) {
				result = await (isModule ? result.default : result)(args)
			}
			return { __mapped: true, ...identity, ...result }
		}),
	)
}
/** @deprecated Renamed to `mapSliceZone`. */
export const unstable_mapSliceZone: typeof mapSliceZone = mapSliceZone

type Attributes = Record<string, string | boolean | null | undefined>
type Shorthand = { class?: string } & Attributes
type WithStringChildren<Payload> = Omit<Payload, "children"> & { children: string }

export type HTMLRichTextFunctionSerializer = (
	type: RichTextNodeTypes,
	node: RTAnyNode,
	text: string | undefined,
	children: string,
	key: string,
) => string | null | undefined
export type HTMLRichTextMapSerializer = {
	[P in keyof RichTextMapSerializer<string>]:
		| ((
				payload: WithStringChildren<Parameters<NonNullable<RichTextMapSerializer<string>[P]>>[0]>,
		  ) => string | null | undefined)
		| Shorthand
}
export type HTMLRichTextSerializer = HTMLRichTextMapSerializer | HTMLRichTextFunctionSerializer
/** @deprecated Renamed to `HTMLRichTextMapSerializer`. */
export type HTMLMapSerializer = HTMLRichTextMapSerializer
/** @deprecated Renamed to `HTMLRichTextFunctionSerializer`. */
export type HTMLFunctionSerializer = HTMLRichTextFunctionSerializer

const TAGS: Partial<Record<RichTextNodeTypes, string>> = {
	heading1: "h1",
	heading2: "h2",
	heading3: "h3",
	heading4: "h4",
	heading5: "h5",
	heading6: "h6",
	paragraph: "p",
	strong: "strong",
	em: "em",
	label: "span",
	"list-item": "li",
	"o-list-item": "li",
	"group-list-item": "ul",
	"group-o-list-item": "ol",
}
const ESCAPES: Record<string, string> = {
	'"': "&quot;",
	"&": "&amp;",
	"'": "&#39;",
	"<": "&lt;",
	">": "&gt;",
}
const escapeHTML = (text: string) => String(text).replace(/["&'<>]/g, (match) => ESCAPES[match])

function element(tag: string, node: object, attributes: Attributes, html?: string): string {
	const { direction, data } = node as { direction?: string; data?: { label?: string } }
	const classes = [attributes.class, data?.label].filter(Boolean).join(" ")
	const all: Attributes = {
		...attributes,
		...(direction === "rtl" && { dir: "rtl" }),
		...(data?.label && { class: classes }),
	}
	const pairs = Object.entries(all)
		.filter(([, value]) => value)
		.map(([key, value]) => (value === true ? ` ${key}` : ` ${key}="${escapeHTML(String(value))}"`))
	const open = tag + pairs.join("")
	return html === undefined ? `<${open} />` : `<${open}>${html}</${tag}>`
}

function render(
	node: RTAnyNode,
	html: string,
	linkResolver?: LinkResolverFunction | null,
	extra: Attributes = {},
): string | undefined {
	const link = (data: RTLinkNode["data"], html: string, extra?: Attributes) => {
		const href = data.link_type !== ("Any" as string) && { href: asLink(data, { linkResolver }) }
		const web = data.link_type === "Web" && { target: data.target, rel: "noopener noreferrer" }
		return element("a", { data }, { ...extra, ...href, ...web }, html)
	}
	switch (node.type) {
		case "span":
			return escapeHTML(node.text || "").replace(/\n/g, "<br />")
		case "preformatted":
			return element("pre", node, extra, escapeHTML(node.text))
		case "hyperlink":
			return link(node.data, html, extra)
		case "embed": {
			const { embed_url, type, provider_name, html } = node.oembed as AnyOEmbed & OEmbedExtra
			const data = {
				"data-oembed": embed_url as string,
				"data-oembed-type": type,
				"data-oembed-provider": provider_name,
			}
			return element("div", node, { ...extra, ...data }, String(html ?? ""))
		}
		case "image": {
			const { url: src, alt, copyright, linkTo } = node
			const image = element("img", node, { ...extra, src, alt, copyright })
			return `<p class="block-img">${linkTo ? link(linkTo, image) : image}</p>`
		}
	}
	const tag = TAGS[node.type]
	return tag && element(tag, node, extra, html)
}

type AsText<Field> = Field extends RichTextField ? string : null

/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	config?: { separator?: string },
): AsText<Field>
/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	...config: [separator?: string]
): AsText<Field>
export function asText(
	field?: RichTextField | null,
	config?: { separator?: string } | string,
): string | null {
	const separator = typeof config === "string" ? config : config?.separator
	return field ? richTextToText(field, separator) : null
}

type AsHTML<Field> = Field extends RichTextField ? string : null
type AsHTMLConfig = {
	linkResolver?: LinkResolverFunction | null
	serializer?: HTMLRichTextSerializer | null
}

/**
 * Converts rich text to HTML.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#ashtml}
 */
export function asHTML<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	config?: AsHTMLConfig,
): AsHTML<Field>
/**
 * Converts rich text to HTML.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#ashtml}
 */
export function asHTML<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	...config: [
		linkResolver?: LinkResolverFunction | null,
		serializer?: HTMLRichTextSerializer | null,
	]
): AsHTML<Field>
export function asHTML(
	field: RichTextField | null | undefined,
	config?: AsHTMLConfig | LinkResolverFunction | null,
	tupleSerializer?: HTMLRichTextSerializer | null,
): string | null {
	if (!field) return null
	const { linkResolver, serializer } =
		typeof config === "function" || config == null
			? { linkResolver: config, serializer: tupleSerializer }
			: config
	return serialize<string>(field, (type, node, text, children, key) => {
		const html = children.join("")
		if (typeof serializer === "function") {
			return serializer(type, node, text, html, key) ?? render(node, html, linkResolver)
		}
		const own = serializer?.[getNodeName(type) as "span"]
		if (typeof own !== "function") return render(node, html, linkResolver, own || undefined)
		const payload = { type, node, text, children: html, key } as Parameters<typeof own>[0]
		return own(payload) || render(node, html, linkResolver)
	}).join("")
}
