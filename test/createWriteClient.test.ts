import assert from "node:assert/strict"

import { WriteClient, createWriteClient } from "@prismicio/client"

import { warned } from "./assert.ts"
import { it } from "./it.ts"

it("returns a WriteClient", async ({ writeToken }) => {
	const res = createWriteClient("example", { writeToken })
	assert.ok(res instanceof WriteClient)
})

it("accepts a repository name", async ({ writeToken }) => {
	const res = createWriteClient("example", { writeToken })
	assert.equal(res.repositoryName, "example")
	assert.equal(res.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

it("warns if running in a browser-like environment", async ({ writeToken, stub, warn }) => {
	stub(globalThis, "window", {})
	createWriteClient("example", { writeToken })
	assert.ok(warned(warn, /avoid-write-client-in-browser/i))
})

it("supports custom document api endpoint", async ({ writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		documentAPIEndpoint: "https://example.com",
	})
	assert.equal(res.documentAPIEndpoint, "https://example.com")
})

it("supports custom asset api endpoint", async ({ writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		assetAPIEndpoint: "https://example.com",
	})
	assert.equal(res.assetAPIEndpoint, "https://example.com/")
})

it("supports custom migration api endpoint", async ({ writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		migrationAPIEndpoint: "https://example.com",
	})
	assert.equal(res.migrationAPIEndpoint, "https://example.com/")
})

it("uses the host for the asset and migration api endpoints", async ({ writeToken }) => {
	const res = createWriteClient("example", { writeToken, host: "eu.prismic.io" })
	assert.equal(res.assetAPIEndpoint, "https://asset-api.eu.prismic.io/")
	assert.equal(res.migrationAPIEndpoint, "https://migration.eu.prismic.io/")
	res.host = "marketing-tools-wroom.com"
	assert.equal(res.assetAPIEndpoint, "https://asset-api.marketing-tools-wroom.com/")
	res.host = "wroom.test"
	assert.equal(res.assetAPIEndpoint, "http://asset-api.wroom.test/")
	assert.equal(res.migrationAPIEndpoint, "http://migration.wroom.test/")
})

it("uses prismic.io for the asset and migration api endpoints by default", async ({
	writeToken,
}) => {
	const res = createWriteClient("example", { writeToken })
	assert.equal(res.assetAPIEndpoint, "https://asset-api.prismic.io/")
	assert.equal(res.migrationAPIEndpoint, "https://migration.prismic.io/")
})
