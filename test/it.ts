import process from "node:process"
import type { Mock, TestContext } from "node:test"
import { mock, test } from "node:test"

import type { Client, Migration, WriteClient } from "@prismicio/client"
import { createClient, createMigration, createWriteClient } from "@prismicio/client"

import type { Asset, Document, DocumentParams } from "./prismic.ts"
import { Repository, createRepository } from "./prismic.ts"
import type { Context } from "./setup.ts"
import { model, singleModel } from "./setup.ts"

export type MockedClient<T extends Client = Client> = T & { fetchFn: Mock<Client["fetchFn"]> }

export type Fixtures = {
	repository: Repository
	endpoint: string
	client: MockedClient
	writeClient: MockedClient<WriteClient>
	createIsolatedWriteClient: () => Promise<MockedClient<WriteClient>>
	writeToken: string
	accessToken: string
	migration: Migration
	response: {
		repository: (masterRef: string) => Response
		refNotFound: (newRef: string) => Response
		refExpired: (newRef: string) => Response
		search: (results: Partial<Document>[], payload?: { next_page?: string }) => Response
	}
	docs: Context["docs"]
	createDocument: (type: string, params?: DocumentParams) => Promise<Document>
	getAsset: (params: { id: string } | { filename: string }) => Promise<Asset>
	/** Replaces a property until the end of the test. */
	stub: <T extends object>(target: T, key: PropertyKey, value: unknown) => void
	warn: Mock<typeof console.warn>
	/** Stops the clock. */
	clock: {
		tick: (ms: number) => void
		/** Runs a function with instant timeouts and returns how long it would have waited in ms. */
		measure: (fn: () => Promise<unknown>) => Promise<number>
	}
}

const ATTEMPTS = 2
// Covers every attempt. The Migration API is slow and has low rate limits.
const TIMEOUT = 120_000

const context: Context = JSON.parse(process.env.TEST_CONTEXT!)
const warn = mock.method(console, "warn", () => {})

/** Defines a test. Fixtures are created when the test destructures them. */
export function it(name: string, fn: (fixtures: Fixtures) => void | Promise<void>): void {
	test(name, { timeout: TIMEOUT }, async (t) => {
		for (let attempt = 1; ; attempt++) {
			if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 2000))
			const cleanups: (() => void | Promise<void>)[] = []
			try {
				return await fn(createFixtures(t, cleanups))
			} catch (error) {
				if (attempt === ATTEMPTS) throw error
				t.diagnostic(`Retrying "${name}" after: ${error}`)
			} finally {
				for (const cleanup of cleanups.reverse()) await cleanup()
				t.mock.reset()
			}
		}
	})
}

function createFixtures(t: TestContext, cleanups: (() => void | Promise<void>)[]): Fixtures {
	const repository = new Repository(context.repositoryName)
	const { writeToken, accessToken, docs } = context

	return {
		repository,
		endpoint: repository.endpoint,
		writeToken,
		accessToken,
		docs,
		get client() {
			return mockFetch(
				createClient(repository.endpoint, {
					routes: [
						{ type: docs.default.type, path: "/:uid" },
						{ type: docs.defaultSingle.type, path: "/single" },
					],
				}),
			)
		},
		get writeClient() {
			return mockFetch(
				createWriteClient(repository.name, {
					documentAPIEndpoint: repository.endpoint,
					writeToken,
				}),
			)
		},
		createIsolatedWriteClient: async () => {
			const repository = await createRepository([model, singleModel])
			cleanups.push(() => repository.delete())
			return mockFetch(
				createWriteClient(repository.name, {
					documentAPIEndpoint: repository.endpoint,
					writeToken,
				}),
			)
		},
		migration: createMigration(),
		response: {
			repository: (ref) =>
				Response.json({ refs: [{ ref, isMasterRef: true }], languages: context.languages }),
			refNotFound: (ref) =>
				Response.json(
					{ type: "api_notfound_error", message: `Master ref is: ${ref}` },
					{ status: 404 },
				),
			refExpired: (ref) => Response.json({ message: `Master ref is: ${ref}` }, { status: 410 }),
			search: (results, payload) => Response.json({ results, ...payload }),
		},
		createDocument: (type, params) => repository.createDocument(type, params),
		getAsset: (params) => repository.getAsset(params),
		stub: (target, key, value) => {
			const descriptor = Object.getOwnPropertyDescriptor(target, key)
			cleanups.push(() => {
				Reflect.deleteProperty(target, key)
				if (descriptor) Object.defineProperty(target, key, descriptor)
			})
			Object.defineProperty(target, key, {
				value,
				configurable: true,
				enumerable: true,
				writable: true,
			})
		},
		get warn() {
			warn.mock.resetCalls()
			return warn
		},
		get clock() {
			const { timers } = t.mock
			const offset = Date.now() - performance.now()
			timers.enable({ apis: ["Date"], now: Date.now() })
			t.mock.method(performance, "now", () => Date.now() - offset)
			return {
				tick: (ms: number) => timers.tick(ms),
				measure: async (fn: () => Promise<unknown>) => {
					const start = Date.now()
					const { setTimeout } = globalThis
					// Lets `fetch` set its own connection timeouts for earlier requests.
					await new Promise((resolve) => setTimeout(resolve))
					const instant = t.mock.method(globalThis, "setTimeout", (callback, ms = 0) => {
						timers.tick(ms)
						return setTimeout(callback)
					})
					await fn()
					instant.mock.restore()
					return Date.now() - start
				},
			}
		},
	}
}

export function mockFetch<T extends Client>(client: T): MockedClient<T> {
	return Object.assign(client, { fetchFn: mock.fn(client.fetchFn) })
}

/** Replaces the implementation of the next requests, one implementation per request. */
export function queueResponses(client: MockedClient, ...responses: Client["fetchFn"][]): void {
	const { mock } = client.fetchFn
	responses.forEach((response, i) => mock.mockImplementationOnce(response, mock.callCount() + i))
}
