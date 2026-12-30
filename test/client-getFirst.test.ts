import { vi } from "vitest"

import { it } from "./it"

it("returns single document", async ({ expect, client }) => {
	const res = await client.getFirst()
	expect(res).toMatchObject({ id: expect.any(String) })
})

it("optimizes page size", async ({ expect, client }) => {
	await client.getFirst()
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "1" })
	expect(client).toHaveFetchedContentAPITimes(1)
})

it("allows overriding default pageSize param", async ({ expect, client }) => {
	const res = await client.getFirst({ pageSize: 2 })
	expect(res).toMatchObject({ id: expect.any(String) })
	expect(client).toHaveLastFetchedContentAPI({ pageSize: "2" })
})

it("does not include filters by default", async ({ expect, client }) => {
	await client.getFirst()
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).not.toHaveSearchParam("q")
})

it("does not change the default page size when given a page", async ({ expect, client }) => {
	await client.getFirst({ page: 1 })
	const url = vi.mocked(client.fetchFn).mock.lastCall![0]
	expect(url).toHaveSearchParam("page", "1")
	expect(url).not.toHaveSearchParam("pageSize")
})
