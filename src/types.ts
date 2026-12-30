export const LinkType = { Any: "Any", Document: "Document", Media: "Media", Web: "Web" } as const

export const OEmbedType = { Photo: "photo", Video: "video", Link: "link", Rich: "rich" } as const

export const RichTextNodeType = {
	heading1: "heading1",
	heading2: "heading2",
	heading3: "heading3",
	heading4: "heading4",
	heading5: "heading5",
	heading6: "heading6",
	paragraph: "paragraph",
	preformatted: "preformatted",
	strong: "strong",
	em: "em",
	listItem: "list-item",
	oListItem: "o-list-item",
	list: "group-list-item",
	oList: "group-o-list-item",
	image: "image",
	embed: "embed",
	hyperlink: "hyperlink",
	label: "label",
	span: "span",
} as const
/** @deprecated Use {@link RichTextNodeType} instead. */
export const Element: typeof RichTextNodeType = RichTextNodeType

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
	/** @deprecated Renamed to `Integration`. */
	IntegrationFields: "IntegrationFields",
	/** @deprecated Legacy field type. Use `Number` instead. */
	Range: "Range",
	/** @deprecated Legacy field type. Do not use. */
	Separator: "Separator",
	/** @deprecated Legacy field type. Use `Slices` instead. */
	LegacySlices: "Choice",
} as const
export const CustomTypeModelLinkSelectType = {
	Document: "document",
	Media: "media",
	Web: "web",
} as const
export const CustomTypeModelSliceType = { Slice: "Slice", SharedSlice: "SharedSlice" } as const
export const CustomTypeModelSliceDisplay = { List: "list", Grid: "grid" } as const
export const WebhookType = { APIUpdate: "api-update", TestTrigger: "test-trigger" } as const

type Simplify<T> = { [P in keyof T]: T[P] }
type Field<State, Filled, Empty = null> = State extends "empty" ? Empty : Filled
type EmptyObject = Record<string, never>
type Data = Record<string, AnyRegularField | GroupField | SliceZone>
type Regular = Record<string, AnyRegularField>
type Size = { width: number; height: number }

export type FieldState = "empty" | "filled"

export type BooleanField = boolean
export type ColorField<State extends FieldState = FieldState> = Field<State, `#${string}`>
export type DateField<State extends FieldState = FieldState> = Field<State, string>
export type TimestampField<State extends FieldState = FieldState> = Field<State, string>
export type NumberField<State extends FieldState = FieldState> = Field<State, number>
export type KeyTextField<State extends FieldState = FieldState> = Field<State, string, null | "">
export type SelectField<
	Enum extends string = string,
	State extends FieldState = FieldState,
> = Field<State, Enum>
export type GeoPointField<State extends FieldState = FieldState> = Field<
	State,
	{ latitude: number; longitude: number },
	EmptyObject
>

export type IntegrationFieldData = Record<string | number, unknown>
export type IntegrationField<
	Data extends IntegrationFieldData = IntegrationFieldData,
	State extends FieldState = FieldState,
> = Field<State, Data>
/** @deprecated Renamed to `IntegrationField`. */
export type IntegrationFields = IntegrationField

export interface FilledImageFieldImage {
	id: string
	url: string
	dimensions: Size
	edit: { x: number; y: number; zoom: number; background: string }
	alt: string | null
	copyright: string | null
}
export interface EmptyImageFieldImage {
	id?: null
	url?: null
	dimensions?: null
	edit?: null
	alt?: null
	copyright?: null
}
export type ImageFieldImage<State extends FieldState = FieldState> = Field<
	State,
	FilledImageFieldImage,
	EmptyImageFieldImage
>
export type ImageField<
	ThumbnailNames extends string | null = never,
	State extends FieldState = FieldState,
> = State extends FieldState
	? Simplify<
			ImageFieldImage<State> & Record<Extract<ThumbnailNames, string>, ImageFieldImage<State>>
		>
	: never

type LinkText<Variant = string> = { text?: string; variant?: Variant }
type EmptyLink<Variant = string> = { link_type: "Any" } & LinkText<Variant>
type FilledLink<TypeEnum = string, LangEnum = string, DataInterface = unknown, Variant = string> =
	| (FilledContentRelationshipField<TypeEnum, LangEnum, DataInterface> & LinkText<Variant>)
	| FilledLinkToMediaField<Variant>
	| FilledLinkToWebField<Variant>
