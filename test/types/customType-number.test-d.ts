import type { CustomTypeModelNumberField } from "@prismicio/client"
import type { Number as NumberField } from "@prismicio/types-internal/lib/customtypes"

import { assertType, expectTypeOf, it } from "./assert.ts"

it("supports basic model", () => {
	assertType<CustomTypeModelNumberField>({
		type: "Number",
	})
})

it("supports config", () => {
	assertType<CustomTypeModelNumberField>({
		type: "Number",
		config: {
			label: "string",
			placeholder: "string",
		},
	})
})

it("is compatible with @prismicio/types-internal", () => {
	expectTypeOf<CustomTypeModelNumberField>().toExtend<NumberField>()
	expectTypeOf<NumberField>().toExtend<CustomTypeModelNumberField>()
})
