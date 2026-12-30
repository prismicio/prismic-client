import { filter } from "./filter.js"
import type { HTMLRichTextFunctionSerializer, HTMLRichTextMapSerializer } from "./helpers/asHTML.js"
import { mapSliceZone } from "./helpers/mapSliceZone.js"
// Imports are used for deprecations.
import type { CustomTypeModelIntegrationField } from "./types/model/integration.js"
import type { IntegrationField } from "./types/value/integration.js"
import { RichTextNodeType } from "./types/value/richText.js"

//=============================================================================
// Client - Query content from Prismic.
//=============================================================================

// Primary Client API.
export { createClient } from "./createClient.js"
export { Client } from "./Client.js"

// Write Client API.
export { createWriteClient } from "./createWriteClient.js"
export { WriteClient } from "./WriteClient.js"

// Migration helper.
export { createMigration } from "./createMigration.js"
export { Migration } from "./Migration.js"

// API endpoint helpers.
export { getRepositoryEndpoint } from "./getRepositoryEndpoint.js"
export { getRepositoryName } from "./getRepositoryName.js"
export { getGraphQLEndpoint } from "./getGraphQLEndpoint.js"
export { isRepositoryName } from "./isRepositoryName.js"
export { isRepositoryEndpoint } from "./isRepositoryEndpoint.js"
export { buildQueryURL } from "./buildQueryURL.js"

// Toolbar helpers.
export { getToolbarSrc } from "./getToolbarSrc.js"

// Query filters API.
/** @deprecated Renamed to `filter` */
// TODO: Remove when we remove support for deprecated `predicate` export.
const predicate = filter
export { filter, predicate }

// A collection of well-known cookie names shared between Prismic libraries and systems.
import * as cookie from "./cookie.js"
export { cookie }

// General types used to query content from Prismic. These are made public to allow users to better type their projects.
export type { CreateClient } from "./createClient.js"
export type { ClientConfig, HttpRequestLike } from "./Client.js"
export type { CreateWriteClient } from "./createWriteClient.js"
export type { WriteClientConfig, MigrateReporterEvents } from "./WriteClient.js"
export type { BuildQueryURLArgs, Ordering, QueryParams, Route } from "./buildQueryURL.js"
export type { CreateMigration } from "./createMigration.js"
export type { AbortSignalLike, FetchLike, RequestInitLike, ResponseLike } from "./lib/request.js"

//=============================================================================
// Helpers - Manipulate content from Prismic.
//=============================================================================

// Primary Helpers API.
export { asDate } from "./helpers/asDate.js"
export { asLink } from "./helpers/asLink.js"
export { asLinkAttrs } from "./helpers/asLinkAttrs.js"
export { asText } from "./helpers/asText.js"
export { asHTML } from "./helpers/asHTML.js"
export { asImageSrc } from "./helpers/asImageSrc.js"
export { asImageWidthSrcSet } from "./helpers/asImageWidthSrcSet.js"
export { asImagePixelDensitySrcSet } from "./helpers/asImagePixelDensitySrcSet.js"
import * as isFilled from "./helpers/isFilled.js"
export { isFilled }

/** @deprecated Renamed to `mapSliceZone` */
const unstable_mapSliceZone = mapSliceZone
export { mapSliceZone, unstable_mapSliceZone }

// Conversion helper.
export { documentToLinkField } from "./helpers/documentToLinkField.js"

export type { LinkResolverFunction } from "./helpers/asLink.js"
export type { AsLinkAttrsConfig } from "./helpers/asLinkAttrs.js"
export type { SliceMapper } from "./helpers/mapSliceZone.js"

/** @deprecated Renamed to `HTMLRichTextMapSerializer` */
type HTMLMapSerializer = HTMLRichTextMapSerializer
/** @deprecated Renamed to `HTMLRichTextFunctionSerializer` */
type HTMLFunctionSerializer = HTMLRichTextFunctionSerializer
export type {
	HTMLRichTextMapSerializer,
	HTMLRichTextFunctionSerializer,
	HTMLMapSerializer,
	HTMLFunctionSerializer,
}
export type { HTMLRichTextSerializer } from "./helpers/asHTML.js"

//=============================================================================
// Errors - Custom errors for Prismic APIs.
//=============================================================================

// Client Errors
export {
	ForbiddenError,
	InvalidDataError,
	NotFoundError,
	ParsingError,
	PreviewTokenExpiredError,
	PrismicError,
	RefExpiredError,
	RefNotFoundError,
	RepositoryNotFoundError,
} from "./errors.js"