export type EmptyLinkField<
	_Unused extends (typeof LinkType)[keyof typeof LinkType] = "Any",
	Variant = string,
> = EmptyLink<Variant>
export type FilledLinkToWebField<Variant = string> = {
	link_type: "Web"
	url: string
	target?: string
} & LinkText<Variant>
export type FilledLinkToMediaField<Variant = string> = {
	id: string
	link_type: "Media"
	name: string
	kind: string
	url: string
	size: string
	height?: string | null
	width?: string | null
} & LinkText<Variant>
export interface FilledContentRelationshipField<
	TypeEnum = string,
	LangEnum = string,
	DataInterface extends Data | unknown = unknown,
> {
	link_type: "Document"
	id: string
	uid?: string
	type: TypeEnum
	tags: string[]
	lang: LangEnum
	url?: string
	slug?: string
	isBroken?: boolean
	data?: DataInterface
}
export type LinkField<
	TypeEnum = string,
	LangEnum = string,
	DataInterface extends Data | unknown = unknown,
	State extends FieldState = FieldState,
	Variant = string,
> = Field<State, FilledLink<TypeEnum, LangEnum, DataInterface, Variant>, EmptyLink<Variant>>
export type LinkToMediaField<State extends FieldState = FieldState, Variant = string> = Field<
	State,
	FilledLinkToMediaField<Variant>,
	EmptyLink<Variant>
>
export type ContentRelationshipField<
	TypeEnum = string,
	LangEnum = string,
	DataInterface extends Data | unknown = unknown,
	State extends FieldState = FieldState,
> = Field<
	State,
	FilledContentRelationshipField<TypeEnum, LangEnum, DataInterface>,
	{ link_type: "Any" }
>
export type Repeatable<Link extends LinkField, State extends FieldState = FieldState> = Field<
	State,
	[Link & { key: string }, ...(Link & { key: string })[]],
	[]
>

type OEmbed<Type extends string, Extra = unknown> = { type: Type; version: string } & Extra
export type PhotoOEmbed = OEmbed<"photo", { url: string } & Size>
export type VideoOEmbed = OEmbed<"video", { html: string } & Size>
export type LinkOEmbed = OEmbed<"link">
export type RichOEmbed = OEmbed<"rich", { html: string } & Size>
export type AnyOEmbed = PhotoOEmbed | VideoOEmbed | LinkOEmbed | RichOEmbed
export type OEmbedExtra = {
	title?: string | null
	author_name?: string | null
	author_url?: string | null
	provider_name?: string | null
	provider_url?: string | null
	cache_age?: number | null
	thumbnail_url?: string | null
	thumbnail_width?: number | null
	thumbnail_height?: number | null
	[key: string]: unknown | null
}
export type EmbedField<
	Data extends AnyOEmbed = AnyOEmbed & OEmbedExtra,
	State extends FieldState = FieldState,
> = Field<State, Data & { embed_url: string; html: string | null }, EmptyObject>

export type RichTextNodeTypes = (typeof RichTextNodeType)[keyof typeof RichTextNodeType]
export interface RTTextNodeBase {
	text: string
	spans: RTInlineNode[]
	direction?: "ltr" | "rtl"
}
export interface RTSpanNodeBase {
	start: number
	end: number
}
interface Text<Type> extends RTTextNodeBase {
	type: Type
}
interface Span<Type> extends RTSpanNodeBase {
	type: Type
}
export interface RTHeading1Node extends Text<"heading1"> {}
export interface RTHeading2Node extends Text<"heading2"> {}
export interface RTHeading3Node extends Text<"heading3"> {}
export interface RTHeading4Node extends Text<"heading4"> {}
export interface RTHeading5Node extends Text<"heading5"> {}
export interface RTHeading6Node extends Text<"heading6"> {}
export interface RTParagraphNode extends Text<"paragraph"> {}
export interface RTPreformattedNode extends Text<"preformatted"> {}
export interface RTListItemNode extends Text<"list-item"> {}
export interface RTOListItemNode extends Text<"o-list-item"> {}
export interface RTSpanNode extends Text<"span"> {}
export interface RTStrongNode extends Span<"strong"> {}
export interface RTEmNode extends Span<"em"> {}
export interface RTLabelNode extends Span<"label"> {
	data: { label: string }
}
export interface RTLinkNode extends Span<"hyperlink"> {
	data: FilledLink
}
export interface RTListNode {
	type: "group-list-item"
	items: RTListItemNode[]
}
export interface RTOListNode {
	type: "group-o-list-item"
	items: RTOListItemNode[]
}
export type RTImageNode = Simplify<
	{ type: "image" } & FilledImageFieldImage & { linkTo?: FilledLink }
