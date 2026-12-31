import type { Ref } from "@prismicio/client"

import { assertType, it } from "./assert.ts"

it("supports basic ref structure", () => {
	assertType<Ref>({
		id: "string",
		ref: "string",
		label: "string",
		isMasterRef: true,
	})
})

it("supports optional scheduledAt property", () => {
	assertType<Ref>({
		id: "string",
		ref: "string",
		label: "string",
		isMasterRef: true,
		scheduledAt: "string",
	})
})
