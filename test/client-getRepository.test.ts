import assert from "node:assert/strict"
import { test } from "node:test"

import { ForbiddenError, RepositoryNotFoundError } from "@prismicio/client"

import { assertFetchedRepoTimes, assertLastFetchedRepo } from "./assert.ts"
import { accessToken, createTestClient, queueResponses } from "./utils.ts"

test("returns repository metadata", async () => {
	const client = createTestClient()
	const res = await client.getRepository()
	assert.ok(Array.isArray(res.refs))
})

test("supports an explicit access token", async () => {
	const client = createTestClient()
	await client.getRepository({ accessToken })
	assertLastFetchedRepo(client, { access_token: accessToken })
})

test("throws ForbiddenError on 401", async () => {
	const client = createTestClient()
	queueResponses(client, async () => Response.json({}, { status: 401 }))
	await assert.rejects(async () => client.getRepository(), ForbiddenError)
})

test("throws RepositoryNotFoundError on 404", async () => {
	const client = createTestClient()
	queueResponses(client, async () => Response.json({}, { status: 404 }))
	await assert.rejects(async () => client.getRepository(), RepositoryNotFoundError)
})

test("shares concurrent equivalent network requests", async () => {
	const client = createTestClient()
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getRepository(),
		client.getRepository(),
		client.getRepository({ signal: controller1.signal }),
		client.getRepository({ signal: controller1.signal }),
		client.getRepository({ signal: controller2.signal }),
		client.getRepository({ signal: controller2.signal }),
	])
	await client.getRepository()
	assertFetchedRepoTimes(client, 3)
})