//=============================================================================
// Types - Types representing Prismic content, models, and API payloads.
//=============================================================================

// Values - Types representing Prismic content.
/** @deprecated Use {@link RichTextNodeType} instead. */
// TODO: Remove in v8.
const Element = RichTextNodeType
export { RichTextNodeType, Element }
export { LinkType } from "./types/value/link.js"
export { OEmbedType } from "./types/value/embed.js"

export type {
	PrismicDocument,
	PrismicDocumentWithUID,
	PrismicDocumentWithoutUID,
	PrismicDocumentHeader,
	AlternateLanguage,
} from "./types/value/document.js"

export type {
	// RichText & Title
	RichTextField,
	// RichText & Title (block nodes)
	RTTextNodeBase,
	RTHeading1Node,
	RTHeading2Node,
	RTHeading3Node,
	RTHeading4Node,
	RTHeading5Node,
	RTHeading6Node,
	RTParagraphNode,
	RTPreformattedNode,
	RTListItemNode,
	RTOListItemNode,
	// RichText & Title (span nodes)
	RTSpanNodeBase,
	RTStrongNode,
	RTEmNode,
	RTLabelNode,
	// RichText & Title (media nodes)
	RTImageNode,
	RTEmbedNode,
	// RichText & Title (link nodes)
	RTLinkNode,
	// RichText & Title (serialization related nodes)
	RTListNode,
	RTOListNode,
	RTSpanNode,
	// RichText & Title (helpers)
	RTNode,
	RTTextNode,
	RTBlockNode,
	RTInlineNode,
	RTAnyNode,
	RichTextNodeTypes,
} from "./types/value/richText.js"
export type { TitleField } from "./types/value/title.js"

export type {
	ImageField,
	ImageFieldImage,
	FilledImageFieldImage,
	EmptyImageFieldImage,
} from "./types/value/image.js"

export type { EmptyLinkField, LinkField, FilledLinkToWebField } from "./types/value/link.js"
export type {
	ContentRelationshipField,
	FilledContentRelationshipField,
} from "./types/value/contentRelationship.js"
export type { LinkToMediaField, FilledLinkToMediaField } from "./types/value/linkToMedia.js"

export type {
	OEmbedExtra,
	PhotoOEmbed,
	VideoOEmbed,
	LinkOEmbed,
	RichOEmbed,
	AnyOEmbed,
	EmbedField,
} from "./types/value/embed.js"

export type {
	TableField,
	TableFieldHead,
	TableFieldHeadRow,
	TableFieldBody,
	TableFieldBodyRow,
	TableFieldHeaderCell,
	TableFieldDataCell,
} from "./types/value/table.js"

export type { BooleanField } from "./types/value/boolean.js"
export type { ColorField } from "./types/value/color.js"
export type { DateField } from "./types/value/date.js"
export type { KeyTextField } from "./types/value/keyText.js"
export type { NumberField } from "./types/value/number.js"
export type { SelectField } from "./types/value/select.js"
export type { TimestampField } from "./types/value/timestamp.js"
export type { GeoPointField } from "./types/value/geoPoint.js"

/** @deprecated Renamed to `IntegrationField` */
// TODO: Remove when we remove support for deprecated `IntegrationFields` export.
type IntegrationFields = IntegrationField
export type { IntegrationField, IntegrationFields }
export type { IntegrationFieldData } from "./types/value/integration.js"

export type { GroupField, NestedGroupField } from "./types/value/group.js"

export type { SliceZone } from "./types/value/sliceZone.js"
export type { Slice } from "./types/value/slice.js"
export type { SharedSlice } from "./types/value/sharedSlice.js"
export type { SharedSliceVariation } from "./types/value/sharedSliceVariation.js"

export type {
	FieldState,
	AnyRegularField,
	AnySlicePrimaryField,
	Repeatable,
} from "./types/value/types.js"

// Models - Types representing Prismic content models.
export { CustomTypeModelFieldType } from "./types/model/types.js"
export { CustomTypeModelLinkSelectType } from "./types/model/link.js"
export { CustomTypeModelSliceType } from "./types/model/sliceZone.js"
export { CustomTypeModelSliceDisplay } from "./types/model/slice.js"

export type {
	CustomTypeModel,
	CustomTypeModelDefinition,
	CustomTypeModelTab,
} from "./types/model/customType.js"

