import { version } from "../package.json"
import type { FilledImageFieldImage, Migration } from "../src"
import {
	ForbiddenError,
	InvalidDataError,
	NotFoundError,
	PrismicError,
	createMigration,
} from "../src"
import { it, mockMigrate } from "./it"

// These tests check what a migration sends. The other `writeClient` tests check that Prismic accepts
// it.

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

/** Migrates document data from another repository and returns the data sent to Prismic. */
async function migrateData(migration: Migration, data: Record<string, unknown>) {
	migration.createDocumentFromPrismic({ ...existing, data }, "title")
	const { requests } = await mockMigrate(migration)

	return requests.find(({ name }) => name === "PUT /documents/title-id")!.body.data
}

it("sends a new document before its data", async ({ expect, migration }) => {
	const masterLanguageDocument = migration.updateDocument({ ...existing, id: "master" })
	const data = { foo: "bar" }
	migration.createDocument({ ...pending, data }, "title", { masterLanguageDocument })
	const { requests } = await mockMigrate(migration)
	const headers = {
		"content-type": "application/json",
		"x-client": `prismicio-client/${version}`,
		authorization: "Bearer token",
		repository: "example",
	}
	expect(requests.find(({ name }) => name === "POST /documents")).toMatchObject({
		headers,
		body: { ...pending, title: "title", alternate_language_id: "master", data: {} },
	})
	expect(requests.at(-1)).toMatchObject({
		name: "PUT /documents/title-id",
		headers,
		body: { title: "title", uid: "foo", tags: ["foo"], data },
	})
})

it("sends an updated document", async ({ expect, migration }) => {
	migration.updateDocument(existing, "new title")
	const { requests } = await mockMigrate(migration)
	expect(requests.at(-1)).toMatchObject({
		name: "PUT /documents/id",
		body: { title: "new title", uid: "foo", tags: ["foo"], data: {} },
	})
})

it("creates documents in the master language first", async ({ expect, migration }) => {
	migration.createDocument({ ...pending }, "first")
	migration.createDocument({ ...pending, lang: "fr-fr" }, "french")
	migration.createDocument({ ...pending }, "second")
	const { requests } = await mockMigrate(migration)
	const titles = requests.filter(({ name }) => name === "POST /documents").map((r) => r.body.title)
	expect(titles).toHaveLength(3)
	expect(titles.at(-1)).toBe("french")
})

it("uploads assets from every kind of source", async ({ expect, migration }) => {
	const url = "https://example.com/image.png"
	migration.createAsset(url, "string.png")
	migration.createAsset(new URL(url), "url.png")
	migration.createAsset(new File(["file"], "file.txt", { type: "text/plain" }), "file.txt")
	migration.createAsset("content", "content.txt")
	const { requests } = await mockMigrate(migration)
	const files = requests
		.filter(({ name }) => name === "POST /assets")
		.map(({ body }): File => body.file)
	expect(files.map(({ name, type }) => [name, type])).toStrictEqual([
		["string.png", "image/png"],
		["url.png", "image/png"],
		["file.txt", "text/plain"],
		["content.txt", ""],
	])
	expect(await files[0].text()).toBe("file")
	expect(await files[3].text()).toBe("content")
})

it("sends asset metadata and only creates missing tags", async ({ expect, migration }) => {
	const metadata = { notes: "notes", credits: "credits", alt: "alt" }
	migration.createAsset("content", "a.txt", { ...metadata, tags: ["existing", "new"] })
	const { requests } = await mockMigrate(migration)
	expect(requests.find(({ name }) => name === "POST /assets")!.body).toMatchObject(metadata)
	const headers = { "content-type": "application/json" }
	expect(requests.filter(({ name }) => name === "POST /tags")).toMatchObject([
		{ headers, body: { name: "new" } },
	])
	expect(requests.find(({ name }) => name === "PATCH /assets/a.txt-id")).toMatchObject({
		headers,
		body: { tags: ["existing-id", "new-id"] },
	})
})

