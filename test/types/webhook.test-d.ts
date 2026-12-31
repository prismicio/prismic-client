import type { WebhookBody, WebhookBodyAPIUpdate, WebhookBodyTestTrigger } from "@prismicio/client"

import { expectTypeOf, it } from "./assert.ts"

it("supports any webhook body", () => {
	expectTypeOf<WebhookBodyAPIUpdate>().toExtend<WebhookBody>()
	expectTypeOf<WebhookBodyTestTrigger>().toExtend<WebhookBody>()
})
