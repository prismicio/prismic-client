import assert from "node:assert/strict"
import { describe, mock, test } from "node:test"

import { ForbiddenError, NotFoundError, createMigration } from "@prismicio/client"

import type { MigrationDocument } from "./utils.ts"
import {
	createTestWriteClient,
	docs,
	getAsset,
	getMigrationDocuments,
	queueResponses,
	searchDocuments,
} from "./utils.ts"

const migrated = await migrateDocuments()

describe("documents", () => {
	test("creates documents in the migration release", () => {
		const { releaseDocs, created } = migrated
		assertContains(releaseDocs, created.document)
	})

	test("updates documents in the migration release", () => {
		const { releaseDocs, updated } = migrated
		assertContains(releaseDocs, updated.document)
	})

	test("supports lang", () => {
		const { frenchReleaseDocs, french } = migrated
		assertContains(frenchReleaseDocs, french.document)
	})

	test("supports alternate lang", async () => {
		const { getTranslations, alternate } = migrated
		const translations = await getTranslations(alternate.document.id)
		assert.ok(translations.some((doc) => doc.id === docs.default2.id))
		assert.ok(translations.some((doc) => doc.id === alternate.document.id))
	})

	test("links translations of documents from another repository", async () => {
		const { getTranslations, created, translation } = migrated
		const translations = await getTranslations(translation.document.id)
		assert.ok(translations.some((doc) => doc.id === created.document.id))
		assert.ok(translations.some((doc) => doc.id === translation.document.id))
	})

	test("throws when an updated document does not exist", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		migration.updateDocument({ ...docs.default, id: "foo" })
		await assert.rejects(async () => writeClient.migrate(migration), NotFoundError)
	})
})

describe("assets", { concurrency: true }, () => {
	test("supports url string", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename })
		assert.equal(asset.filename, filename)
	})

	test("supports File with params", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
		const file = new File([new TextEncoder().encode(svg)], crypto.randomUUID())
		migration.createAsset(file, file.name, {
			alt: "alt",
			credits: "credits",
			notes: "notes",
			tags: ["tag"],
		})
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename: file.name })
		assert.partialDeepStrictEqual(asset, {
			filename: file.name,
			alt: "alt",
			credits: "credits",
			notes: "notes",
		})
		assert.ok(asset.tags.some((tag) => tag.name === "tag"))
	})

	test("throws when a url cannot be fetched", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		queueResponses(writeClient, async () => new Response(null, { status: 404 }))
		migration.createAsset(
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=101",
			"filename",
		)
		await assert.rejects(
			async () => writeClient.migrate(migration),
			/could not fetch foreign asset/i,
		)
	})
})

test("does not send credentials to the host of a url", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	const url = "https://example.com/image.svg"
	const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
	queueResponses(writeClient, async () => new Response(svg))
	migration.createAsset(url, crypto.randomUUID())
	await writeClient.migrate(migration, { fetchOptions: { headers: { foo: "bar" } } })
	const call = writeClient.fetchFn.mock.calls.find((call) => call.arguments[0] === url)
	assert.deepEqual(call?.arguments[1]?.headers, { foo: "bar" })
})

test("supports a reporter", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	const reporter = mock.fn()
	const newDoc = migration.createDocument(
		{
			uid: crypto.randomUUID(),
			type: docs.default.type,
			lang: docs.default.lang,
			data: {},
		},
		"title",
	)
	const existingDoc = migration.updateDocument(docs.default)
	const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
	const file = new File([new TextEncoder().encode(svg)], crypto.randomUUID())
	const asset = migration.createAsset(file, file.name)
	await writeClient.migrate(migration, { reporter })
	assert.deepEqual(
		reporter.mock.calls.map((call) => call.arguments[0]),
		[
			{
				type: "start",
				data: {
					pending: {
						documents: 2,
						assets: 1,
					},
				},
			},
			{
				type: "assets:creating",
				data: {
					asset,
					current: 1,
					remaining: 0,
					total: 1,
				},
			},
			{
				type: "assets:created",
				data: {
					created: 1,
				},
			},
			{
				type: "documents:masterLocale",
				data: {
					masterLocale: "en-us",
				},
			},
			{
				type: "documents:creating",
				data: {
					document: newDoc,
					current: 1,
					remaining: 0,
					total: 1,
				},
			},
			{
				type: "documents:created",
				data: {
					created: 1,
				},
			},
			{
				type: "documents:updating",
				data: {
					document: newDoc,
					current: 1,
					remaining: 1,
					total: 2,
				},
			},
			{
				type: "documents:updating",
				data: {
					document: existingDoc,
					current: 2,
					remaining: 0,
					total: 2,
				},
			},
			{
				type: "documents:updated",
				data: {
					updated: 2,
				},
			},
			{
				type: "end",
				data: {
					migrated: {
						documents: 2,
						assets: 1,
					},
				},
			},
		],
	)
})

test("throws if using an invalid token", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	writeClient.writeToken = "invalid"
	migration.updateDocument(docs.default2)
	await assert.rejects(async () => writeClient.migrate(migration), ForbiddenError)
})

test("supports signal", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	migration.updateDocument(docs.default)
	await assert.rejects(
		async () => writeClient.migrate(migration, { signal: AbortSignal.abort() }),
		/aborted/i,
	)
})

function assertContains(
	docs: MigrationDocument[],
	{ type, uid }: { type: string; uid?: string | null },
) {
	assert.ok(docs.some((doc) => doc.custom_type_id === type && doc.versions[0].uid === uid))
}

async function migrateDocuments() {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	const original = {
		...docs.default,
		id: "original",
		uid: crypto.randomUUID(),
		data: {},
		alternate_languages: [],
	}
	const translation = migration.createDocumentFromPrismic(
		{
			...docs.french,
			id: "translation",
			uid: crypto.randomUUID(),
			data: {},
			alternate_languages: [
				{ id: original.id, uid: original.uid, type: original.type, lang: original.lang },
			],
		},
		"title",
	)
	const created = migration.createDocumentFromPrismic(original, "title")
	const updated = migration.updateDocument({ ...docs.default, uid: crypto.randomUUID() })
	const french = migration.updateDocument({ ...docs.french, uid: crypto.randomUUID() })
	const alternate = migration.createDocument(
		{ uid: crypto.randomUUID(), type: docs.default2.type, lang: docs.french.lang, data: {} },
		"title",
		{ masterLanguageDocument: docs.default2 },
	)

	await writeClient.migrate(migration)

	const releaseDocs = await getMigrationDocuments()
	const frenchReleaseDocs = await getMigrationDocuments(docs.french.lang)
	const getTranslations = async (id: string | undefined) => {
		const { group_lang_id } = frenchReleaseDocs.find((doc) => doc.id === id)!

		return await searchDocuments({ groupLangIds: [group_lang_id] })
	}

	return {
		created,
		updated,
		french,
		alternate,
		translation,
		releaseDocs,
		frenchReleaseDocs,
		getTranslations,
	}
}
