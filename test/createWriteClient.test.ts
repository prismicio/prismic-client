import { vi } from "vitest"

import { WriteClient, createWriteClient } from "../src"
import { it } from "./it"

it("returns a WriteClient", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", { writeToken })
	expect(res).toBeInstanceOf(WriteClient)
	expect(console.warn).not.toHaveBeenCalled()
})

it("accepts a repository name", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", { writeToken })
	expect(res.repositoryName).toBe("example")
	expect(res.documentAPIEndpoint).toBe("https://example.cdn.prismic.io/api/v2")
})

it("warns if running in a browser-like environment", async ({ expect, writeToken }) => {
	vi.stubGlobal("window", {})
	createWriteClient("example", { writeToken })
	expect(console.warn).toBeCalledWith(expect.stringMatching(/avoid-write-client-in-browser/i))
	vi.unstubAllGlobals()
})

it("supports custom document api endpoint", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		documentAPIEndpoint: "https://example.com",
	})
	expect(res.documentAPIEndpoint).toBe("https://example.com")
})

it("supports custom asset api endpoint", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		assetAPIEndpoint: "https://example.com",
	})
	expect(res.assetAPIEndpoint).toBe("https://example.com/")
})

it("supports custom migration api endpoint", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", {
		writeToken,
		migrationAPIEndpoint: "https://example.com",
	})
	expect(res.migrationAPIEndpoint).toBe("https://example.com/")
})

it("uses the host for the asset and migration api endpoints", async ({ expect, writeToken }) => {
	const res = createWriteClient("example", { writeToken, host: "eu.prismic.io" })
	expect(res.assetAPIEndpoint).toBe("https://asset-api.eu.prismic.io/")
	expect(res.migrationAPIEndpoint).toBe("https://migration.eu.prismic.io/")
	res.host = "marketing-tools-wroom.com"
	expect(res.assetAPIEndpoint).toBe("https://asset-api.marketing-tools-wroom.com/")
	res.host = "wroom.test"
	expect(res.assetAPIEndpoint).toBe("http://asset-api.wroom.test/")
	expect(res.migrationAPIEndpoint).toBe("http://migration.wroom.test/")
})

it("uses prismic.io for the asset and migration api endpoints by default", async ({
	expect,
	writeToken,
}) => {
	const res = createWriteClient("example", { writeToken })
	expect(res.assetAPIEndpoint).toBe("https://asset-api.prismic.io/")
	expect(res.migrationAPIEndpoint).toBe("https://migration.prismic.io/")
})
