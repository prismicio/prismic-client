import assert from "node:assert/strict"
import { test } from "node:test"

import { createMigration } from "@prismicio/client"

import {
	createTestWriteClient,
	docs,
	getAsset,
	getDocumentData,
	getMigrationDocuments,
} from "./utils.ts"

const png = Uint8Array.from(
	atob(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQAAAAA3bvkkAAAACklEQVR4AWNgAAAAAgABc3UBGAAAAABJRU5ErkJggg==",
	),
	(c) => c.charCodeAt(0),
)

const migrated = await migrateFields()

test("supports fields outside of groups", () => {
	const { topLevel, image } = migrated
	assert.equal(topLevel.image.origin.id, image.asset?.id)
	assert.equal(topLevel.link.id, docs.default.id)
	assert.equal(topLevel.richtext[0].data.origin.id, image.asset?.id)
})

test("supports image with asset", () => {
	const { fields, image } = migrated
	assert.equal(fields.image.image.origin.id, image.asset?.id)
	assert.equal(fields.image.image.url, image.asset?.url)
})

test("supports image with thumbnails", () => {
	const { fields, image, square } = migrated
	const field = fields.imageWithThumbnail.image
	assert.equal(field.origin.id, image.asset?.id)
	assert.equal(field.url, image.asset?.url)
	assert.equal(field.thumbnails.square.origin.id, square.asset?.id)
	assert.equal(field.thumbnails.square.url, square.asset?.url)
})

test("supports image from another repository", async () => {
	const field = migrated.externalFields.image.image
	const asset = await getAsset({ id: field.origin.id })
	assert.equal(field.url, asset.url)
})

test("supports link to media with text", () => {
	const { fields, image } = migrated
	assert.equal(fields.mediaWithText.link.id, image.asset?.id)
	assert.equal(fields.mediaWithText.link.text, "foo")
})

test("supports link to media with non-image file", () => {
	const { fields, pdf } = migrated
	assert.equal(fields.mediaWithPDF.link.id, pdf.asset?.id)
	assert.match(fields.mediaWithPDF.link.url, /\.pdf$/)
})

test("supports content relationship with document", () => {
	assert.equal(migrated.fields.document.link.id, docs.default.id)
})

test("supports content relationship with lazy document", () => {
	assert.equal(migrated.fields.lazyDocument.link.id, docs.default.id)
})

test("supports content relationship with document as ID", () => {
	assert.equal(migrated.fields.documentAsID.link.id, docs.default.id)
})

test("supports content relationship with lazy document as ID", () => {
	assert.equal(migrated.fields.lazyDocumentAsID.link.id, docs.default.id)
})

test("supports content relationship with ID", () => {
	assert.equal(migrated.fields.documentID.link.id, docs.default.id)
})

test("supports content relationship with text", () => {
	assert.equal(migrated.fields.documentWithText.link.id, docs.default.id)
	assert.equal(migrated.fields.documentWithText.link.text, "foo")
})

test("supports content relationship with variant", () => {
	assert.equal(migrated.fields.documentWithVariant.var_link.id, docs.default.id)
	assert.equal(migrated.fields.documentWithVariant.var_link.variant, "foo")
})

test("supports content relationship with release document", () => {
	assert.equal(migrated.fields.releaseDocument.link.id, migrated.releaseDoc.document.id)
})

test("supports content relationship with lazy release document", () => {
	assert.equal(migrated.fields.lazyReleaseDocument.link.id, migrated.releaseDoc.document.id)
})

test("supports content relationship from another repository", () => {
	const { externalFields, externalReleaseDoc } = migrated
	assert.equal(externalFields.document.link.id, externalReleaseDoc.document.id)
})

test("supports rich text image with link", () => {
	const { fields, image } = migrated
	const node = fields.richTextImage.richtext[0].data
	assert.equal(node.origin.id, image.asset?.id)
	assert.equal(node.url, image.asset?.url)
	assert.equal(node.linkTo.id, docs.default.id)
})

test("supports rich text image from another repository", async () => {
	const node = migrated.externalFields.richTextImage.richtext[0].data
	const asset = await getAsset({ id: node.origin.id })
	assert.equal(node.url, asset.url)
})

test("supports rich text link to media", () => {
	const { fields, image } = migrated
	assert.equal(fields.richTextMedia.richtext[0].content.spans[0].data.id, image.asset?.id)
})

