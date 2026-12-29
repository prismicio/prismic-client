import assert from "node:assert/strict"
import { test } from "node:test"

import { ForbiddenError, NotFoundError, PrismicError, createMigration } from "@prismicio/client"

import { createTestWriteClient, publishRepositoryName, queueResponses } from "./utils.ts"

test("does not throttle the first request", async () => {
	const writeClient = createTestWriteClient()
	queueResponses(writeClient, async () => Response.json({ totalItems: 0 }, { status: 202 }))
	const start = performance.now()
	await writeClient.publishMigrationRelease()
	const elapsed = performance.now() - start
	assert.ok(elapsed < 400, `${elapsed}`)
})

test("publishes the migration release and returns the total", async () => {
	const migration = createMigration()
	const writeClient = createTestWriteClient(publishRepositoryName)
	migration.createDocument(
		{
			type: "page",
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await writeClient.migrate(migration)
	const result = await writeClient.publishMigrationRelease()
	assert.deepEqual(result, { totalItems: 1 })
})

test("throws if using an invalid token", async () => {
	const writeClient = createTestWriteClient()
	writeClient.writeToken = "invalid"
	await assert.rejects(async () => writeClient.publishMigrationRelease(), ForbiddenError)
})

test("throws a NotFoundError on a 404 response", async () => {
	const writeClient = createTestWriteClient()
	queueResponses(writeClient, async () => Response.json({ message: "not found" }, { status: 404 }))
	await assert.rejects(async () => writeClient.publishMigrationRelease(), NotFoundError)
})

test("throws a PrismicError on a 500 response", async () => {
	const writeClient = createTestWriteClient()
	queueResponses(writeClient, async () =>
		Response.json({ message: "server error" }, { status: 500 }),
	)
	await assert.rejects(async () => writeClient.publishMigrationRelease(), PrismicError)
})

test("supports fetch options", async () => {
	const migration = createMigration()
	const writeClient = createTestWriteClient(publishRepositoryName)
	migration.createDocument(
		{
			type: "page",
			lang: "en-us",
			uid: crypto.randomUUID(),
			data: {},
		},
		"title",
	)
	await writeClient.migrate(migration)
	await writeClient.publishMigrationRelease({
		fetchOptions: { headers: { foo: "bar" } },
	})
	assert.ok(
		writeClient.fetchFn.mock.calls.some(
			(call) => new Headers(call.arguments[1]?.headers).get("foo") === "bar",
		),
	)
})

test("supports signal", async () => {
	const writeClient = createTestWriteClient()
	await assert.rejects(
		async () => writeClient.publishMigrationRelease({ signal: AbortSignal.abort() }),
		/aborted/i,
	)
})
