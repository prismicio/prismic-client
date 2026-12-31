import assert from "node:assert/strict"
import { test } from "node:test"

import type { RichTextField } from "@prismicio/client"
import { asTree } from "@prismicio/client/richtext"

const field: RichTextField = [
	{
		type: "paragraph",
		text: "foo bar",
		spans: [{ start: 4, end: 7, type: "strong" }],
	},
	{
		type: "paragraph",
		text: "baz",
		spans: [],
	},
]
const untouchedField = structuredClone(field)

test("converts a rich text field value to a tree", async () => {
	const res = asTree(field)
	assert.deepEqual(res, {
		children: [
			{
				children: [
					{
						children: [],
						key: "1",
						node: {
							spans: [],
							text: "foo ",
							type: "span",
						},
						text: "foo ",
						type: "span",
					},
					{
						children: [
							{
								children: [],
								key: "2",
								node: {
									spans: [],
									text: "bar",
									type: "span",
								},
								text: "bar",
								type: "span",
							},
						],
						key: "3",
						node: {
							end: 7,
							start: 4,
							text: "bar",
							type: "strong",
						},
						text: "bar",
						type: "strong",
					},
				],
				key: "4",
				node: {
					spans: [
						{
							end: 7,
							start: 4,
							type: "strong",
						},
					],
					text: "foo bar",
					type: "paragraph",
				},
				text: "foo bar",
				type: "paragraph",
			},
			{
				children: [
					{
						children: [],
						key: "5",
						node: {
							spans: [],
							text: "baz",
							type: "span",
						},
						text: "baz",
						type: "span",
					},
				],
				key: "6",
				node: {
					spans: [],
					text: "baz",
					type: "paragraph",
				},
				text: "baz",
				type: "paragraph",
			},
		],
		key: "7",
	})
})

test("does not mutate the provided rich text field", async () => {
	// Run it twice to ensure successive runs does not mutate the value.
	asTree(field)
	asTree(field)
	assert.deepEqual(field, untouchedField)
})

test("does not mutate the provided rich text field when spans need sorting and splitting", () => {
	const field: RichTextField = [
		{
			type: "paragraph",
			text: "abcdef",
			spans: [
				{ start: 3, end: 6, type: "em" },
				{ start: 0, end: 4, type: "strong" },
			],
		},
	]
	const untouchedField = structuredClone(field)
	asTree(field)
	assert.deepEqual(field, untouchedField)
})

test("returns the same keys each time a rich text field value is converted", () => {
	assert.deepEqual(asTree(field), asTree(field))
})
