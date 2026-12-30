import assert from "node:assert/strict"
import { test } from "node:test"

import { ForbiddenError, NotFoundError, RepositoryNotFoundError } from "@prismicio/client"

import {
	accessToken,
	createTestClient,
	endpoint,
	getRepositoryRequests,
	mockResponses,
} from "./utils.ts"

test("returns repository metadata", async () => {
	const client = createTestClient()
	const res = await client.getRepository()
	assert.ok(Array.isArray(res.refs))
})

test("supports an explicit access token", async () => {
	const client = createTestClient()
	await client.getRepository({ accessToken })
	assert.equal(getRepositoryRequests(client).at(-1)?.get("access_token"), accessToken)
})

test("throws ForbiddenError on 401", async () => {
	const client = createTestClient()
	const response = { message: "invalid token" }
	mockResponses(client, { repository: Response.json(response, { status: 401 }) })
	const res = await client.getRepository().catch((error) => error)
	assert.ok(res instanceof ForbiddenError)
	assert.equal(res.message, "invalid token")
	assert.equal(res.url, endpoint)
	assert.deepEqual(res.response, response)
})

test("throws RepositoryNotFoundError on 404", async () => {
	const client = createTestClient()
	mockResponses(client, { repository: Response.json({}, { status: 404 }) })
	const res = await client.getRepository().catch((error) => error)
	assert.ok(res instanceof RepositoryNotFoundError)
	assert.ok(res instanceof NotFoundError)
	assert.ok(res.message.includes(endpoint))
	assert.equal(res.url, endpoint)
})
