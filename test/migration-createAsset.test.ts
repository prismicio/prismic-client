import assert from "node:assert/strict"
import { test } from "node:test"

import type { FilledImageFieldImage, FilledLinkToMediaField } from "@prismicio/client"
import { PrismicMigrationAsset, createMigration } from "@prismicio/client"

import type { Asset } from "../dist/types/api/asset/asset.js"

test("creates an asset from a url", async () => {
	const migration = createMigration()
	const file = "https://example.com/foo.jpg"
	const res = migration.createAsset(file, "foo.jpg")
	assert.ok(res instanceof PrismicMigrationAsset)
	assert.partialDeepStrictEqual(res.config, { id: file, file, filename: "foo.jpg" })
	assert.equal(migration._assets.get(file), res)
})

test("creates an asset from a file", async () => {
	const migration = createMigration()
	const file = new File(["data"], "foo.jpg")
	const res = migration.createAsset(file, file.name)
	assert.ok(res instanceof PrismicMigrationAsset)
	assert.partialDeepStrictEqual(res.config, { id: file, file, filename: "foo.jpg" })
	assert.equal(migration._assets.get(file), res)
})

test("creates an asset from an existing asset", async () => {
	const migration = createMigration()
	const asset: Asset = {
		id: "foo",
		url: "https://example.com/foo.jpg",
		created_at: 0,
		last_modified: 0,
		filename: "foo.jpg",
		extension: "jpg",
		size: 1,
		kind: "image",
		width: 1,
		height: 1,
		notes: "notes",
		credits: "credits",
		alt: "alt",
		tags: [
			{
				name: "tag",
				id: "id",
				created_at: 0,
				last_modified: 0,
				uploader_id: "uploader_id",
			},
		],
	}
	const res = migration.createAsset(asset)
	assert.ok(res instanceof PrismicMigrationAsset)
	assert.partialDeepStrictEqual(res.config, {
		id: asset.id,
		file: asset.url,
		filename: asset.filename,
		alt: asset.alt,
		credits: asset.credits,
		notes: asset.notes,
	})
	assert.deepEqual(
		res.config.tags,
		asset.tags?.map(({ name }) => name),
	)
	assert.equal(migration._assets.get(asset.id), res)
})

test("creates an asset from an image field", async () => {
	const migration = createMigration()
	const image: FilledImageFieldImage = {
		id: "foo",
		url: "https://example.com/foo.jpg",
		alt: "alt",
		copyright: "copyright",
		dimensions: { width: 1, height: 1 },
		edit: { x: 0, y: 0, zoom: 1, background: "transparent" },
	}
	const res = migration.createAsset(image)
	assert.ok(res instanceof PrismicMigrationAsset)
	assert.partialDeepStrictEqual(res.config, {
		id: image.id,
		file: image.url,
		filename: image.url.split("/").pop(),
		alt: image.alt,
		credits: image.copyright,
	})
	assert.equal(migration._assets.get(image.id), res)
})

test("creates an asset from a link to media field", async () => {
	const migration = createMigration()
	const link: FilledLinkToMediaField = {
		id: "foo",
		url: "https://example.com/foo.jpg",
		link_type: "Media",
		kind: "image",
		name: "foo.jpg",
		size: "1",
		height: "1",
		width: "1",
	}
	const res = migration.createAsset(link)
	assert.ok(res instanceof PrismicMigrationAsset)
	assert.partialDeepStrictEqual(res.config, {
		id: link.id,
		file: link.url,
		filename: link.name,
	})
	assert.equal(migration._assets.get(link.id), res)
})

test("supports alt text", async () => {
	const migration = createMigration()
	const res = migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
		alt: "alt",
	})
	assert.partialDeepStrictEqual(res.config, { alt: "alt" })
})

test("supports tags", async () => {
	const migration = createMigration()
	const res = migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
		tags: ["tag"],
	})
	assert.deepEqual(res.config.tags, ["tag"])
})

test("supports notes", async () => {
	const migration = createMigration()
	const res = migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
		notes: "notes",
	})
	assert.partialDeepStrictEqual(res.config, { notes: "notes" })
})

test("supports credits", async () => {
	const migration = createMigration()
	const res = migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
		credits: "credits",
	})
	assert.partialDeepStrictEqual(res.config, { credits: "credits" })
})

test("throws if notes exceeds 500 characters", async () => {
	const migration = createMigration()
	assert.throws(
		() =>
			migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
				notes: "0".repeat(501),
			}),
		/`notes` must be at most 500 characters/i,
	)
})

test("throws if credits exceeds 500 characters", async () => {
	const migration = createMigration()
	assert.throws(
		() =>
			migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
				credits: "0".repeat(501),
			}),
		/`credits` must be at most 500 characters/i,
	)
})

test("throws if alt exceeds 500 characters", async () => {
	const migration = createMigration()
	assert.throws(
		() =>
			migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
				alt: "0".repeat(501),
			}),
		/`alt` must be at most 500 characters/i,
	)
})

test("throws if tags are too short", async () => {
	const migration = createMigration()
	assert.throws(
		() =>
			migration.createAsset("foo.jpg", "https://example.com/foo.jpg", {
				tags: ["0"],
			}),
		/tags must be at least 3 characters long and 20 characters at most/i,
	)
})

test("throws if tags are too long", async () => {
	const migration = createMigration()
	assert.throws(
		() =>
			migration.createAsset("https://example.com/foo.jpg", "foo.jpg", {
				tags: ["0".repeat(21)],
			}),
		/tags must be at least 3 characters long and 20 characters at most/i,
	)
})

test("adds metadata to existing asset", async () => {
	const migration = createMigration()
	const file = "https://example.com/foo.jpg"
	const filename = "foo.jpg"
	const res = migration.createAsset(file, filename)
	migration.createAsset(file, filename, {
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag"],
	})
	assert.deepEqual(res.config, {
		id: file,
		file,
		filename,
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag"],
	})
})

test("preserves original metadata when adding new metadata", async () => {
	const migration = createMigration()
	const file = "https://example.com/foo.jpg"
	const filename = "foo.jpg"
	const res = migration.createAsset(file, filename, {
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag"],
	})
	migration.createAsset(file, filename, {
		notes: "notes 2",
		alt: "alt 2",
		credits: "credits 2",
		tags: ["tag", "tag 2"],
	})
	assert.deepEqual(res.config, {
		id: file,
		file,
		filename,
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag", "tag 2"],
	})
})

test("preserves metadata when asset created again without metadata", async () => {
	const migration = createMigration()
	const file = "https://example.com/foo.jpg"
	const filename = "foo.jpg"
	const res = migration.createAsset(file, filename, {
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag"],
	})
	migration.createAsset(file, filename)
	assert.deepEqual(res.config, {
		id: file,
		file,
		filename,
		notes: "notes",
		alt: "alt",
		credits: "credits",
		tags: ["tag"],
	})
})
