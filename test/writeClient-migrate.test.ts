import assert from "node:assert/strict"
import { describe, mock } from "node:test"

import { ForbiddenError, NotFoundError } from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import {
	assertFetchedWithHeaders,
	assertContainsDocument,
	assertContainsDocumentWithUID,
} from "./assert.ts"
import { it, queueResponses } from "./it.ts"

describe("documents", () => {
	it("creates documents in the migration release", async ({
		writeClient,
		migration,
		docs,
		repository,
	}) => {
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

	it("updates documents in the migration release", async ({
		writeClient,
		migration,
		docs,
		repository,
	}) => {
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

	it("supports lang", async ({ writeClient, migration, docs, repository }) => {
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

	it("supports alternate lang", async ({
		writeClient,
		migration,
		docs,
		repository,
		createDocument,
	}) => {
		const baseDoc = await createDocument(docs.default.type)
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

	it("throws when an updated document does not exist", async ({ writeClient, migration, docs }) => {
		migration.updateDocument({ ...docs.default, id: "foo" })
		await assert.rejects(async () => writeClient.migrate(migration), NotFoundError)
	})
})

describe("assets", { concurrency: true }, () => {
	it("supports File", async ({ writeClient, migration, getAsset }) => {
		const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
		const file = new File([new TextEncoder().encode(svg)], crypto.randomUUID())
		migration.createAsset(file, file.name)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename: file.name })
		assert.equal(asset.filename, file.name)
	})

	it("supports URL", async ({ writeClient, migration, getAsset }) => {
		const url = new URL(
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100",
		)
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename })
		assert.equal(asset.filename, filename)
	})

	it("supports url string", async ({ writeClient, migration, getAsset }) => {
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename })
		assert.equal(asset.filename, filename)
	})

	it("supports params", async ({ writeClient, migration, getAsset }) => {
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

	it("throws when a url cannot be fetched", async ({ writeClient, migration }) => {
		queueResponses(writeClient, async () => new Response(null, { status: 404 }))
		migration.createAsset("https://images.prismic.io/prismic-main/missing.jpg", "filename")
		await assert.rejects(
			async () => writeClient.migrate(migration),
			/could not fetch foreign asset/i,
		)
	})
})

it("supports a reporter", async ({ writeClient, migration, docs }) => {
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

it("includes x-client version header", async ({ writeClient, migration, docs }) => {
	migration.updateDocument(docs.default2)
	await writeClient.migrate(migration)
	assertFetchedWithHeaders(writeClient, {
		"x-client": `prismicio-client/${pkg.version}`,
	})
})

it("throws if using an invalid token", async ({ writeClient, migration, docs }) => {
	writeClient.writeToken = "invalid"
	migration.updateDocument(docs.default2)
	await assert.rejects(async () => writeClient.migrate(migration), ForbiddenError)
})

it("supports fetch options", async ({ writeClient, migration, docs }) => {
	migration.updateDocument(docs.default)
	await writeClient.migrate(migration, {
		fetchOptions: { headers: { foo: "bar" } },
	})
	assertFetchedWithHeaders(writeClient, {
		foo: "bar",
	})
})

it("supports signal", async ({ writeClient, migration, docs }) => {
	migration.updateDocument(docs.default)
	await assert.rejects(
		async () => writeClient.migrate(migration, { signal: AbortSignal.abort() }),
		/aborted/i,
	)
})
