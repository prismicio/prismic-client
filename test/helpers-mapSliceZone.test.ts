import assert from "node:assert/strict"
import { mock, test } from "node:test"

import type { SharedSlice, Slice } from "@prismicio/client"
import { mapSliceZone } from "@prismicio/client"

const slice1: SharedSlice = {
	id: "id1",
	slice_type: "type1",
	slice_label: null,
	version: "v1",
	variation: "variation",
	primary: {},
	items: [],
}
const slice2: Slice = {
	id: "id2",
	slice_type: "type2",
	slice_label: "",
	primary: {},
	items: [],
}
const slices = [slice1, slice2]

test("maps a slice zone", async () => {
	const res = await mapSliceZone(slices, {
		type1: () => ({ foo: "bar" }),
		type2: async () => ({ baz: "qux" }),
	})
	assert.deepEqual(res, [
		{
			__mapped: true,
			id: slices[0].id,
			slice_type: slices[0].slice_type,
			foo: "bar",
		},
		{
			__mapped: true,
			id: slices[1].id,
			slice_type: slices[1].slice_type,
			baz: "qux",
		},
	])
})

test("supports mapping functions that return undefined", async () => {
	const res = await mapSliceZone(slices, {
		type1: () => undefined,
		type2: () => undefined,
	})
	assert.deepEqual(res, [
		{
			__mapped: true,
			id: slices[0].id,
			slice_type: slices[0].slice_type,
		},
		{
			__mapped: true,
			id: slices[1].id,
			slice_type: slices[1].slice_type,
		},
	])
})

test("supports overriding id and slice_type", async () => {
	const res = await mapSliceZone(slices, {
		type1: () => ({ id: "foo", slice_type: "bar" }),
		type2: () => ({ id: "baz", slice_type: "qux" }),
	})

	assert.deepEqual(res, [
		{ __mapped: true, id: "foo", slice_type: "bar" },
		{ __mapped: true, id: "baz", slice_type: "qux" },
	])
})

test("provides slice data to mapping functions", async () => {
	const mapper1 = mock.fn()
	const mapper2 = mock.fn()

	await mapSliceZone(slices, {
		type1: mapper1,
		type2: mapper2,
	})
	assert.deepEqual(mapper1.mock.calls[0].arguments, [
		{
			context: undefined,
			index: 0,
			slice: slice1,
			slices,
		},
	])
	assert.deepEqual(mapper2.mock.calls[0].arguments, [
		{
			context: undefined,
			index: 1,
			slice: slice2,
			slices,
		},
	])
})

test("supports context", async () => {
	const context = { foo: "bar" }
	const mapper1 = mock.fn()
	const mapper2 = mock.fn()
	await mapSliceZone(
		slices,
		{
			type1: mapper1,
			type2: mapper2,
		},
		context,
	)
	assert.deepEqual(mapper1.mock.calls[0].arguments, [
		{
			context,
			index: 0,
			slice: slice1,
			slices: slices,
		},
	])
	assert.deepEqual(mapper2.mock.calls[0].arguments, [
		{
			context,
			index: 1,
			slice: slice2,
			slices: slices,
		},
	])
})

test("supports lazy-loaded mapping functions", async () => {
	const res = await mapSliceZone(slices, {
		type1: async () => ({ default: () => ({ foo: "bar" }) }),
		type2: async () => () => ({ baz: "qux" }),
	})
	assert.deepEqual(res, [
		{
			__mapped: true,
			id: slices[0].id,
			slice_type: slices[0].slice_type,
			foo: "bar",
		},
		{
			__mapped: true,
			id: slices[1].id,
			slice_type: slices[1].slice_type,
			baz: "qux",
		},
	])
})

test("does not treat a mapped default property as a lazy-loaded function", async () => {
	const res = await mapSliceZone([slice1], { type1: ({ slice }) => ({ default: slice.id }) })
	assert.equal(res.length, 1)
	assert.partialDeepStrictEqual(res, [{ __mapped: true, default: slice1.id }])
})

test("skips slices without mapping function", async () => {
	const res = await mapSliceZone(slices, {
		type1: () => ({ foo: "bar" }),
	})

	assert.deepEqual(res, [
		{
			__mapped: true,
			id: slices[0].id,
			slice_type: slices[0].slice_type,
			foo: "bar",
		},
		slice2,
	])
})

test("supports GraphQL slice zones", async () => {
	const slices = [
		{ type: "foo", foo: "bar" },
		{ type: "bar", bar: "baz" },
	]
	const res = await mapSliceZone(slices, {
		foo: () => ({ abc: "abc" }),
		bar: () => ({ def: "def" }),
	})
	assert.deepEqual(res, [
		{ __mapped: true, type: "foo", abc: "abc" },
		{ __mapped: true, type: "bar", def: "def" },
	])
})

test("throws when a lazy-loaded module does not contain a mapping function", async () => {
	const type1 = async () => ({ default: { default: () => ({ foo: "bar" }) } })
	await assert.rejects(mapSliceZone([slice1], { type1: type1 as never }), TypeError)
})
