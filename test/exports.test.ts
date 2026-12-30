import * as client from "../src"
import * as richtext from "../src/richtext"
import { it } from "./it"

it("exports every public value", ({ expect }) => {
	expect(Object.keys(client).sort()).toStrictEqual([
		"Client",
		"CustomTypeModelFieldType",
		"CustomTypeModelLinkSelectType",
		"CustomTypeModelSliceDisplay",
		"CustomTypeModelSliceType",
		"Element",
		"ForbiddenError",
		"InvalidDataError",
		"LinkType",
		"Migration",
		"NotFoundError",
		"OEmbedType",
		"ParsingError",
		"PreviewTokenExpiredError",
		"PrismicError",
		"PrismicMigrationAsset",
		"PrismicMigrationDocument",
		"RefExpiredError",
		"RefNotFoundError",
		"RepositoryNotFoundError",
		"RichTextNodeType",
		"WebhookType",
		"WriteClient",
		"asDate",
		"asHTML",
		"asImagePixelDensitySrcSet",
		"asImageSrc",
		"asImageWidthSrcSet",
		"asLink",
		"asLinkAttrs",
		"asText",
		"buildQueryURL",
		"cookie",
		"createClient",
		"createMigration",
		"createWriteClient",
		"documentToLinkField",
		"filter",
		"getGraphQLEndpoint",
		"getRepositoryEndpoint",
		"getRepositoryName",
		"getToolbarSrc",
		"isFilled",
		"isRepositoryEndpoint",
		"isRepositoryName",
		"mapSliceZone",
		"predicate",
		"unstable_mapSliceZone",
	])
})

it("exports every public value from richtext", ({ expect }) => {
	expect(Object.keys(richtext).sort()).toStrictEqual([
		"Element",
		"asText",
		"asTree",
		"composeSerializers",
		"serialize",
		"wrapMapSerializer",
	])
})

it("exports constants with the values that Prismic uses", ({ expect }) => {
	expect(client.cookie).toMatchObject({
		preview: "io.prismic.preview",
		previewSession: "io.prismic.previewSession",
	})
	expect(client.LinkType).toStrictEqual({
		Any: "Any",
		Document: "Document",
		Media: "Media",
		Web: "Web",
	})
	expect(richtext.Element).toBe(client.Element)
})

// TODO: Remove in v8.
it("exports deprecated names", ({ expect }) => {
	expect(client.predicate).toBe(client.filter)
	expect(client.unstable_mapSliceZone).toBe(client.mapSliceZone)
	expect(client.Element).toBe(client.RichTextNodeType)
})
