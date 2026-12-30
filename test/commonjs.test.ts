import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { test } from "node:test"

import * as esm from "@prismicio/client"
import * as esmRichtext from "@prismicio/client/richtext"

import { docs, endpoint } from "./utils.ts"

const require = createRequire(import.meta.url)

test("has the same exports as the ES modules build", () => {
	const types = (module: object) =>
		Object.entries(module)
			.map(([name, value]) => `${name}: ${typeof value}`)
			.sort()
	assert.deepEqual(types(require("@prismicio/client")), types(esm))
	assert.deepEqual(types(require("@prismicio/client/richtext")), types(esmRichtext))
})

test("loads through the main field", () => {
	assert.equal(require(".."), require("@prismicio/client"))
})

test("works with default imports from compiled CommonJS", () => {
	assert.equal(require("@prismicio/client").__esModule, undefined)
	assert.equal(require("@prismicio/client/richtext").__esModule, undefined)
})

test("fetches documents", async () => {
	const { createClient }: typeof esm = require("@prismicio/client")
	const res = await createClient(endpoint).getByID(docs.default.id)
	assert.equal(res.id, docs.default.id)
})
