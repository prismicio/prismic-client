import type { Ref, Release } from "@prismicio/client"

import { expectTypeOf, it } from "./assert.ts"

it("is equivalent to Ref", () => {
	expectTypeOf<Release>().toExtend<Ref>()
	expectTypeOf<Ref>().toExtend<Release>()
})
