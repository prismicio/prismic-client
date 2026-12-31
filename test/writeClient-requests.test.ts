import assert from "node:assert/strict"
import { test } from "node:test"

import type { FilledImageFieldImage, Migration } from "@prismicio/client"
import {
	ForbiddenError,
	InvalidDataError,
	NotFoundError,
	PrismicError,
	createMigration,
} from "@prismicio/client"
import pkg from "@prismicio/client/package.json" with { type: "json" }

import { mockMigrate } from "./utils.ts"

const pending = { type: "page", lang: "en-us", uid: "foo", tags: ["foo"], data: {} }
const existing = {
	...pending,
	id: "id",
	url: null,
	href: "",
	slugs: [],
	linked_documents: [],
	first_publication_date: "",
	last_publication_date: "",
	alternate_languages: [],
}
const image: FilledImageFieldImage = {
	id: "image",
	url: "https://example.com/id_image.png?w=100",
	alt: "alt",
	copyright: "copyright",
	dimensions: { width: 10, height: 20 },
	edit: { x: 1, y: 2, zoom: 3, background: "red" },
}
const media = {
	link_type: "Media",
	id: "media",
	url: "https://example.com/id_file.pdf",
	kind: "document",
	name: "document.pdf",
	size: "1",
} as const
const link = { link_type: "Document", type: "page", tags: [], lang: "en-us" } as const

async function migrateData(migration: Migration, data: Record<string, unknown>) {
	migration.createDocumentFromPrismic({ ...existing, data }, "title")
	const { requests } = await mockMigrate(migration)

	return requests.find(({ name }) => name === "PUT /documents/title-id")!.body.data
}

test("sends a new document before its data", async () => {
	const migration = createMigration()
	const masterLanguageDocument = migration.updateDocument({ ...existing, id: "master" })
	const data = { foo: "bar" }
	migration.createDocument({ ...pending, data }, "title", { masterLanguageDocument })
	const { requests } = await mockMigrate(migration)
	const headers = {
		"content-type": "application/json",
		"x-client": `prismicio-client/${pkg.version}`,
		authorization: "Bearer token",
		repository: "example",
	}
	assert.partialDeepStrictEqual(
		requests.find(({ name }) => name === "POST /documents"),
		{
			headers,
			body: { ...pending, title: "title", alternate_language_id: "master", data: {} },
		},
	)
	assert.partialDeepStrictEqual(
		requests.find(({ name }) => name === "PUT /documents/title-id"),
		{
			headers,
			body: { title: "title", uid: "foo", tags: ["foo"], data },
		},
	)
})

test("sends an updated document", async () => {
	const migration = createMigration()
	migration.updateDocument(existing, "new title")
	const { requests } = await mockMigrate(migration)
	assert.partialDeepStrictEqual(
		requests.find(({ name }) => name === "PUT /documents/id"),
		{
			body: { title: "new title", uid: "foo", tags: ["foo"], data: {} },
		},
	)
})

test("creates documents in the master language first", async () => {
	const migration = createMigration()
	migration.createDocument({ ...pending }, "first")
	migration.createDocument({ ...pending, lang: "fr-fr" }, "french")
	migration.createDocument({ ...pending }, "second")
	const { requests } = await mockMigrate(migration)
	const titles = requests.filter(({ name }) => name === "POST /documents").map((r) => r.body.title)
	assert.equal(titles.length, 3)
	assert.equal(titles.at(-1), "french")
})

test("uploads assets from every kind of source", async () => {
	const migration = createMigration()
	const url = "https://example.com/image.png"
	migration.createAsset(url, "string.png")
	migration.createAsset(new URL(url), "url.png")
	migration.createAsset(new File(["file"], "file.txt", { type: "text/plain" }), "file.txt")
	migration.createAsset("content", "content.txt")
	const { requests } = await mockMigrate(migration)
	const files = requests
		.filter(({ name }) => name === "POST /assets")
		.map(({ body }): File => body.file)
	assert.deepEqual(
		files.map(({ name, type }) => [name, type]),
		[
			["string.png", "image/png"],
			["url.png", "image/png"],
			["file.txt", "text/plain"],
			["content.txt", ""],
		],
	)
	assert.equal(await files[0].text(), "file")
	assert.equal(await files[3].text(), "content")
})

test("sends asset metadata and only creates missing tags", async () => {
	const migration = createMigration()
	const metadata = { notes: "notes", credits: "credits", alt: "alt" }
	migration.createAsset("content", "a.txt", { ...metadata, tags: ["existing", "new"] })
	const { requests } = await mockMigrate(migration)
	assert.partialDeepStrictEqual(
		requests.find(({ name }) => name === "POST /assets")!.body,
		metadata,
	)
	const headers = { "content-type": "application/json" }
	const tagRequests = requests.filter(({ name }) => name === "POST /tags")
	assert.equal(tagRequests.length, 1)
	assert.partialDeepStrictEqual(tagRequests, [{ headers, body: { name: "new" } }])
	const updateRequest = requests.find(({ name }) => name === "PATCH /assets/a.txt-id")!
	assert.partialDeepStrictEqual(updateRequest.headers, headers)
	assert.deepEqual(updateRequest.body.tags, ["existing-id", "new-id"])
})

