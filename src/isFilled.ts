import type * as t from "./types.js"

type Empty = null | "" | [] | Record<string, never> | { url?: null } | { link_type: "Any" }
type Is<Field> = (field: Field | null | undefined) => field is Exclude<Field, Empty>
type Data = Record<string, t.AnyRegularField | t.GroupField | t.SliceZone> | unknown

const present = (field: unknown) => field != null
const nonEmpty = (field: { length: number } | null | undefined) => !!field?.length

/**
 * Checks if a rich text field has content.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const richText = ((field) =>
	field?.length === 1 && "text" in field[0]
		? !!field[0].text
		: nonEmpty(field)) as Is<t.RichTextField>
/**
 * Checks if a title field has text.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const title = richText as unknown as Is<t.TitleField>
/**
 * Checks if an image thumbnail has an image.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const imageThumbnail = ((field) => !!field?.url) as Is<t.ImageFieldImage>
/**
 * Checks if an image field has an image.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const image = imageThumbnail as <ThumbnailNames extends string | null = never>(
	field: t.ImageField<ThumbnailNames> | null | undefined,
) => field is t.ImageField<ThumbnailNames, "filled">
/**
 * Checks if a link field has a link.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const link = <TypeEnum = string, LangEnum = string, DataInterface extends Data = unknown>(
	field: t.LinkField<TypeEnum, LangEnum, DataInterface> | null | undefined,
): field is t.LinkField<TypeEnum, LangEnum, DataInterface, "filled"> =>
	field != null && ("id" in field || "url" in field)
/**
 * Checks if a link to media field has a file.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const linkToMedia = link as Is<t.LinkToMediaField>
/**
 * Checks if a content relationship field has a document.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const contentRelationship = link as <Field extends t.ContentRelationshipField>(
	field: Field | null | undefined,
) => field is Exclude<Field, { link_type: "Any" }>
/**
 * Checks if a date field has a date.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const date = present as Is<t.DateField>
/**
 * Checks if a timestamp field has a time.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const timestamp = present as Is<t.TimestampField>
/**
 * Checks if a color field has a color.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const color = present as Is<t.ColorField>
/**
 * Checks if a number field has a number, including 0.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const number = present as Is<t.NumberField>
/**
 * Checks if a text field has text.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const keyText = ((field) => !!field) as Is<t.KeyTextField>
/**
 * Checks if a select field has an option selected.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const select = present as <Enum extends string>(
	field: t.SelectField<Enum> | null | undefined,
) => field is t.SelectField<Enum, "filled">
/**
 * Checks if an embed field has an embed.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const embed = <Field extends t.EmbedField<t.AnyOEmbed>>(
	field: Field | null | undefined,
): field is Extract<Field, t.EmbedField<t.AnyOEmbed, "filled">> => !!field?.embed_url
/**
 * Checks if a geopoint field has coordinates.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const geoPoint = ((field) => field != null && "longitude" in field) as Is<t.GeoPointField>
/**
 * Checks if a table field has a table.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const table = present as Is<t.TableField>
/**
 * Checks if an integration field has an item.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const integration = present as <Data extends t.IntegrationFieldData>(
	field: t.IntegrationField<Data> | null | undefined,
) => field is t.IntegrationField<Data, "filled">
/** @deprecated Renamed to `integration`. */
export const integrationField = integration
/** @deprecated Renamed to `integration`. */
export const integrationFields = integration
/**
 * Checks if a repeatable field has any items.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const repeatable = nonEmpty as <T extends t.LinkField>(
	/** Checks if a repeatable field has any items. */
	repeatable: t.Repeatable<T> | null | undefined,
) => repeatable is t.Repeatable<T, "filled">
/**
 * Checks if a group has any items.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const group = nonEmpty as <
	Fields extends Record<string, t.AnyRegularField | t.NestedGroupField>,
>(
	/** Checks if a group has any items. */
	group: t.GroupField<Fields> | null | undefined,
) => group is t.GroupField<Fields, "filled">
/**
 * Checks if a slice zone has any slices.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#isfilled}
 */
export const sliceZone = nonEmpty as <Slices extends t.Slice | t.SharedSlice>(
	slices: t.SliceZone<Slices> | null | undefined,
) => slices is t.SliceZone<Slices, "filled">