test("supports rich text link to document", () => {
	const { fields } = migrated
	assert.equal(fields.richTextDocument.richtext[0].content.spans[0].data.id, docs.default2.id)
})

test("supports rich text link to release document", () => {
	const { fields, releaseDoc } = migrated
	const node = fields.richTextReleaseDocument.richtext[0]
	assert.equal(node.content.spans[0].data.id, releaseDoc.document.id)
})

async function migrateFields() {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	const { type, lang, id } = docs.default

	const image = migration.createAsset(new File([png], "image.png"), "image.png")
	const square = migration.createAsset(new File([png], "square.png"), "square.png")
	const pdf = migration.createAsset(
		new File(["%PDF-1.4"], "document.pdf", { type: "application/pdf" }),
		"document.pdf",
	)
	const releaseDoc = migration.createDocument(
		{ type, lang, uid: crypto.randomUUID(), data: {} },
		"title",
	)
	const fields = {
		image: { image },
		imageWithThumbnail: { image: { id: image, square } },
		mediaWithText: { link: { link_type: "Media", id: image, text: "foo" } },
		mediaWithPDF: { link: { link_type: "Media", id: pdf } },
		document: { link: docs.default },
		lazyDocument: { link: () => docs.default },
		documentAsID: { link: { link_type: "Document", id: docs.default } },
		lazyDocumentAsID: { link: { link_type: "Document", id: () => docs.default } },
		documentID: { link: { link_type: "Document", id } },
		documentWithText: { link: { link_type: "Document", id, text: "foo" } },
		documentWithVariant: { var_link: { link_type: "Document", id, variant: "foo" } },
		releaseDocument: { link: releaseDoc },
		lazyReleaseDocument: { link: () => releaseDoc },
		richTextImage: { richtext: [{ type: "image", id: image, linkTo: docs.default }] },
		richTextMedia: { richtext: hyperlink({ link_type: "Media", id: image }) },
		richTextDocument: { richtext: hyperlink(docs.default2) },
		richTextReleaseDocument: { richtext: hyperlink(releaseDoc) },
	}
	const topLevel = { ...fields.image, ...fields.document, ...fields.richTextImage }
	const doc = migration.createDocument(
		{
			type,
			lang,
			uid: crypto.randomUUID(),
			data: { ...topLevel, group: Object.values(fields) },
		},
		"title",
	)

	const external = { ...docs.default, id: randomID(), uid: crypto.randomUUID() }
	const externalReleaseDoc = migration.createDocumentFromPrismic(external, "title")
	const externalFields = {
		image: { image: externalImage() },
		document: { link: { link_type: "Document", id: external.id, type, lang, tags: [] } },
		richTextImage: { richtext: [{ type: "image", ...externalImage() }] },
	}
	const externalDoc = migration.createDocumentFromPrismic(
		{
			...external,
			id: randomID(),
			uid: crypto.randomUUID(),
			data: { group: Object.values(externalFields) },
		},
		"title",
	)

	await writeClient.migrate(migration)

	const releaseDocs = await getMigrationDocuments()
	const getData = async (id: string | undefined) => {
		const { versions } = releaseDocs.find((doc) => doc.id === id)!

		return await getDocumentData(versions[0].version_id)
	}
	const data = await getData(doc.document.id)
	const externalData = await getData(externalDoc.document.id)

	return {
		image,
		square,
		pdf,
		releaseDoc,
		externalReleaseDoc,
		topLevel: data,
		fields: nameItems(fields, data.group),
		externalFields: nameItems(externalFields, externalData.group),
	}
}

// oxlint-disable-next-line no-explicit-any
function nameItems(fields: Record<string, unknown>, items: any[]): Record<string, any> {
	return Object.fromEntries(Object.keys(fields).map((name, i) => [name, items[i]]))
}

function hyperlink(data: unknown) {
	return [
		{ type: "paragraph", text: "foo", spans: [{ type: "hyperlink", start: 0, end: 3, data }] },
	]
}

function externalImage() {
	return {
		id: randomID(),
		url: "https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100",
		dimensions: { width: 100, height: 60 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
		alt: "alt",
		copyright: "copyright",
	}
}

function randomID() {
	return crypto.randomUUID().replaceAll("-", "").slice(0, 16)
}