>
export type RTEmbedNode = { type: "embed"; oembed: EmbedField }
type RTHeadingNode =
	| RTHeading1Node
	| RTHeading2Node
	| RTHeading3Node
	| RTHeading4Node
	| RTHeading5Node
	| RTHeading6Node
export type RTTextNode =
	| RTHeadingNode
	| RTParagraphNode
	| RTPreformattedNode
	| RTListItemNode
	| RTOListItemNode
export type RTNode = RTTextNode | RTImageNode | RTEmbedNode
export type RTBlockNode = RTNode | RTListNode | RTOListNode
export type RTInlineNode = RTStrongNode | RTEmNode | RTLabelNode | RTLinkNode
export type RTAnyNode = RTBlockNode | RTInlineNode | RTSpanNode
export type RichTextField<State extends FieldState = FieldState> = Field<
	State,
	[RTNode, ...RTNode[]],
	[]
>
export type TitleField<State extends FieldState = FieldState> = Field<
	State,
	[Omit<RTHeadingNode, "spans"> & { spans: [] }],
	[]
>

type Cell<Type> = { key: string; type: Type; content: RichTextField }
export type TableFieldHeaderCell = Cell<"header">
export type TableFieldDataCell = Cell<"data">
export type TableFieldHeadRow = { key: string; cells: TableFieldHeaderCell[] }
export type TableFieldBodyRow = {
	key: string
	cells: (TableFieldHeaderCell | TableFieldDataCell)[]
}
export type TableFieldHead = { rows: TableFieldHeadRow[] }
export type TableFieldBody = { rows: TableFieldBodyRow[] }
export type TableField<State extends FieldState = FieldState> = Field<
	State,
	{ head?: TableFieldHead; body: TableFieldBody }
>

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
export type AnySlicePrimaryField = GroupField | AnyRegularField
export type GroupField<
	Fields extends Record<string, AnyRegularField | NestedGroupField> = Record<
		string,
		AnyRegularField | NestedGroupField
	>,
	State extends FieldState = FieldState,
> = State extends "empty" ? [] : [Fields, ...Fields[]]
export type NestedGroupField<
	Fields extends Regular = Regular,
	State extends FieldState = FieldState,
> = GroupField<Fields, State>

export interface Slice<
	SliceType = string,
	PrimaryFields extends Regular = Regular,
	ItemsFields extends Regular = Regular,
> {
	slice_type: SliceType
	slice_label: string | null
	id: string
	primary: PrimaryFields
	items: ItemsFields[]
}
export interface SharedSliceVariation<
	Variation = string,
	PrimaryFields extends Record<string, AnySlicePrimaryField> = Record<string, AnySlicePrimaryField>,
	ItemsFields extends Regular = Regular,
> {
	variation: Variation
	version: string
	primary: PrimaryFields
	items: ItemsFields[]
}
export type SharedSlice<
	SliceType = string,
	Variations extends SharedSliceVariation = SharedSliceVariation,
> = { slice_type: SliceType; slice_label: null; id: string } & Variations
export type SliceZone<
	Slices extends Slice | SharedSlice = Slice | SharedSlice,
	State extends FieldState = FieldState,
> = State extends "empty" ? [] : [Slices, ...Slices[]]

