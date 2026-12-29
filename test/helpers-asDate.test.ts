import assert from "node:assert/strict"

import { asDate } from "@prismicio/client"

import { it } from "./it.ts"

it("returns a Date from a date field", async () => {
	const res = asDate("2021-05-12")
	assert.ok(res instanceof Date)
})

it("returns a Date from a timestamp field", async () => {
	const res = asDate("2021-05-11T22:00:00+0000")
	assert.ok(res instanceof Date)
})

it("returns a Date from a document's first_publication_date", async ({ docs }) => {
	const res = asDate(docs.default.first_publication_date)
	assert.deepEqual(res, new Date(docs.default.first_publication_date))
})

it("returns a Date from a document's last_publication_date", async ({ docs }) => {
	const res = asDate(docs.default.last_publication_date)
	assert.deepEqual(res, new Date(docs.default.last_publication_date))
})

it("returns null for null input", async () => {
	const res = asDate(null)
	assert.equal(res, null)
})

it("returns null for undefined input", async () => {
	const res = asDate(undefined)
	assert.equal(res, null)
})