it("migrates images with their edits and metadata", async ({ expect, migration }) => {
	const thumbnail = { ...image, id: "thumbnail", url: "https://example.com/id_thumbnail.png" }
	const data = await migrateData(migration, { image: { ...image, thumbnail, empty: {} } })
	const { edit, alt, copyright } = image
	const dimensions = { width: 1, height: 2 }
	expect(data.image).toStrictEqual({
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

it("migrates new images with default values", async ({ expect, migration }) => {
	const image = migration.createAsset("content", "a.png")
	migration.createDocument({ ...pending, data: { image } }, "title")
	const { requests } = await mockMigrate(migration)
	expect(requests.at(-1)!.body.data.image).toStrictEqual({
		id: "a.png-id",
		url: "https://images.prismic.io/example/a.png?auto=format",
		dimensions: { width: 1, height: 2 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
		alt: null,
		copyright: null,
	})
})

it("prefers an image's own alt text", async ({ expect }) => {
	const getAlt = async (alt?: string) => {
		const migration = createMigration()
		migration.createAsset(image)
		const data = await migrateData(migration, { image: { ...image, alt } })

		return data.image.alt
	}
	expect(await getAlt("own")).toBe("own")
	expect(await getAlt()).toBe("alt")
})

it("migrates links with their text and variant", async ({ expect, migration }) => {
	const target = { ...existing, id: "target" }
	migration.createDocumentFromPrismic(target, "target")
	const options = { text: "text", variant: "variant" }
	const data = await migrateData(migration, {
		document: { ...link, id: "target", ...options },
		media: { ...media, ...options },
		web: { link_type: "Web", url: "https://example.com", ...options },
	})
	expect(data).toStrictEqual({
		document: { link_type: "Document", id: "target-id", ...options },
		media: { link_type: "Media", id: "document.pdf-id", ...options },
		web: { link_type: "Web", url: "https://example.com", ...options },
	})
})

it("migrates links to missing documents", async ({ expect, migration }) => {
	const data = await migrateData(migration, {
		broken: { ...link, id: "broken", isBroken: true, text: "text" },
		missing: { ...link, id: "missing", text: "text" },
	})
	// The API needs an ID with 16 characters.
	expect(data.broken).toMatchObject({ link_type: "Document", text: "text" })
	expect(data.broken.id).toHaveLength(16)
	expect(data.missing).toStrictEqual({ link_type: "Any", text: "text" })
})

it("migrates rich text images with their link", async ({ expect, migration }) => {
	const [node] = (
		await migrateData(migration, { richtext: [{ type: "image", ...image, linkTo: media }] })
	).richtext
	expect(node).toMatchObject({
		type: "image",
		id: "image.png-id",
		alt: "alt",
		linkTo: { link_type: "Media", id: "document.pdf-id" },
	})
})

it("sends fetch options with every request", async ({ expect, migration }) => {
	migration.createAsset("https://example.com/image.png", "a.png")
	migration.createAsset(new URL("https://example.com/image.png"), "b.png")
	migration.createDocument({ ...pending }, "title")
	const { signal } = new AbortController()
	const { requests } = await mockMigrate(migration, {
		fetchOptions: { signal, headers: { foo: "bar" } },
	})
	expect(requests.map(({ name }) => name)).toStrictEqual([
		"GET /image.png",
		"POST /assets",
		"GET /image.png",
		"POST /assets",
		"GET /api/v2",
		"POST /documents",
		"PUT /documents/title-id",
	])
	for (const request of requests) {
		expect(request.headers).toMatchObject({ foo: "bar" })
		expect(request.signal).toBe(signal)
	}
})

it.for([
	"POST /assets",
	"GET /tags",
	"POST /tags",
	"PATCH /assets/a.txt-id",
	"POST /documents",
	"PUT /documents/title-id",
])("throws the right error when %s fails", async (name, { expect, migration }) => {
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
		// The Asset API uses `error`. The Migration API uses `message`.
		const response = { [name.includes("documents") ? "message" : "error"]: "foo" }
		const res = await mockMigrate(migration, {
			responses: { [name]: Response.json(response, { status }) },
		}).catch((error) => error)
		expect(res).toBeInstanceOf(PrismicError)
		expect(res.constructor).toBe(error)
		expect(res).toMatchObject({ message: "foo", response })
	}
})
