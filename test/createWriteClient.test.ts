import assert from "node:assert/strict"
import { test } from "node:test"

import { WriteClient, createWriteClient } from "@prismicio/client"

import { writeToken } from "./utils.ts"

test("returns a WriteClient", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	const res = createWriteClient("example", { writeToken })
	assert.ok(res instanceof WriteClient)
	assert.equal(warn.mock.callCount(), 0)
})

test("accepts a repository name", () => {
	const res = createWriteClient("example", { writeToken })
	assert.equal(res.repositoryName, "example")
	assert.equal(res.documentAPIEndpoint, "https://example.cdn.prismic.io/api/v2")
})

test("warns if running in a browser-like environment", (t) => {
	const warn = t.mock.method(console, "warn", () => {})
	Object.assign(globalThis, { window: {} })
	t.after(() => Reflect.deleteProperty(globalThis, "window"))
	createWriteClient("example", { writeToken })
	assert.ok(
		warn.mock.calls.some((call) => /avoid-write-client-in-browser/i.test(call.arguments[0])),
	)
})

test("supports custom document api endpoint", () => {
	const res = createWriteClient("example", {
		writeToken,
		documentAPIEndpoint: "https://example.com",
	})
	assert.equal(res.documentAPIEndpoint, "https://example.com")
})

test("supports custom asset api endpoint", () => {
	const res = createWriteClient("example", {
		writeToken,
		assetAPIEndpoint: "https://example.com",
	})
	assert.equal(res.assetAPIEndpoint, "https://example.com/")
})

test("supports custom migration api endpoint", () => {
	const res = createWriteClient("example", {
		writeToken,
		migrationAPIEndpoint: "https://example.com",
	})
	assert.equal(res.migrationAPIEndpoint, "https://example.com/")
})

test("uses the host for the asset and migration api endpoints", () => {
	const res = createWriteClient("example", { writeToken, host: "eu.prismic.io" })
	assert.equal(res.assetAPIEndpoint, "https://asset-api.eu.prismic.io/")
	assert.equal(res.migrationAPIEndpoint, "https://migration.eu.prismic.io/")
	res.host = "marketing-tools-wroom.com"
	assert.equal(res.assetAPIEndpoint, "https://asset-api.marketing-tools-wroom.com/")
	res.host = "wroom.test"
	assert.equal(res.assetAPIEndpoint, "http://asset-api.wroom.test/")
	assert.equal(res.migrationAPIEndpoint, "http://migration.wroom.test/")
})

test("uses prismic.io for the asset and migration api endpoints by default", () => {
	const res = createWriteClient("example", { writeToken })
	assert.equal(res.assetAPIEndpoint, "https://asset-api.prismic.io/")
	assert.equal(res.migrationAPIEndpoint, "https://migration.prismic.io/")
})
