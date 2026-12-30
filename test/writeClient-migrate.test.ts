import { describe, vi } from "vitest"

import { version } from "../package.json"
import { ForbiddenError, NotFoundError } from "../src"
import type { Fixtures } from "./it"
import { it } from "./it"

// The Migration API is slow and has low rate limits.
vi.setConfig({ testTimeout: 60000 })

let migrated: ReturnType<typeof migrateDocuments> | undefined
const itMigrated = it.extend<{ migrated: Awaited<ReturnType<typeof migrateDocuments>> }>({
	migrated: async ({ writeClient, migration, docs, repository }, use) => {
		migrated ??= migrateDocuments({ writeClient, migration, docs, repository })
		await use(await migrated)
	},
})

describe("documents", () => {
	itMigrated("creates documents in the migration release", ({ expect, migrated }) => {
		const { releaseDocs, created } = migrated
		expect(releaseDocs).toContainDocumentWithUID(created.document.type, created.document.uid)
	})

	itMigrated("updates documents in the migration release", ({ expect, migrated }) => {
		const { releaseDocs, updated } = migrated
		expect(releaseDocs).toContainDocumentWithUID(updated.document.type, updated.document.uid)
	})

	itMigrated("supports lang", ({ expect, migrated }) => {
		const { frenchReleaseDocs, french } = migrated
		expect(frenchReleaseDocs).toContainDocumentWithUID(french.document.type, french.document.uid)
	})

	itMigrated("supports alternate lang", async ({ expect, migrated, docs }) => {
		const { getTranslations, alternate } = migrated
		const translations = await getTranslations(alternate.document.id)
		expect(translations).toContainDocument(docs.default2.id)
		expect(translations).toContainDocument(alternate.document.id!)
	})

	itMigrated(
		"links translations of documents from another repository",
		async ({ expect, migrated }) => {
			const { getTranslations, created, translation } = migrated
			const translations = await getTranslations(translation.document.id)
			expect(translations).toContainDocument(created.document.id!)
			expect(translations).toContainDocument(translation.document.id!)
		},
	)

	itMigrated("includes x-client version header", ({ expect, migrated }) => {
		const headers = expect.objectContaining({ "x-client": `prismicio-client/${version}` })
		expect(migrated.requests).toContainEqual([
			expect.anything(),
			expect.objectContaining({ headers }),
		])
	})

	itMigrated("supports fetch options", ({ expect, migrated }) => {
		const headers = expect.objectContaining({ foo: "bar" })
		expect(migrated.requests).toContainEqual([
			expect.anything(),
			expect.objectContaining({ headers }),
		])
	})

	it("throws when an updated document does not exist", async ({
		expect,
		writeClient,
		migration,
		docs,
	}) => {
		migration.updateDocument({ ...docs.default, id: "foo" })
		await expect(() => writeClient.migrate(migration)).rejects.toThrow(NotFoundError)
	})
})

describe.concurrent("assets", () => {
	it("supports URL", async ({ expect, writeClient, migration, getAsset }) => {
		const url = new URL(
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100",
		)
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename })
		expect(asset.filename).toBe(filename)
	})

	it("supports url string", async ({ expect, writeClient, migration, getAsset }) => {
		const url =
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=100"
		const filename = crypto.randomUUID()
		migration.createAsset(url, filename)
		await writeClient.migrate(migration)
		const asset = await getAsset({ filename })
		expect(asset.filename).toBe(filename)
	})

	it("supports File with params", async ({ expect, writeClient, migration, getAsset }) => {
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
		expect(asset).toMatchObject({
			filename: file.name,
			alt: "alt",
			credits: "credits",
			notes: "notes",
			tags: expect.arrayContaining([expect.objectContaining({ name: "tag" })]),
		})
	})

	it("throws when a url cannot be fetched", async ({ expect, writeClient, migration }) => {
		vi.mocked(writeClient.fetchFn).mockResolvedValueOnce(new Response(null, { status: 404 }))
		migration.createAsset(
			"https://images.prismic.io/prismic-main/a1307082-512a-4088-bace-30cdae70148e_stairs.jpg?w=101",
			"filename",
		)
		await expect(() => writeClient.migrate(migration)).rejects.toThrow(
			/could not fetch foreign asset/i,
		)
	})
})

