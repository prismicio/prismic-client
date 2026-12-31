import type { WebhookBodyTestTrigger } from "@prismicio/client"

import { assertType, it } from "./assert.ts"

it("supports basic test trigger webhook structure", () => {
	assertType<WebhookBodyTestTrigger>({
		type: "test-trigger",
		domain: "string",
		apiUrl: "string",
		secret: "string",
	})
})

it("supports nullable secret", () => {
	assertType<WebhookBodyTestTrigger["secret"]>(null)
})
