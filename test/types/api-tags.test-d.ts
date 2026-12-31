import type { Tags } from "@prismicio/client"

import { assertType, it } from "./assert.ts"

it("supports basic tags", () => {
	assertType<Tags>(["string"])
})

it("supports empty lists", () => {
	assertType<Tags>([])
})

it("supports custom tag enum-like (string union)", () => {
	assertType<Tags<"foo" | "bar">>(["foo", "bar"])
	assertType<Tags<"foo" | "bar">>([
		// @ts-expect-error - Only given tags are valid.
		"string",
	])
})
