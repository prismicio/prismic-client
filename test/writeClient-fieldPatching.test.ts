import { vi } from "vitest"

import type { Fixtures } from "./it"
import { it as base } from "./it"

// The Migration API is slow and has low rate limits.
vi.setConfig({ testTimeout: 60000 })

const png = Uint8Array.from(
	atob(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQAAAAA3bvkkAAAACklEQVR4AWNgAAAAAgABc3UBGAAAAABJRU5ErkJggg==",
	),
	(c) => c.charCodeAt(0),
)

// The client waits between writes, so one migration holds every field and all tests share it. To
// test another field, add it to `migrateFields()` and check its result in a new test.
let migrated: ReturnType<typeof migrateFields> | undefined
const it = base.extend<{ migrated: Awaited<ReturnType<typeof migrateFields>> }>({
	migrated: async ({ writeClient, migration, docs, repository }, use) => {
		migrated ??= migrateFields({ writeClient, migration, docs, repository })
		await use(await migrated)
	},
})

it("supports fields outside of groups", ({ expect, migrated, docs }) => {
	const { topLevel, image } = migrated
	expect(topLevel.image.origin.id).toBe(image.asset?.id)
	expect(topLevel.link.id).toBe(docs.default.id)
	expect(topLevel.richtext[0].data.origin.id).toBe(image.asset?.id)
})

it("supports image with asset", ({ expect, migrated }) => {
	const { fields, image } = migrated
	expect(fields.image.image.origin.id).toBe(image.asset?.id)
	expect(fields.image.image.url).toBe(image.asset?.url)
})

it("supports image with thumbnails", ({ expect, migrated }) => {
	const { fields, image, square } = migrated
	const field = fields.imageWithThumbnail.image
	expect(field.origin.id).toBe(image.asset?.id)
	expect(field.url).toBe(image.asset?.url)
	expect(field.thumbnails.square.origin.id).toBe(square.asset?.id)
	expect(field.thumbnails.square.url).toBe(square.asset?.url)
})

it("supports image from another repository", async ({ expect, migrated, getAsset }) => {
	const field = migrated.externalFields.image.image
	const asset = await getAsset({ id: field.origin.id })
	expect(field.url).toBe(asset.url)
})

it("supports link to media with text", ({ expect, migrated }) => {
	const { fields, image } = migrated
	expect(fields.mediaWithText.link.id).toBe(image.asset?.id)
	expect(fields.mediaWithText.link.text).toBe("foo")
})

it("supports link to media with non-image file", ({ expect, migrated }) => {
	const { fields, pdf } = migrated
	expect(fields.mediaWithPDF.link.id).toBe(pdf.asset?.id)
	expect(fields.mediaWithPDF.link.url).toMatch(/\.pdf$/)
})

it("supports content relationship with document", ({ expect, migrated, docs }) => {
	expect(migrated.fields.document.link.id).toBe(docs.default.id)
})

it("supports content relationship with lazy document", ({ expect, migrated, docs }) => {
	expect(migrated.fields.lazyDocument.link.id).toBe(docs.default.id)
})

it("supports content relationship with document as ID", ({ expect, migrated, docs }) => {
	expect(migrated.fields.documentAsID.link.id).toBe(docs.default.id)
})

it("supports content relationship with lazy document as ID", ({ expect, migrated, docs }) => {
	expect(migrated.fields.lazyDocumentAsID.link.id).toBe(docs.default.id)
})

it("supports content relationship with ID", ({ expect, migrated, docs }) => {
	expect(migrated.fields.documentID.link.id).toBe(docs.default.id)
})

it("supports content relationship with text", ({ expect, migrated, docs }) => {
	expect(migrated.fields.documentWithText.link.id).toBe(docs.default.id)
	expect(migrated.fields.documentWithText.link.text).toBe("foo")
})

it("supports content relationship with variant", ({ expect, migrated, docs }) => {
	expect(migrated.fields.documentWithVariant.var_link.id).toBe(docs.default.id)
	expect(migrated.fields.documentWithVariant.var_link.variant).toBe("foo")
})

it("supports content relationship with release document", ({ expect, migrated }) => {
	expect(migrated.fields.releaseDocument.link.id).toBe(migrated.releaseDoc.document.id)
})

it("supports content relationship with lazy release document", ({ expect, migrated }) => {
	expect(migrated.fields.lazyReleaseDocument.link.id).toBe(migrated.releaseDoc.document.id)
})

it("supports content relationship from another repository", ({ expect, migrated }) => {
	const { externalFields, externalReleaseDoc } = migrated
	expect(externalFields.document.link.id).toBe(externalReleaseDoc.document.id)
})

it("supports rich text image with link", ({ expect, migrated, docs }) => {
	const { fields, image } = migrated
	const node = fields.richTextImage.richtext[0].data
	expect(node.origin.id).toBe(image.asset?.id)
	expect(node.url).toBe(image.asset?.url)
	expect(node.linkTo.id).toBe(docs.default.id)
})

it("supports rich text image from another repository", async ({ expect, migrated, getAsset }) => {
	const node = migrated.externalFields.richTextImage.richtext[0].data
	const asset = await getAsset({ id: node.origin.id })
	expect(node.url).toBe(asset.url)
})

it("supports rich text link to media", ({ expect, migrated }) => {
	const { fields, image } = migrated
	expect(fields.richTextMedia.richtext[0].content.spans[0].data.id).toBe(image.asset?.id)
})

it("supports rich text link to document", ({ expect, migrated, docs }) => {
	const { fields } = migrated
	expect(fields.richTextDocument.richtext[0].content.spans[0].data.id).toBe(docs.default2.id)
})

it("supports rich text link to release document", ({ expect, migrated }) => {
	const { fields, releaseDoc } = migrated
	const node = fields.richTextReleaseDocument.richtext[0]
	expect(node.content.spans[0].data.id).toBe(releaseDoc.document.id)
})

async function migrateFields({
	writeClient,
	migration,
	docs,
	repository,
}: Pick<Fixtures, "writeClient" | "migration" | "docs" | "repository">) {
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

	// Unknown IDs simulate content from another repository.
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

	const release = await repository.getMigrationRelease()
	const { results } = await repository.getDocuments({ statuses: [`release:${release.id}`] })
	const getData = async (id: string | undefined) => {
		const result = results.find((result) => result.id === id)!

		return await repository.getDocumentData(result.versions[0].version_id)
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

// Returns each group item under the name of the field it was migrated from.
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
