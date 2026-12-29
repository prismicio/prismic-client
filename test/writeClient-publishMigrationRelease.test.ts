import assert from "node:assert/strict"

import { ForbiddenError, NotFoundError, PrismicError } from "@prismicio/client"

import { assertFetchedWithHeaders } from "./assert.ts"
import { it, queueResponses } from "./it.ts"
import { model } from "./setup.ts"

it("does not throttle the first request", async ({ writeClient, clock }) => {
	queueResponses(writeClient, async () => Response.json({ totalItems: 0 }, { status: 202 }))
	const elapsed = await clock.measure(() => writeClient.publishMigrationRelease())
	assert.equal(elapsed, 0)
})

it("publishes the migration release and returns the total", async ({
	migration,
	createIsolatedWriteClient,
}) => {
	const isolatedWriteClient = await createIsolatedWriteClient()
	migration.createDocument(
		{
			type: model.id,
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await isolatedWriteClient.migrate(migration)
	const result = await isolatedWriteClient.publishMigrationRelease()
	assert.deepEqual(result, { totalItems: 1 })
})

it("throws if using an invalid token", async ({ writeClient }) => {
	writeClient.writeToken = "invalid"
	await assert.rejects(async () => writeClient.publishMigrationRelease(), ForbiddenError)
})

it("throws a NotFoundError on a 404 response", async ({ writeClient }) => {
	queueResponses(writeClient, async () => Response.json({ message: "not found" }, { status: 404 }))
	await assert.rejects(async () => writeClient.publishMigrationRelease(), NotFoundError)
})

it("throws a PrismicError on a 500 response", async ({ writeClient }) => {
	queueResponses(writeClient, async () =>
		Response.json({ message: "server error" }, { status: 500 }),
	)
	await assert.rejects(async () => writeClient.publishMigrationRelease(), PrismicError)
})

it("supports fetch options", async ({ migration, createIsolatedWriteClient }) => {
	const isolatedWriteClient = await createIsolatedWriteClient()
	migration.createDocument(
		{
			type: model.id,
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await isolatedWriteClient.migrate(migration)
	await isolatedWriteClient.publishMigrationRelease({
		fetchOptions: { headers: { foo: "bar" } },
	})
	assertFetchedWithHeaders(isolatedWriteClient, {
		foo: "bar",
	})
})

it("supports signal", async ({ writeClient }) => {
	await assert.rejects(
		async () => writeClient.publishMigrationRelease({ signal: AbortSignal.abort() }),
		/aborted/i,
	)
})
