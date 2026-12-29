import type { CustomTypeModelSharedSlice } from "@prismicio/client"
import type { SharedSliceRef } from "@prismicio/types-internal/lib/customtypes"

import { assertType, expectTypeOf, it } from "./assert.ts"

it("supports basic model", () => {
	assertType<CustomTypeModelSharedSlice>({
		type: "SharedSlice",
	})
})

it("is compatible with @prismicio/types-internal", () => {
	expectTypeOf<CustomTypeModelSharedSlice>().toExtend<SharedSliceRef>()
	expectTypeOf<SharedSliceRef>().toExtend<CustomTypeModelSharedSlice>()
})
