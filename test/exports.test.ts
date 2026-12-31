import assert from "node:assert/strict"
import { test } from "node:test"

import * as client from "@prismicio/client"
import * as richtext from "@prismicio/client/richtext"

test("exports every public value", () => {
	assert.deepEqual(Object.keys(client).sort(), [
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

test("exports every public value from richtext", () => {
	assert.deepEqual(Object.keys(richtext).sort(), [
		"Element",
		"asText",
		"asTree",
		"composeSerializers",
		"serialize",
		"wrapMapSerializer",
	])
})

test("exports constants with the values that Prismic uses", () => {
	assert.partialDeepStrictEqual(
		{ ...client.cookie },
		{
			preview: "io.prismic.preview",
			previewSession: "io.prismic.previewSession",
		},
	)
	assert.deepEqual(client.LinkType, {
		Any: "Any",
		Document: "Document",
		Media: "Media",
		Web: "Web",
	})
	assert.equal(richtext.Element, client.Element)
})

test("exports deprecated names", () => {
	assert.equal(client.predicate, client.filter)
	assert.equal(client.unstable_mapSliceZone, client.mapSliceZone)
	assert.equal(client.Element, client.RichTextNodeType)
})