export interface AlternateLanguage<TypeEnum = string, LangEnum = string> {
	id: string
	uid?: string
	type: TypeEnum
	lang: LangEnum
}
export interface PrismicDocumentHeader<TypeEnum = string, LangEnum = string> {
	id: string
	uid: string | null
	url: string | null
	type: TypeEnum
	href: string
	tags: string[]
	first_publication_date: TimestampField<"filled">
	last_publication_date: TimestampField<"filled">
	/** @deprecated Slugs were used before the UID field was introduced. Migrate to the UID field. */
	slugs: string[]
	linked_documents: unknown[]
	lang: LangEnum
	alternate_languages: AlternateLanguage<TypeEnum, LangEnum>[]
}
// oxlint-disable-next-line no-explicit-any
type AnyData = Record<string, any>
export interface PrismicDocument<
	DataInterface extends Data = AnyData,
	TypeEnum = string,
	LangEnum = string,
> extends PrismicDocumentHeader<TypeEnum, LangEnum> {
	data: DataInterface
}
export interface PrismicDocumentWithoutUID<
	DataInterface extends Data = AnyData,
	TypeEnum = string,
	LangEnum = string,
> extends PrismicDocument<DataInterface, TypeEnum, LangEnum> {
	uid: null
}
export interface PrismicDocumentWithUID<
	DataInterface extends Data = AnyData,
	TypeEnum = string,
	LangEnum = string,
> extends PrismicDocument<DataInterface, TypeEnum, LangEnum> {
	uid: string
}

interface Labeled {
	label?: string | null
}
interface Placeheld extends Labeled {
	placeholder?: string
}
interface Model<Type, Config = Placeheld> {
	type: Type
	config?: Config
}
interface BooleanConfig extends Labeled {
	default_value?: boolean
	placeholder_true?: string
	placeholder_false?: string
}
interface DateConfig extends Placeheld {
	default?: string
}
interface NumberConfig extends Placeheld {
	min?: number
	max?: number
}
interface RangeConfig extends NumberConfig {
	step?: number
}
interface IntegrationConfig extends Placeheld {
	catalog?: string
}
interface RichTextConfig extends Placeheld {
	allowTargetBlank?: boolean
	labels?: readonly string[]
}
interface MultiConfig extends RichTextConfig {
	multi?: string
}
interface SingleConfig extends RichTextConfig {
	single?: string
}
interface SelectConfig<Option, DefaultValue> extends Placeheld {
	options?: readonly Option[]
	default_value?: DefaultValue
}
interface ImageConfig<Name extends string> extends Labeled {
	constraint?: CustomTypeModelImageConstraint
	thumbnails?: readonly CustomTypeModelImageThumbnail<Name>[]
}
interface MediaConfig extends Placeheld {
	select: "media"
	allowText?: boolean
	variants?: string[]
}
interface LinkConfig extends Placeheld {
	select?: null | "document" | "media" | "web"
	allowText?: boolean
	allowTargetBlank?: boolean
	repeat?: boolean
	variants?: string[]
}
interface RelationshipConfig<CustomTypes, Tags> extends Placeheld {
	select: "document"
	customtypes?: readonly CustomTypes[]
	tags?: readonly Tags[]
}
interface GroupConfig<Fields> extends Labeled {
	fields?: Fields
}

export interface CustomTypeModelBooleanField extends Model<"Boolean", BooleanConfig> {}
export interface CustomTypeModelColorField extends Model<"Color"> {}
export interface CustomTypeModelDateField extends Model<"Date", DateConfig> {}
export interface CustomTypeModelTimestampField extends Model<"Timestamp", DateConfig> {}
export interface CustomTypeModelEmbedField extends Model<"Embed"> {}
export interface CustomTypeModelGeoPointField extends Model<"GeoPoint", Labeled> {}
export interface CustomTypeModelTableField extends Model<"Table", Labeled> {}
/** @deprecated Legacy field. Do not use. */
export interface CustomTypeModelSeparatorField extends Model<"Separator", Labeled> {}
export interface CustomTypeModelKeyTextField extends Model<"Text"> {}
export interface CustomTypeModelUIDField extends Model<"UID"> {}
export interface CustomTypeModelNumberField extends Model<"Number", NumberConfig> {}
/** @deprecated Legacy field. Use `CustomTypeModelNumberField` instead. */
export interface CustomTypeModelRangeField extends Model<"Range", RangeConfig> {}
export interface CustomTypeModelLinkField extends Model<"Link", LinkConfig> {}
export interface CustomTypeModelLinkToMediaField extends Model<"Link", MediaConfig> {}
export interface CustomTypeModelIntegrationField extends Model<
	"IntegrationFields",
	IntegrationConfig
