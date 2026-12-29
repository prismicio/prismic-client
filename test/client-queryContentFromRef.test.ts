import {
	assertFetchedContentAPI,
	assertFetchedContentAPITimes,
	assertLastFetchedContentAPI,
} from "./assert.ts"
import { it } from "./it.ts"

it("supports string ref", async ({ client }) => {
	client.queryContentFromRef("ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

it("supports thunk ref", async ({ client }) => {
	client.queryContentFromRef(() => "ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

it("supports async thunk ref", async ({ client }) => {
	client.queryContentFromRef(async () => "ref")
	await client.get()
	assertFetchedContentAPI(client, { ref: "ref" })
})

it("uses master ref if thunk returns non-string", async ({ client, repository }) => {
	const masterRef = await repository.getMasterRef()
	client.queryContentFromRef(async () => undefined)
	await client.get()
	assertFetchedContentAPITimes(client, 1)
	assertLastFetchedContentAPI(client, { ref: masterRef })
})
