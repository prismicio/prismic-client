import { ForbiddenError, NotFoundError, RepositoryNotFoundError } from "../src"
import { it, mockResponses } from "./it"

it("returns repository metadata", async ({ expect, client }) => {
	const res = await client.getRepository()
	expect(res).toMatchObject({ refs: expect.any(Array) })
})

it("supports an explicit access token", async ({ expect, client, accessToken }) => {
	await client.getRepository({ accessToken })
	expect(client).toHaveLastFetchedRepo({ access_token: accessToken })
})

it("throws ForbiddenError on 401", async ({ expect, client, endpoint }) => {
	const response = { message: "invalid token" }
	mockResponses(client, { repository: Response.json(response, { status: 401 }) })
	const res = await client.getRepository().catch((error) => error)
	expect(res).toBeInstanceOf(ForbiddenError)
	expect(res).toMatchObject({ message: "invalid token", url: endpoint, response })
})

it("throws RepositoryNotFoundError on 404", async ({ expect, client, endpoint }) => {
	mockResponses(client, { repository: Response.json({}, { status: 404 }) })
	const res = await client.getRepository().catch((error) => error)
	expect(res).toBeInstanceOf(RepositoryNotFoundError)
	expect(res).toBeInstanceOf(NotFoundError)
	expect(res).toMatchObject({ message: expect.stringContaining(endpoint), url: endpoint })
})

it("shares concurrent equivalent network requests", async ({ expect, client }) => {
	const controller1 = new AbortController()
	const controller2 = new AbortController()
	await Promise.all([
		client.getRepository(),
		client.getRepository(),
		client.getRepository({ signal: controller1.signal }),
		client.getRepository({ signal: controller1.signal }),
		client.getRepository({ signal: controller2.signal }),
		client.getRepository({ signal: controller2.signal }),
	])
	await client.getRepository()
	expect(client).toHaveFetchedRepoTimes(3)
})