export type {
	CustomTypeModelRichTextField,
	CustomTypeModelRichTextMultiField,
	CustomTypeModelRichTextSingleField,
} from "./types/model/richText.js"
export type { CustomTypeModelTitleField } from "./types/model/title.js"

export type {
	CustomTypeModelImageField,
	CustomTypeModelImageConstraint,
	CustomTypeModelImageThumbnail,
} from "./types/model/image.js"

export type {
	CustomTypeModelFetchCustomTypeLevel1,
	CustomTypeModelFetchContentRelationshipLevel1,
	CustomTypeModelFetchGroupLevel1,
	CustomTypeModelFetchCustomTypeLevel2,
	CustomTypeModelFetchGroupLevel2,
	CustomTypeModelContentRelationshipField,
} from "./types/model/contentRelationship.js"
export type { CustomTypeModelLinkField } from "./types/model/link.js"
export type { CustomTypeModelLinkToMediaField } from "./types/model/linkToMedia.js"

export type { CustomTypeModelEmbedField } from "./types/model/embed.js"

export type { CustomTypeModelBooleanField } from "./types/model/boolean.js"
export type { CustomTypeModelColorField } from "./types/model/color.js"
export type { CustomTypeModelDateField } from "./types/model/date.js"
export type { CustomTypeModelKeyTextField } from "./types/model/keyText.js"
export type { CustomTypeModelNumberField } from "./types/model/number.js"
export type { CustomTypeModelSelectField } from "./types/model/select.js"
export type { CustomTypeModelTimestampField } from "./types/model/timestamp.js"
export type { CustomTypeModelGeoPointField } from "./types/model/geoPoint.js"
export type { CustomTypeModelTableField } from "./types/model/table.js"

/** @deprecated Renamed to `CustomTypeModelIntegrationField`. */
// TODO: Remove when we remove support for deprecated `CustomTypeModelIntegrationField` export.
type CustomTypeModelIntegrationFieldsField = CustomTypeModelIntegrationField
export { CustomTypeModelIntegrationField, CustomTypeModelIntegrationFieldsField }
export type {
	CustomTypeModelGroupField,
	CustomTypeModelNestedGroupField,
} from "./types/model/group.js"
export type {
	CustomTypeModelSliceZoneField,
	CustomTypeModelSliceLabel,
	CustomTypeModelSharedSlice,
} from "./types/model/sliceZone.js"
export type { CustomTypeModelSlice, CustomTypeModelLegacySlice } from "./types/model/slice.js"
export type { SharedSliceModel } from "./types/model/sharedSlice.js"
export type { SharedSliceModelVariation } from "./types/model/sharedSliceVariation.js"

export type { CustomTypeModelUIDField } from "./types/model/uid.js"

export type { CustomTypeModelRangeField } from "./types/model/range.js"
export type { CustomTypeModelSeparatorField } from "./types/model/separator.js"

export type {
	CustomTypeModelField,
	CustomTypeModelFieldForGroup,
	CustomTypeModelFieldForNestedGroup,
	CustomTypeModelFieldForSlicePrimary,
} from "./types/model/types.js"

// Migrations - Types representing Prismic Migration API content values.
export { PrismicMigrationDocument } from "./types/migration/Document.js"
export type {
	PendingPrismicDocument,
	ExistingPrismicDocument,
	InjectMigrationSpecificTypes,
} from "./types/migration/Document.js"

export { PrismicMigrationAsset } from "./types/migration/Asset.js"
export type {
	MigrationImage,
	MigrationLinkToMedia,
	MigrationRTImageNode,
} from "./types/migration/Asset.js"
export type { MigrationContentRelationship } from "./types/migration/ContentRelationship.js"

// API - Types representing Prismic Content API responses.
export type { Query } from "./types/api/query.js"

export type { PublishMigrationReleaseResult } from "./types/api/migration/release.js"

export type { Ref } from "./types/api/ref.js"

export type { Release } from "./types/api/release.js"

export type { Repository, Language, Form, FormField } from "./types/api/repository.js"

export type { Tags } from "./types/api/tags.js"

// Integration - Types representing Prismic's integration API.
export type { IntegrationAPIItem, IntegrationAPIResults } from "./types/api/integration.js"

// Webhook - Types representing Prismic webhooks.
export { WebhookType } from "./types/webhook/types.js"

export type { WebhookBody } from "./types/webhook/types.js"

export type { WebhookBodyAPIUpdate } from "./types/webhook/apiUpdate.js"

export type { WebhookBodyTestTrigger } from "./types/webhook/testTrigger.js"
