import assert from "node:assert/strict"
import { test } from "node:test"

import { asDate } from "@prismicio/client"

import { docs } from "./utils.ts"

test("returns a Date from a date field", () => {
	const res = asDate("2021-05-12")
	assert.equal(res.toISOString(), "2021-05-12T00:00:00.000Z")
})

test("returns a Date from a timestamp field", () => {
	const res = asDate("2021-05-11T22:00:00+0000")
	assert.equal(res.toISOString(), "2021-05-11T22:00:00.000Z")
})

test("returns a Date from a document's first_publication_date", () => {
	const res = asDate(docs.default.first_publication_date)
	assert.deepEqual(res, new Date(docs.default.first_publication_date))
})

test("returns a Date from a document's last_publication_date", () => {
	const res = asDate(docs.default.last_publication_date)
	assert.deepEqual(res, new Date(docs.default.last_publication_date))
})

test("returns null for null and undefined input", () => {
	const res = asDate(null)
	assert.equal(res, null)
	assert.equal(asDate(undefined), null)
})