it("does not send credentials to the host of a url", async ({ expect, writeClient, migration }) => {
	const url = "https://example.com/image.svg"
	const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/>"
	vi.mocked(writeClient.fetchFn).mockResolvedValueOnce(new Response(svg))
	migration.createAsset(url, crypto.randomUUID())
	await writeClient.migrate(migration, { fetchOptions: { headers: { foo: "bar" } } })
	expect(writeClient.fetchFn).toHaveBeenCalledWith(
		url,
		expect.objectContaining({ headers: { foo: "bar" } }),
	)
})

it("supports a reporter", async ({ expect, writeClient, migration, docs }) => {
	const reporter = vi.fn()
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
	expect(reporter).toHaveBeenNthCalledWith(1, {
		type: "start",
		data: {
			pending: {
				documents: 2,
				assets: 1,
			},
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(2, {
		type: "assets:creating",
		data: {
			asset,
			current: 1,
			remaining: 0,
			total: 1,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(3, {
		type: "assets:created",
		data: {
			created: 1,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(4, {
		type: "documents:masterLocale",
		data: {
			masterLocale: "en-us",
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(5, {
		type: "documents:creating",
		data: {
			document: newDoc,
			current: 1,
			remaining: 0,
			total: 1,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(6, {
		type: "documents:created",
		data: {
			created: 1,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(7, {
		type: "documents:updating",
		data: {
			document: newDoc,
			current: 1,
			remaining: 1,
			total: 2,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(8, {
		type: "documents:updating",
		data: {
			document: existingDoc,
			current: 2,
			remaining: 0,
			total: 2,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(9, {
		type: "documents:updated",
		data: {
			updated: 2,
		},
	})
	expect(reporter).toHaveBeenNthCalledWith(10, {
		type: "end",
		data: {
			migrated: {
				documents: 2,
				assets: 1,
			},
		},
	})
	vi.useRealTimers()
})

it("throws if using an invalid token", async ({ expect, writeClient, migration, docs }) => {
	writeClient.writeToken = "invalid"
	migration.updateDocument(docs.default2)
	await expect(() => writeClient.migrate(migration)).rejects.toThrow(ForbiddenError)
})

it("supports signal", async ({ expect, writeClient, migration, docs }) => {
	migration.updateDocument(docs.default)
	await expect(() =>
		writeClient.migrate(migration, { signal: AbortSignal.abort() }),
	).rejects.toThrow(/aborted/i)
})

// The client waits between writes, so one migration holds every document and tests share it.
async function migrateDocuments({
	writeClient,
	migration,
	docs,
	repository,
}: Pick<Fixtures, "writeClient" | "migration" | "docs" | "repository">) {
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

	await writeClient.migrate(migration, { fetchOptions: { headers: { foo: "bar" } } })

	const requests = [...vi.mocked(writeClient.fetchFn).mock.calls]
	const release = await repository.getMigrationRelease()
	const statuses = [`release:${release.id}`]
	const releaseDocs = await repository.getDocuments({ statuses })
	const frenchReleaseDocs = await repository.getDocuments({ statuses, language: docs.french.lang })
	const getTranslations = async (id: string | undefined) => {
		const { group_lang_id } = frenchReleaseDocs.results.find((result) => result.id === id)!

		return await repository.getDocuments({ groupLangIds: [group_lang_id] })
	}

	return {
		created,
		updated,
		french,
		alternate,
		translation,
		requests,
		releaseDocs,
		frenchReleaseDocs,
		getTranslations,
	}
}