test("migrates images with their edits and metadata", async () => {
	const migration = createMigration()
	const thumbnail = { ...image, id: "thumbnail", url: "https://example.com/id_thumbnail.png" }
	const data = await migrateData(migration, { image: { ...image, thumbnail, empty: {} } })
	const { edit, alt, copyright } = image
	const dimensions = { width: 1, height: 2 }
	assert.deepEqual(data.image, {
		id: "image.png-id",
		url: "https://images.prismic.io/example/image.png?w=100",
		dimensions,
		edit,
		alt,
		copyright,
		thumbnail: {
			id: "thumbnail.png-id",
			url: "https://images.prismic.io/example/thumbnail.png",
			dimensions,
			edit,
			alt,
			copyright,
		},
	})
})

test("migrates new images with default values", async () => {
	const migration = createMigration()
	const image = migration.createAsset("content", "a.png")
	migration.createDocument({ ...pending, data: { image } }, "title")
	const { requests } = await mockMigrate(migration)
	const request = requests.find(({ name }) => name === "PUT /documents/title-id")!
	assert.deepEqual(request.body.data.image, {
		id: "a.png-id",
		url: "https://images.prismic.io/example/a.png?auto=format",
		dimensions: { width: 1, height: 2 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
		alt: null,
		copyright: null,
	})
})

test("prefers an image's own alt text", async () => {
	const getAlt = async (alt?: string) => {
		const migration = createMigration()
		migration.createAsset(image)
		const data = await migrateData(migration, { image: { ...image, alt } })

		return data.image.alt
	}
	assert.equal(await getAlt("own"), "own")
	assert.equal(await getAlt(), "alt")
})

test("migrates links with their text and variant", async () => {
	const migration = createMigration()
	const target = { ...existing, id: "target" }
	migration.createDocumentFromPrismic(target, "target")
	const options = { text: "text", variant: "variant" }
	const data = await migrateData(migration, {
		document: { ...link, id: "target", ...options },
		media: { ...media, ...options },
		web: { link_type: "Web", url: "https://example.com", ...options },
	})
	assert.deepEqual(data, {
		document: { link_type: "Document", id: "target-id", ...options },
		media: { link_type: "Media", id: "document.pdf-id", ...options },
		web: { link_type: "Web", url: "https://example.com", ...options },
	})
})

test("migrates links to missing documents", async () => {
	const migration = createMigration()
	const data = await migrateData(migration, {
		broken: { ...link, id: "broken", isBroken: true, text: "text" },
		missing: { ...link, id: "missing", text: "text" },
	})
	assert.partialDeepStrictEqual(data.broken, { link_type: "Document", text: "text" })
	assert.equal(data.broken.id.length, 16)
	assert.deepEqual(data.missing, { link_type: "Any", text: "text" })
})

test("migrates rich text images with their link", async () => {
	const migration = createMigration()
	const [node] = (
		await migrateData(migration, { richtext: [{ type: "image", ...image, linkTo: media }] })
	).richtext
	assert.partialDeepStrictEqual(node, {
		type: "image",
		id: "image.png-id",
		alt: "alt",
		linkTo: { link_type: "Media", id: "document.pdf-id" },
	})
})

test("sends fetch options with every request", async () => {
	const migration = createMigration()
	migration.createAsset("https://example.com/image.png", "a.png")
	migration.createAsset(new URL("https://example.com/image.png"), "b.png")
	migration.createDocument({ ...pending }, "title")
	const { signal } = new AbortController()
	const { requests } = await mockMigrate(migration, {
		fetchOptions: { signal, headers: { foo: "bar" } },
	})
	assert.deepEqual(
		new Set(requests.map(({ name }) => name)),
		new Set([
			"GET /image.png",
			"POST /assets",
			"GET /api/v2",
			"POST /documents",
			"PUT /documents/title-id",
		]),
	)
	for (const request of requests) {
		assert.partialDeepStrictEqual(request.headers, { foo: "bar" })
		assert.equal(request.signal, signal)
	}
})

for (const name of [
	"POST /assets",
	"GET /tags",
	"POST /tags",
	"PATCH /assets/a.txt-id",
	"POST /documents",
	"PUT /documents/title-id",
]) {
	test(`throws the right error when ${name} fails`, async () => {
		const migration = createMigration()
		migration.createAsset("content", "a.txt", { tags: ["new"] })
		migration.createDocument({ ...pending }, "title")
		for (const [status, error] of [
			[400, InvalidDataError],
			[401, ForbiddenError],
			[403, ForbiddenError],
			[404, NotFoundError],
			[500, PrismicError],
			[503, PrismicError],
		] as const) {
			const response = { [name.includes("documents") ? "message" : "error"]: "foo" }
			const res = await mockMigrate(migration, {
				responses: { [name]: Response.json(response, { status }) },
			}).catch((error) => error)
			assert.ok(res instanceof PrismicError)
			assert.equal(res.constructor, error)
			assert.equal(res.message, "foo")
			assert.deepEqual(res.response, response)
		}
	})
}

test("migrates values that look like documents unchanged", async () => {
	const data = { group: [{ href: "https://example.com", tags: ["foo"], text: "foo" }] }
	assert.deepEqual(await migrateData(createMigration(), data), data)
})
