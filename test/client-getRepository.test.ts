import assert from "node:assert/strict"

import { ForbiddenError, RepositoryNotFoundError } from "@prismicio/client"

import { assertFetchedRepoTimes, assertLastFetchedRepo } from "./assert.ts"
import { it, queueResponses } from "./it.ts"

it("returns repository metadata", async ({ client }) => {
	const res = await client.getRepository()
	assert.ok(Array.isArray(res.refs))
})

it("supports an explicit access token", async ({ client, accessToken }) => {
	await client.getRepository({ accessToken })
	assertLastFetchedRepo(client, { access_token: accessToken })
})

it("throws ForbiddenError on 401", async ({ client }) => {
	queueResponses(client, async () => Response.json({}, { status: 401 }))
	await assert.rejects(async () => client.getRepository(), ForbiddenError)
})

it("throws RepositoryNotFoundError on 404", async ({ client }) => {
	queueResponses(client, async () => Response.json({}, { status: 404 }))
	await assert.rejects(async () => client.getRepository(), RepositoryNotFoundError)
})

it("shares concurrent equivalent network requests", async ({ client }) => {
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
