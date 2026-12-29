import type { BooleanField } from "@prismicio/client"

import { assertType, it } from "./assert.ts"

it("supports filled values", () => {
	assertType<BooleanField>(true)
	assertType<BooleanField>(false)
})
