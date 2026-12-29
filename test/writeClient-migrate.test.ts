import assert from "node:assert/strict"
import { describe, mock, test } from "node:test"

import { ForbiddenError, NotFoundError, createMigration } from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import {
	assertFetchedWithHeaders,
	assertContainsDocument,
	assertContainsDocumentWithUID,
} from "./assert.ts"
import { createTestWriteClient, docs, queueResponses, repository } from "./utils.ts"

describe("documents", () => {
	test("creates documents in the migration release", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.createDocument(
			{
				type: docs.default.type,
				lang: docs.default.lang,
				uid: crypto.randomUUID(),
				data: {},
			},
			"title",
		)
		await writeClient.migrate(migration)
		const release = await repository.getMigrationRelease()
		const releaseDocs = await repository.getDocuments({
			statuses: [`release:${release.id}`],
		})
		assertContainsDocumentWithUID(releaseDocs, docs.default.type, doc.document.uid)
	})

	test("updates documents in the migration release", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.updateDocument({
			...docs.default,
			uid: crypto.randomUUID(),
		})
		await writeClient.migrate(migration)
		const release = await repository.getMigrationRelease()
		const releaseDocs = await repository.getDocuments({
			statuses: [`release:${release.id}`],
		})
		assertContainsDocumentWithUID(releaseDocs, docs.default.type, doc.document.uid)
	})

	test("supports lang", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const doc = migration.updateDocument({
			...docs.french,
			uid: crypto.randomUUID(),
		})
		await writeClient.migrate(migration)
		const release = await repository.getMigrationRelease()
		const releaseDocs = await repository.getDocuments({
			language: docs.french.lang,
			statuses: [`release:${release.id}`],
		})
		assertContainsDocumentWithUID(releaseDocs, docs.default.type, doc.document.uid)
	})

	test("supports alternate lang", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const baseDoc = await repository.createDocument(docs.default.type)
		const doc = migration.createDocument(
			{
				uid: crypto.randomUUID(),
				type: baseDoc.type,
				lang: docs.french.lang,
				data: {},
			},
			"title",
			{ masterLanguageDocument: baseDoc },
		)
		await writeClient.migrate(migration)
		const release = await repository.getMigrationRelease()
		const releaseDocs = await repository.getDocuments({
			language: docs.french.lang,
			statuses: [`release:${release.id}`],
		})
		const releaseDoc = releaseDocs.results.find((result) => result.id === doc.document.id)!
		const localizedDocs = await repository.getDocuments({
			groupLangIds: [releaseDoc.group_lang_id],
		})
		assertContainsDocument(localizedDocs, baseDoc.id)
		assertContainsDocument(localizedDocs, doc.document.id!)
	})

	test("throws when an updated document does not exist", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		migration.updateDocument({ ...docs.default, id: "foo" })
		await assert.rejects(async () => writeClient.migrate(migration), NotFoundError)
	})
})

describe("assets", { concurrency: true }, () => {
	test("supports File", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
		const file = new File([new TextEncoder().encode(svg)], crypto.randomUUID())
		migration.createAsset(file, file.name)
		await writeClient.migrate(migration)
		const asset = await repository.getAsset({ filename: file.name })
		assert.equal(asset.filename, file.name)
	})

	test("supports URL", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const url = new URL(
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100",
		)
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await repository.getAsset({ filename })
		assert.equal(asset.filename, filename)
	})

	test("supports url string", async () => {
		const writeClient = createTestWriteClient()
		const migration = createMigration()
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await repository.getAsset({ filename })
		assert.equal(asset.filename, filename)
	})

	test("supports params", async () => {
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
		const asset = await repository.getAsset({ filename: file.name })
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
		migration.createAsset("https://images.prismic.io/prismic-main/missing.jpg", "filename")
		await assert.rejects(
			async () => writeClient.migrate(migration),
			/could not fetch foreign asset/i,
		)
	})
})

test("supports a reporter", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	const reporter = mock.fn((_event: unknown) => {})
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
	assert.deepEqual(reporter.mock.calls[0].arguments[0], {
		type: "start",
		data: {
			pending: {
				documents: 2,
				assets: 1,
			},
		},
	})
	assert.deepEqual(reporter.mock.calls[1].arguments[0], {
		type: "assets:creating",
		data: {
			asset,
			current: 1,
			remaining: 0,
			total: 1,
		},
	})
	assert.deepEqual(reporter.mock.calls[2].arguments[0], {
		type: "assets:created",
		data: {
			created: 1,
		},
	})
	assert.deepEqual(reporter.mock.calls[3].arguments[0], {
		type: "documents:masterLocale",
		data: {
			masterLocale: "en-us",
		},
	})
	assert.deepEqual(reporter.mock.calls[4].arguments[0], {
		type: "documents:creating",
		data: {
			document: newDoc,
			current: 1,
			remaining: 0,
			total: 1,
		},
	})
	assert.deepEqual(reporter.mock.calls[5].arguments[0], {
		type: "documents:created",
		data: {
			created: 1,
		},
	})
	assert.deepEqual(reporter.mock.calls[6].arguments[0], {
		type: "documents:updating",
		data: {
			document: newDoc,
			current: 1,
			remaining: 1,
			total: 2,
		},
	})
	assert.deepEqual(reporter.mock.calls[7].arguments[0], {
		type: "documents:updating",
		data: {
			document: existingDoc,
			current: 2,
			remaining: 0,
			total: 2,
		},
	})
	assert.deepEqual(reporter.mock.calls[8].arguments[0], {
		type: "documents:updated",
		data: {
			updated: 2,
		},
	})
	assert.deepEqual(reporter.mock.calls[9].arguments[0], {
		type: "end",
		data: {
			migrated: {
				documents: 2,
				assets: 1,
			},
		},
	})
})

test("includes x-client version header", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	migration.updateDocument(docs.default2)
	await writeClient.migrate(migration)
	assertFetchedWithHeaders(writeClient, {
		"x-client": `prismicio-client/${pkg.version}`,
	})
})

test("throws if using an invalid token", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	writeClient.writeToken = "invalid"
	migration.updateDocument(docs.default2)
	await assert.rejects(async () => writeClient.migrate(migration), ForbiddenError)
})

test("supports fetch options", async () => {
	const writeClient = createTestWriteClient()
	const migration = createMigration()
	migration.updateDocument(docs.default)
	await writeClient.migrate(migration, {
		fetchOptions: { headers: { foo: "bar" } },
	})
	assertFetchedWithHeaders(writeClient, {
		foo: "bar",
	})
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