> {}
/** @deprecated Renamed to `CustomTypeModelIntegrationField`. */
export type CustomTypeModelIntegrationFieldsField = CustomTypeModelIntegrationField
export interface CustomTypeModelRichTextMultiField extends Model<"StructuredText", MultiConfig> {}
export interface CustomTypeModelRichTextSingleField extends Model<"StructuredText", SingleConfig> {}
export type CustomTypeModelRichTextField =
	| CustomTypeModelRichTextMultiField
	| CustomTypeModelRichTextSingleField
export type CustomTypeModelTitleField = CustomTypeModelRichTextSingleField
export interface CustomTypeModelSelectField<
	Option extends string = string,
	DefaultValue extends Option = Option,
> extends Model<"Select", SelectConfig<Option, DefaultValue>> {}
export interface CustomTypeModelImageConstraint {
	width?: number | null
	height?: number | null
}
export interface CustomTypeModelImageThumbnail<
	Name extends string = string,
> extends CustomTypeModelImageConstraint {
	name: Name
}
export interface CustomTypeModelImageField<ThumbnailNames extends string = string> extends Model<
	"Image",
	ImageConfig<ThumbnailNames>
> {}

type Fetch<Fields> = { id: string; fields: ReadonlyArray<string | Fields> }
export type CustomTypeModelFetchGroupLevel2 = Fetch<never>
export type CustomTypeModelFetchCustomTypeLevel2 = Fetch<CustomTypeModelFetchGroupLevel2>
export type CustomTypeModelFetchGroupLevel1 = Fetch<CustomTypeModelFetchContentRelationshipLevel1>
export type CustomTypeModelFetchContentRelationshipLevel1 = {
	id: string
	customtypes: ReadonlyArray<string | CustomTypeModelFetchCustomTypeLevel2>
}
export type CustomTypeModelFetchCustomTypeLevel1 = Fetch<
	CustomTypeModelFetchGroupLevel1 | CustomTypeModelFetchContentRelationshipLevel1
>
export interface CustomTypeModelContentRelationshipField<
	CustomTypes extends string | CustomTypeModelFetchCustomTypeLevel1 =
		| string
		| CustomTypeModelFetchCustomTypeLevel1,
	Tags extends string = string,
> extends Model<"Link", RelationshipConfig<CustomTypes, Tags>> {
	fieldset?: string | null
}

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
export type CustomTypeModelFieldForGroup =
	| CustomTypeModelNestedGroupField
	| CustomTypeModelFieldForNestedGroup
export type CustomTypeModelFieldForSlicePrimary =
	| CustomTypeModelGroupField
	| CustomTypeModelFieldForNestedGroup
export type CustomTypeModelField =
	| CustomTypeModelUIDField
	| CustomTypeModelGroupField
	| CustomTypeModelSliceZoneField
	| CustomTypeModelFieldForNestedGroup
type NestedFields = Record<string, CustomTypeModelFieldForNestedGroup>
export interface CustomTypeModelGroupField<
	Fields extends Record<string, CustomTypeModelFieldForGroup> = Record<
		string,
		CustomTypeModelFieldForGroup
	>,
> extends Model<"Group", GroupConfig<Fields>> {}
export type CustomTypeModelNestedGroupField<Fields extends NestedFields = NestedFields> =
	CustomTypeModelGroupField<Fields>

/** @deprecated Legacy slice type. Do not use. */
export type CustomTypeModelLegacySlice =
	| CustomTypeModelNestedGroupField
	| CustomTypeModelFieldForNestedGroup
export interface CustomTypeModelSharedSlice {
	type: "SharedSlice"
}
export interface CustomTypeModelSlice<
	NonRepeatFields extends NestedFields = NestedFields,
	RepeatFields extends NestedFields = NestedFields,
> {
	type: "Slice"
	fieldset?: string | null
	description?: string
	icon?: string
	display?: "list" | "grid" | string
	"non-repeat"?: NonRepeatFields
	repeat?: RepeatFields
}
export interface CustomTypeModelSliceLabel {
	name: string
	display?: string
}
type AnySliceModel = CustomTypeModelSlice | CustomTypeModelSharedSlice | CustomTypeModelLegacySlice
export interface CustomTypeModelSliceZoneField<
	Slices extends Record<string, AnySliceModel> = Record<string, AnySliceModel>,
