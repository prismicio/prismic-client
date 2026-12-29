import process from "node:process"
import type { Mock } from "node:test"
import { mock } from "node:test"

import type { Client, WriteClient } from "@prismicio/client"
import { createClient, createWriteClient } from "@prismicio/client"

import type { Document } from "./prismic.ts"
import { Repository } from "./prismic.ts"
import type { Context } from "./setup.ts"

export type MockedClient<T extends Client = Client> = T & { fetchFn: Mock<Client["fetchFn"]> }

const context: Context = JSON.parse(process.env.TEST_CONTEXT!)

export const { docs, writeToken, accessToken } = context
export const repository = new Repository(context.repositoryName)
export const { endpoint } = repository
/** A repository for tests that publish the migration release, which other tests also change. */
export const publishRepository = new Repository(context.publishRepositoryName)

export function createTestClient(): MockedClient {
	return mockFetch(
		createClient(endpoint, {
			routes: [
				{ type: docs.default.type, path: "/:uid" },
				{ type: docs.defaultSingle.type, path: "/single" },
			],
		}),
	)
}

export function createTestWriteClient({ name, endpoint } = repository): MockedClient<WriteClient> {
	return mockFetch(createWriteClient(name, { documentAPIEndpoint: endpoint, writeToken }))
}

export function mockFetch<T extends Client>(client: T): MockedClient<T> {
	return Object.assign(client, { fetchFn: mock.fn(client.fetchFn) })
}

/** Replaces the implementation of the next requests, one implementation per request. */
export function queueResponses(client: MockedClient, ...responses: Client["fetchFn"][]): void {
	const { mock } = client.fetchFn
	responses.forEach((response, i) => mock.mockImplementationOnce(response, mock.callCount() + i))
}

export const response = {
	repository: (ref: string): Response =>
		Response.json({ refs: [{ ref, isMasterRef: true }], languages: context.languages }),
	refNotFound: (ref: string): Response =>
		Response.json(
			{ type: "api_notfound_error", message: `Master ref is: ${ref}` },
			{ status: 404 },
		),
	refExpired: (ref: string): Response =>
		Response.json({ message: `Master ref is: ${ref}` }, { status: 410 }),
	search: (results: Partial<Document>[], payload?: { next_page?: string }): Response =>
		Response.json({ results, ...payload }),
}
