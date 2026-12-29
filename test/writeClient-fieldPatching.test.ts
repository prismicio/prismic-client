import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { createMigration } from "@prismicio/client"

import type { Document, Repository } from "./prismic.ts"
import { createTestWriteClient, docs, repository } from "./utils.ts"

const png = [
	Uint8Array.from(
		atob(
			"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQAAAAA3bvkkAAAACklEQVR4AWNgAAAAAgABc3UBGAAAAABJRU5ErkJggg==",
		),
		(c) => c.charCodeAt(0),
	),
]

describe("image", { concurrency: true }, () => {
	test("supports asset", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const image = migration.createAsset(file, file.name)
		const doc = migration.createDocument(buildDocData(docs.default, { image }), "title")
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.image.origin.id, image.asset?.id)
		assert.equal(data.image.url, image.asset?.url)
	})

	test("supports image field", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const image = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, { image: { id: image } }),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.image.origin.id, image.asset?.id)
		assert.equal(data.image.url, image.asset?.url)
	})

	test("supports thumbnails", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const file2 = new File(png, crypto.randomUUID())
		const image = migration.createAsset(file, file.name)
		const square = migration.createAsset(file2, file2.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, { image: { id: image, square } }),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.image.origin.id, image.asset?.id)
		assert.equal(data.image.url, image.asset?.url)
		assert.equal(data.image.thumbnails.square.origin.id, square.asset?.id)
		assert.equal(data.image.thumbnails.square.url, square.asset?.url)
	})

	test("supports external assets", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		// Simulate an external document by setting unknown IDs
		const doc = migration.createDocumentFromPrismic(
			{
				...docs.default,
				id: randomDocID(),
				uid: crypto.randomUUID(),
				data: {
					image: {
						id: randomDocID(),
						url,
						dimensions: {
							width: 100,
							height: 60,
						},
						edit: {
							x: 0,
							y: 0,
							zoom: 1,
							background: "transparent",
						},
						alt: "alt",
						copyright: "copyright",
					},
				},
			},
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		const asset = await repository.getAsset({ id: doc.document.data.image.id.asset.id })
		assert.equal(data.image.origin.id, asset.id)
		assert.equal(data.image.url, asset.url)
	})
})

describe("link to media", { concurrency: true }, () => {
	test("supports asset", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const asset = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				link: { link_type: "Media", id: asset },
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.link.id, asset.asset?.id)
	})

	test("supports text", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const asset = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				link: { link_type: "Media", id: asset, text: "Download" },
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.link.id, asset.asset?.id)
		assert.equal(data.link.text, "Download")
	})

	test("supports non-image files", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(["%PDF-1.4"], "document.pdf", {
			type: "application/pdf",
		})
		const asset = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				link: { link_type: "Media", id: asset },
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.link.id, asset.asset?.id)
		assert.match(data.link.url, /.pdf$/)
	})
})

describe("content relationship", { concurrency: true }, () => {
	for (const field of [
		() => docs.default,
		() => [() => docs.default][0],
		() => ({ link_type: "Document", id: docs.default }),
		() => ({ link_type: "Document", id: () => docs.default }),
		() => ({ link_type: "Document", id: docs.default.id }),
	]) {
		test(`supports documents: ${field}`, async () => {
			const writeClient = createTestWriteClient()
			const migration = createMigration()
			const doc = migration.createDocument(
				buildDocData(docs.default, {
					link: field(),
				}),
				"title",
			)
			await writeClient.migrate(migration)
			const data = await getMigrationReleaseDocData(doc.document.id, {
				repository,
			})
			assert.equal(data.link.id, docs.default.id)
		})
	}

	test("supports release documents", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc1 = migration.createDocument(buildDocData(docs.default), "title")
		const doc2 = migration.createDocument(buildDocData(docs.default, { link: doc1 }), "title")
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.link.id, doc1.document.id)
	})

	test("supports lazy release documents", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc1 = migration.createDocument(buildDocData(docs.default), "title")
		const doc2 = migration.createDocument(buildDocData(docs.default, { link: () => doc1 }), "title")
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.link.id, doc1.document.id)
	})

	test("supports external documents", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		// Simulate an external document by setting unknown IDs
		const doc1 = migration.createDocumentFromPrismic(
			{
				...docs.default,
				id: randomDocID(),
				uid: crypto.randomUUID(),
			},
			"title",
		)
		const doc2 = migration.createDocumentFromPrismic(
			{
				...docs.default,
				id: randomDocID(),
				uid: crypto.randomUUID(),
				data: {
					link: {
						link_type: "Document",
						id: doc1.originalPrismicDocument?.id,
						type: doc1.originalPrismicDocument?.type,
						tags: doc1.originalPrismicDocument?.tags,
						lang: doc1.originalPrismicDocument?.lang,
					},
				},
			},
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.link.id, doc1.document.id)
	})

	test("supports text", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				link: {
					link_type: "Document",
					id: docs.default.id,
					text: "foo",
				},
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.link.id, docs.default.id)
		assert.equal(data.link.text, "foo")
	})

	test("supports variant", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				var_link: {
					link_type: "Document",
					id: docs.default.id,
					variant: "foo",
				},
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.var_link.id, docs.default.id)
		assert.equal(data.var_link.variant, "foo")
	})
})

