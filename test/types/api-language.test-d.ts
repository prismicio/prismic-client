import type { Language } from "@prismicio/client"

import { assertType, it } from "./assert.ts"

it("supports basic language structure", () => {
	assertType<Language>({
		id: "string",
		name: "string",
		is_master: true,
	})
})