> {
	type: "Slices" | "Choice"
	fieldset?: string | null
	config?: {
		labels?: Record<string, readonly CustomTypeModelSliceLabel[]> | null
		choices?: Slices
	}
}
export interface SharedSliceModelVariation<
	ID extends string = string,
	PrimaryFields extends Record<string, CustomTypeModelFieldForSlicePrimary> = Record<
		string,
		CustomTypeModelFieldForSlicePrimary
	>,
	ItemFields extends NestedFields = NestedFields,
> {
	id: ID
	name: string
	docURL: string
	version: string
	description: string
	primary?: PrimaryFields
	items?: ItemFields
	imageUrl: string
}
export interface SharedSliceModel<
	ID extends string = string,
	Variation extends SharedSliceModelVariation = SharedSliceModelVariation,
> {
	type: "SharedSlice"
	id: ID
	name: string
	description?: string
	variations: readonly Variation[]
}
export type CustomTypeModelTab<
	Fields extends Record<string, CustomTypeModelField> = Record<string, CustomTypeModelField>,
> = Fields
export type CustomTypeModelDefinition<TabName extends string = string> = Record<
	TabName,
	CustomTypeModelTab
>
export interface CustomTypeModel<
	ID extends string = string,
	Definition extends CustomTypeModelDefinition = CustomTypeModelDefinition,
> {
	id: ID
	label: string | null | undefined
	format?: "page" | "custom"
	repeatable: boolean
	json: Definition
	status: boolean
}

export interface Query<Document extends PrismicDocument = PrismicDocument> {
	page: number
	results_per_page: number
	results_size: number
	total_results_size: number
	total_pages: number
	next_page: string | null
	prev_page: string | null
	results: Document[]
}
export interface Ref {
	id: string
	ref: string
	label: string
	isMasterRef: boolean
	scheduledAt?: string
}
export type { Ref as Release }
export interface Language {
	id: string
	name: string
	is_master: boolean
}
export interface FormField {
	type: "String" | "Integer"
	multiple: boolean
	default?: string
}
export interface Form {
	method: "GET"
	enctype: string
	action: string
	name?: string
	rel?: string
	fields: Record<string, FormField>
}
export interface Repository {
	refs: Ref[]
	integrationFieldsRef: string | null
	languages: Language[]
	types: Record<string, string>
	/** @deprecated Tags are only available in the forms object. */
	tags: string[]
	forms: Record<string, Form>
	oauth_initiate: string
	oauth_token: string
	version: string
	license: string
	/** @deprecated Experiments are no longer part of Prismic. */
	experiments: unknown
	/** @deprecated Bookmarks are no longer part of Prismic. */
	bookmarks: Record<string, string>
}
export type Tags<Tag extends string = string> = Tag[]
export type PublishMigrationReleaseResult = { totalItems: number }
export type IntegrationAPIItem<TData extends IntegrationFieldData = IntegrationFieldData> = {
	id: string
	title: string
	description: string
	image_url?: string
	last_update?: number
	blob: TData
}
export type IntegrationAPIResults<TData extends IntegrationFieldData = IntegrationFieldData> = {
	results_size: number
	results: IntegrationAPIItem<TData>[]
}

type Changes<T> = { update?: T[]; addition?: T[]; deletion?: T[] }
interface Webhook<Type> {
	type: Type
	domain: string
	apiUrl: string
	secret: string | null
}
export interface WebhookBodyTestTrigger extends Webhook<"test-trigger"> {}
export interface WebhookBodyAPIUpdate extends Webhook<"api-update"> {
	masterRef?: string
	releases: Changes<{ id: string; ref: string; label: string; documents: string[] }>
	masks: Changes<{ id: string; label: string }>
	tags: Changes<{ id: string }>
	documents: string[]
	/** @deprecated Experiments are no longer supported by Prismic. */
	experiments?: Changes<unknown>
}
export type WebhookBody = WebhookBodyAPIUpdate | WebhookBodyTestTrigger
