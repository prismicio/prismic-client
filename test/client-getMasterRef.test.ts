import { PrismicError } from "../src"
import { it, mockResponses } from "./it"

it("returns master ref", async ({ expect, client, masterRef }) => {
	const res = await client.getMasterRef()
	expect(res).toMatchObject({ ref: masterRef })
})

it("throws if there is no master ref", async ({ expect, client }) => {
	mockResponses(client, { repository: Response.json({ refs: [] }) })
	const res = client.getMasterRef()
	await expect(res).rejects.toThrow(PrismicError)
	await expect(res).rejects.toThrow(/master ref could not be found/i)
})