describe("rich text", { concurrency: true }, () => {
	test("supports image nodes", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const image = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				richtext: [{ type: "image", id: image }],
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.richtext[0].data.origin.id, image.asset?.id)
		assert.equal(data.richtext[0].data.url, image.asset?.url)
	})

	test("supports image nodes with linkTo", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const image = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				richtext: [{ type: "image", id: image, linkTo: docs.default }],
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.richtext[0].data.origin.id, image.asset?.id)
		assert.equal(data.richtext[0].data.linkTo.id, docs.default.id)
	})

	test("supports external image assets", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		const doc = migration.createDocumentFromPrismic(
			{
				...docs.default,
				id: randomDocID(),
				uid: crypto.randomUUID(),
				data: {
					richtext: [
						{
							type: "image",
							id: randomDocID(),
							url,
							dimensions: { width: 100, height: 60 },
							edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
							alt: "alt",
							copyright: "copyright",
						},
					],
				},
			},
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		const asset = await repository.getAsset({
			id: doc.document.data.richtext[0].id.asset.id,
		})
		assert.equal(data.richtext[0].data.origin.id, asset.id)
		assert.equal(data.richtext[0].data.url, asset.url)
	})

	test("supports link to asset", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const file = new File(png, crypto.randomUUID())
		const asset = migration.createAsset(file, file.name)
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				richtext: [
					{
						type: "paragraph",
						text: "Download file",
						spans: [
							{
								type: "hyperlink",
								start: 0,
								end: 8,
								data: { link_type: "Media", id: asset },
							},
						],
					},
				],
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.richtext[0].content.spans[0].data.id, asset.asset?.id)
	})

	test("supports link to document", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.createDocument(
			buildDocData(docs.default, {
				richtext: [
					{
						type: "paragraph",
						text: "Link text",
						spans: [{ type: "hyperlink", start: 0, end: 4, data: docs.default2 }],
					},
				],
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc.document.id, {
			repository,
		})
		assert.equal(data.richtext[0].content.spans[0].data.id, docs.default2.id)
	})

	test("supports link to release document", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc1 = migration.createDocument(buildDocData(docs.default2, {}), "title")
		const doc2 = migration.createDocument(
			buildDocData(docs.default, {
				richtext: [
					{
						type: "paragraph",
						text: "Link text",
						spans: [{ type: "hyperlink", start: 0, end: 4, data: doc1 }],
					},
				],
			}),
			"title",
		)
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.richtext[0].content.spans[0].data.id, doc1.document.id)
	})
})

function randomDocID() {
	return crypto.randomUUID().replaceAll("-", "").slice(0, 16)
}

function buildDocData(baseDoc: Document, data: Record<string, unknown> = {}) {
	return {
		type: baseDoc.type,
		lang: baseDoc.lang,
		uid: baseDoc.uid ? crypto.randomUUID() : undefined,
		data,
	}
}

async function getMigrationReleaseDocData(
	id: string | undefined,
	args: { repository: Repository },
) {
	const { repository } = args

	const release = await repository.getMigrationRelease()
	const docs = await repository.getDocuments({
		statuses: [`release:${release.id}`],
	})
	const versionID = docs.results.find((result) => result.id === id)!.versions[0].version_id

	return await repository.getDocumentData(versionID)
}
