import type { CustomTypeModelBooleanField } from "@prismicio/client"
import type { BooleanField } from "@prismicio/types-internal/lib/customtypes"

import { assertType, expectTypeOf, it } from "./assert.ts"

it("supports basic model", () => {
	assertType<CustomTypeModelBooleanField>({
		type: "Boolean",
	})
})

it("supports config", () => {
	assertType<CustomTypeModelBooleanField>({
		type: "Boolean",
		config: {
			label: "string",
		},
	})
})

it("has a config that extends a record", () => {
	expectTypeOf<NonNullable<CustomTypeModelBooleanField["config"]>>().toExtend<
		Record<string, unknown>
	>()
})

it("does not support a placeholder", () => {
	assertType<CustomTypeModelBooleanField>({
		type: "Boolean",
		config: {
			// @ts-expect-error - Does not support a placeholder.
			placeholder: "string",
		},
	})
})

it("is compatible with @prismicio/types-internal", () => {
	expectTypeOf<CustomTypeModelBooleanField>().toExtend<BooleanField>()
	expectTypeOf<BooleanField>().toExtend<CustomTypeModelBooleanField>()
})
