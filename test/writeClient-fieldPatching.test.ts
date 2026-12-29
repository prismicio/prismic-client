import assert from "node:assert/strict"
import { describe } from "node:test"

import type { Fixtures } from "./it.ts"
import { it } from "./it.ts"
import type { Document, Repository } from "./prismic.ts"

type ForArgs = Pick<Fixtures, "docs">

const png = [
	Uint8Array.from(
		atob(
			"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQAAAAA3bvkkAAAACklEQVR4AWNgAAAAAgABc3UBGAAAAABJRU5ErkJggg==",
		),
		(c) => c.charCodeAt(0),
	),
]

describe("image", { concurrency: true }, () => {
	it("supports asset", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports image field", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports thumbnails", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports external assets", async ({ writeClient, migration, docs, repository, getAsset }) => {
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
		const asset = await getAsset({ id: doc.document.data.image.id.asset.id })
		assert.equal(data.image.origin.id, asset.id)
		assert.equal(data.image.url, asset.url)
	})
})

describe("link to media", { concurrency: true }, () => {
	it("supports asset", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports text", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports non-image files", async ({ writeClient, migration, docs, repository }) => {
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
		({ docs }: ForArgs) => docs.default,
		({ docs }: ForArgs) => [() => docs.default][0],
		({ docs }: ForArgs) => ({ link_type: "Document", id: docs.default }),
		({ docs }: ForArgs) => ({ link_type: "Document", id: () => docs.default }),
		({ docs }: ForArgs) => ({ link_type: "Document", id: docs.default.id }),
	]) {
		it(`supports documents: ${field}`, async ({ writeClient, migration, docs, repository }) => {
			const doc = migration.createDocument(
				buildDocData(docs.default, {
					link: field({ docs }),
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

	it("supports release documents", async ({ writeClient, migration, docs, repository }) => {
		const doc1 = migration.createDocument(buildDocData(docs.default), "title")
		const doc2 = migration.createDocument(buildDocData(docs.default, { link: doc1 }), "title")
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.link.id, doc1.document.id)
	})

	it("supports lazy release documents", async ({ writeClient, migration, docs, repository }) => {
		const doc1 = migration.createDocument(buildDocData(docs.default), "title")
		const doc2 = migration.createDocument(buildDocData(docs.default, { link: () => doc1 }), "title")
		await writeClient.migrate(migration)
		const data = await getMigrationReleaseDocData(doc2.document.id, {
			repository,
		})
		assert.equal(data.link.id, doc1.document.id)
	})

	it("supports external documents", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports text", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports variant", async ({ writeClient, migration, docs, repository }) => {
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
	it("supports image nodes", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports image nodes with linkTo", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports external image assets", async ({
		writeClient,
		migration,
		docs,
		repository,
		getAsset,
	}) => {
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
		const asset = await getAsset({
			id: doc.document.data.richtext[0].id.asset.id,
		})
		assert.equal(data.richtext[0].data.origin.id, asset.id)
		assert.equal(data.richtext[0].data.url, asset.url)
	})

	it("supports link to asset", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports link to document", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports link to release document", async ({ writeClient, migration, docs, repository }) => {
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
