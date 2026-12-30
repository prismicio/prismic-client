import { type ImgixURLParams, buildImgixURL } from "./imgix.js"
import * as isFilled from "./isFilled.js"
import type {
	DateField,
	FilledContentRelationshipField,
	FilledLinkToMediaField,
	FilledLinkToWebField,
	ImageFieldImage,
	LinkField,
	PrismicDocument,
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
	return field ? new Date(field.replace(/(T.{8})(\+|-)(\d{2})(\d{2})$/, "$1.000$2$3:$4")) : null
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
	const resolved = "id" in link ? linkResolver?.(link) : null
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
type Mapped<TSlice extends SliceLike<Any>, TMappers> = TSlice extends SliceLike
	? SliceTypeOf<TSlice> extends keyof TMappers
		? Unlazy<TMappers[SliceTypeOf<TSlice>]> extends (...args: Any[]) => infer TResult
			? (TSlice extends Slice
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
			if (mapper.length < 1) {
				const lazy =
					result && typeof result === "object" && "default" in result ? result.default : result
				if (typeof lazy === "function") result = await lazy(args)
			}
			return { __mapped: true, ...identity, ...result }
		}),
	)
}
/** @deprecated Renamed to `mapSliceZone`. */
export const unstable_mapSliceZone: typeof mapSliceZone = mapSliceZone
