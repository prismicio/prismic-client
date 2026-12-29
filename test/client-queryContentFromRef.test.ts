import { test } from "node:test"

import {
	assertFetchedContentAPI,
	assertFetchedContentAPITimes,
	assertLastFetchedContentAPI,
} from "./assert.ts"
import { createTestClient, repository } from "./utils.ts"

test("supports string ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef("ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

test("supports thunk ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef(() => "ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

test("supports async thunk ref", async () => {
	const client = createTestClient()
	client.queryContentFromRef(async () => "ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

test("uses master ref if thunk returns non-string", async () => {
	const client = createTestClient()
	const masterRef = await repository.getMasterRef()
	client.queryContentFromRef(async () => undefined)
	await client.get()
	assertFetchedContentAPITimes(client, 1)
	assertLastFetchedContentAPI(client, { ref: masterRef })
})
