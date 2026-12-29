import type { BooleanField } from "./boolean.js"
import type { ColorField } from "./color.js"
import type { ContentRelationshipField } from "./contentRelationship.js"
import type { DateField } from "./date.js"
import type { EmbedField } from "./embed.js"
import type { GeoPointField } from "./geoPoint.js"
import type { GroupField } from "./group.js"
import type { ImageField } from "./image.js"
import type { IntegrationField } from "./integration.js"
import type { KeyTextField } from "./keyText.js"
import type { LinkField } from "./link.js"
import type { LinkToMediaField } from "./linkToMedia.js"
import type { NumberField } from "./number.js"
import type { RichTextField } from "./richText.js"
import type { SelectField } from "./select.js"
import type { TableField } from "./table.js"
import type { TimestampField } from "./timestamp.js"
import type { TitleField } from "./title.js"

/** Empty state for object-shaped fields. */
export type EmptyObjectField = Record<string, never>

/** Valid states for fields. Not all fields use this type (e.g. BooleanField). */
export type FieldState = "empty" | "filled"

/** Any regular field that can be nested in a group-like field. */
export type AnyRegularField =
	| TitleField
	| RichTextField
	| ImageField
	| ContentRelationshipField
	| LinkField
	| Repeatable<LinkField>
	| LinkToMediaField
	| EmbedField
	| DateField
	| TimestampField
	| ColorField
	| NumberField
	| KeyTextField
	| SelectField
	| BooleanField
	| GeoPointField
	| IntegrationField
	| TableField

/** Any field that can be used in a slice's primary section. */
export type AnySlicePrimaryField = GroupField | AnyRegularField

/** A list of repeatable fields. */
export type Repeatable<
	Field extends LinkField,
	State extends FieldState = FieldState,
> = State extends "empty" ? [] : [WithKey<Field>, ...WithKey<Field>[]]

/** Wrapper to add a key to a field when inside a repeatable. */
type WithKey<Field extends LinkField> = Field & { key: string }

/**
 * Useful to flatten the type output to improve type hints shown in editors. And also to transform
 * an interface into a type to aide with assignability.
 *
 * Taken from the `type-fest` package.
 *
 * @typeParam T - The type to simplify.
 * @see https://github.com/sindresorhus/type-fest/blob/cbd7ec510bd136ac045bbc74e391ee686b8a9a2f/source/simplify.d.ts
 */
export type Simplify<T> = { [P in keyof T]: T[P] }
