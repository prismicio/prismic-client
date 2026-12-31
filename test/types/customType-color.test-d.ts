import type { CustomTypeModelColorField } from "@prismicio/client"
import type { Color } from "@prismicio/types-internal/lib/customtypes"

import { assertType, expectTypeOf, it } from "./assert.ts"

it("supports basic model", () => {
	assertType<CustomTypeModelColorField>({
		type: "Color",
	})
})

it("supports config", () => {
	assertType<CustomTypeModelColorField>({
		type: "Color",
		config: {
			label: "string",
			placeholder: "string",
		},
	})
})

it("is compatible with @prismicio/types-internal", () => {
	expectTypeOf<CustomTypeModelColorField>().toExtend<Color>()
	expectTypeOf<Color>().toExtend<CustomTypeModelColorField>()
})
