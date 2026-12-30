import type { RichTextField } from "@prismicio/client"
import type { asText } from "@prismicio/client/richtext"

import { expectTypeOf, it } from "./assert.ts"

it("accepts a rich text field and a separator", () => {
	expectTypeOf<typeof asText>().toExtend<(field: RichTextField, separator?: string) => string>()
	expectTypeOf<Parameters<typeof asText>>().toEqualTypeOf<
		[richTextField: RichTextField, separator?: string]
	>()
})
