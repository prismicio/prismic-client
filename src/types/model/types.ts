import type { CustomTypeModelBooleanField } from "./boolean.js"
import type { CustomTypeModelColorField } from "./color.js"
import type { CustomTypeModelContentRelationshipField } from "./contentRelationship.js"
import type { CustomTypeModelDateField } from "./date.js"
import type { CustomTypeModelEmbedField } from "./embed.js"
import type { CustomTypeModelGeoPointField } from "./geoPoint.js"
import type { CustomTypeModelGroupField, CustomTypeModelNestedGroupField } from "./group.js"
import type { CustomTypeModelImageField } from "./image.js"
import type { CustomTypeModelIntegrationField } from "./integration.js"
import type { CustomTypeModelKeyTextField } from "./keyText.js"
import type { CustomTypeModelLinkField } from "./link.js"
import type { CustomTypeModelLinkToMediaField } from "./linkToMedia.js"
import type { CustomTypeModelNumberField } from "./number.js"
import type { CustomTypeModelRangeField } from "./range.js"
import type { CustomTypeModelRichTextField } from "./richText.js"
import type { CustomTypeModelSelectField } from "./select.js"
import type { CustomTypeModelSeparatorField } from "./separator.js"
import type { CustomTypeModelSliceZoneField } from "./sliceZone.js"
import type { CustomTypeModelTableField } from "./table.js"
import type { CustomTypeModelTimestampField } from "./timestamp.js"
import type { CustomTypeModelTitleField } from "./title.js"
import type { CustomTypeModelUIDField } from "./uid.js"

/** Type identifier for a custom type field. */
export const CustomTypeModelFieldType = {
	Boolean: "Boolean",
	Color: "Color",
	Date: "Date",
	Embed: "Embed",
	GeoPoint: "GeoPoint",
	Group: "Group",
	Image: "Image",
	Integration: "IntegrationFields",
	Link: "Link",
	Number: "Number",
	Select: "Select",
	Slices: "Slices",
	StructuredText: "StructuredText",
	Table: "Table",
	Text: "Text",
	Timestamp: "Timestamp",
	UID: "UID",
	/** @deprecated - Renamed to `Integration`. */
	IntegrationFields: "IntegrationFields",
	/** @deprecated - Legacy field type. Use `Number` instead. */
	Range: "Range",
	/** @deprecated - Legacy field type. Do not use. */
	Separator: "Separator",
	/** @deprecated - Legacy field type. Use `Slices` instead. */
	LegacySlices: "Choice",
} as const

/** A custom type field. */
export type CustomTypeModelField =
	| CustomTypeModelUIDField
	| CustomTypeModelGroupField
	| CustomTypeModelSliceZoneField
	| CustomTypeModelFieldForNestedGroup

/** Any custom type field that is valid for a slice's primary section. */
export type CustomTypeModelFieldForSlicePrimary =
	| CustomTypeModelGroupField
	| CustomTypeModelFieldForNestedGroup

/** Any custom type field that is valid for a group field. */
export type CustomTypeModelFieldForGroup =
	| CustomTypeModelNestedGroupField
	| CustomTypeModelFieldForNestedGroup

/** Any custom type field that is valid for a nested group field. */
export type CustomTypeModelFieldForNestedGroup =
	| CustomTypeModelBooleanField
	| CustomTypeModelColorField
	| CustomTypeModelDateField
	| CustomTypeModelEmbedField
	| CustomTypeModelGeoPointField
	| CustomTypeModelImageField
	| CustomTypeModelIntegrationField
	| CustomTypeModelContentRelationshipField
	| CustomTypeModelLinkField
	| CustomTypeModelLinkToMediaField
	| CustomTypeModelNumberField
	| CustomTypeModelRangeField
	| CustomTypeModelSelectField
	| CustomTypeModelRichTextField
	| CustomTypeModelTableField
	| CustomTypeModelTitleField
	| CustomTypeModelKeyTextField
	| CustomTypeModelTimestampField
	| CustomTypeModelSeparatorField
