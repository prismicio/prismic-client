import type {
	AssetApiCreateResponse,
	ContentApiDocument,
	ContentApiRef,
	ContentApiSearchResponse,
	CoreApiDocumentCreationPayload,
	RepositoryManager,
} from "@prismicio/e2e-tests-utils"
import { inject, test, expect, vi } from "vitest"

import type {
	Client,
	Migration,
	PrismicMigrationAsset,
	PrismicMigrationDocument,
	WriteClient,
} from "../src"
import { createClient, createMigration, createWriteClient } from "../src"
import { createDocument, createRepository, repositories } from "./setup.global"

export type Fixtures = {
	repository: RepositoryManager
	isolatedRepository: RepositoryManager
	endpoint: string
	client: Client
	writeClient: WriteClient
	isolatedWriteClient: WriteClient
	writeToken: string
	accessToken: string
	masterRef: string
	release: ContentApiRef
	migration: Migration
	response: {
		repository: (masterRef: string) => Response
		refNotFound: (newRef: string) => Response
		refExpired: (newRef: string) => Response
		search: (
			results: Partial<ContentApiDocument>[],
			payload?: Partial<Omit<ContentApiSearchResponse, "results">>,
		) => Response
	}
	docs: {
		default: ContentApiDocument & { uid: string }
		default2: ContentApiDocument & { uid: string }
		default3: ContentApiDocument & { uid: string }
		default4: ContentApiDocument & { uid: string }
		defaultSingle: ContentApiDocument & { uid: null }
		french: ContentApiDocument & { uid: string }
		french2: ContentApiDocument & { uid: string }
		frenchSingle: ContentApiDocument & { uid: null }
	}
	createDocument: (
		type: string,
		params?: Partial<CoreApiDocumentCreationPayload>,
	) => Promise<ContentApiDocument>
	getAsset: (
		params: { id: string; filename?: never } | { filename: string; id?: never },
	) => Promise<AssetApiCreateResponse>
}

export const it = test.extend<Fixtures>({
	// oxlint-disable-next-line no-empty-pattern
	repository: async ({}, use) => {
		const name = inject("repositoryName")
		const repository = repositories.getRepositoryManager(name)
		await use(repository)
	},
	// oxlint-disable-next-line no-empty-pattern
	isolatedRepository: async ({}, use) => {
		const repository = await createRepository()
		await use(repository)
	},
	endpoint: async ({ repository }, use) => {
		const endpoint = new URL("api/v2/", repository.getBaseCdnURL()).toString()
		await use(endpoint)
	},
	client: async ({ endpoint, docs }, use) => {
		const client = createClient(endpoint, {
			routes: [
				{ type: docs.default.type, path: "/:uid" },
				{ type: docs.defaultSingle.type, path: "/single" },
			],
		})
		vi.spyOn(client, "fetchFn")
		await use(client)
	},
	writeClient: async ({ repository, endpoint, writeToken }, use) => {
		const client = createWriteClient(repository.name, {
			documentAPIEndpoint: endpoint,
			writeToken: writeToken,
		})
		vi.spyOn(client, "fetchFn")
		await use(client)
	},
	isolatedWriteClient: async ({ isolatedRepository, writeToken }, use) => {
		const client = createWriteClient(isolatedRepository.name, {
			documentAPIEndpoint: new URL("api/v2/", isolatedRepository.getBaseCdnURL()).toString(),
			writeToken: writeToken,
		})
		vi.spyOn(client, "fetchFn")
		await use(client)
	},
	// oxlint-disable-next-line no-empty-pattern
	writeToken: async ({}, use) => {
		const token = inject("writeToken")
		await use(token)
	},
	// oxlint-disable-next-line no-empty-pattern
	accessToken: async ({}, use) => {
		const token = inject("accessToken")
		await use(token)
	},
	masterRef: async ({ repository }, use) => {
		const masterRef = await repository.getContentApiClient().getMasterRef()
		await use(masterRef)
	},
	release: async ({ repository, accessToken }, use) => {
		const release = JSON.parse(inject("release"))
		const ref = await repository.getContentApiClient({ accessToken }).getRefByReleaseID(release.id)
		await use({ ...release, ref })
	},
	// oxlint-disable-next-line no-empty-pattern
	migration: async ({}, use) => {
		const migration = createMigration()
		await use(migration)
	},
	// oxlint-disable-next-line no-empty-pattern
	response: async ({}, use) => {
		const { languages } = JSON.parse(inject("repository"))
		await use({
			repository: (masterRef) =>
				Response.json({
					refs: [
						{
							ref: masterRef,
							isMasterRef: true,
						},
					],
					languages,
				}),
			refNotFound: (ref) =>
				Response.json(
					{
						type: "api_notfound_error",
						message: `Master ref is: ${ref}`,
					},
					{ status: 404 },
				),
			refExpired: (ref) =>
				Response.json(
					{
						message: `Master ref is: ${ref}`,
					},
					{ status: 410 },
				),
			search: (results, payload) =>
				Response.json({
					results,
					...payload,
				}),
		})
	},
	// oxlint-disable-next-line no-empty-pattern
	docs: async ({}, use) => {
		const docs = JSON.parse(inject("docs"))
		await use(docs)
	},
	createDocument: async ({ repository }, use) => {
		await use(async (type, params) => {
			return createDocument(repository, type, params)
		})
	},
	getAsset: async ({ repository }, use) => {
		const assetAPIClient = repository.getAssetApiClient()
		await use(async (params) => {
			// Need to wait for new assets to be indexed.
			return await vi.waitFor(async () => {
				const assets = await assetAPIClient.search({ limit: 100 })
				const asset = assets.items.find((item) => {
					return params.filename ? item.filename === params.filename : item.id === params.id
				})
				expect(asset).toBeDefined()

				return asset!
			}, 30000)
		})
	},
})

// Reads the clock as soon as `fn` settles. Unrelated timers, such as keep-alive timers from earlier
// requests, can run after it.
export async function getWaitTime(fn: () => unknown): Promise<number> {
	vi.useFakeTimers()
	const start = performance.now()
	const waitTime = Promise.resolve(fn()).then(() => performance.now() - start)
	await vi.runAllTimersAsync()
	return await waitTime
}

// Runs a migration against a fake API and returns what the client reports it migrated. Use it to
// check the contents of a migration without waiting for real writes.
export async function mockMigrate(
	migration: Migration,
): Promise<{ assets: PrismicMigrationAsset[]; documents: PrismicMigrationDocument[] }> {
	vi.useFakeTimers().setTimerTickMode("nextTimerAsync")
	const client = createWriteClient("example", {
		writeToken: "token",
		fetch: async (url, init) => {
			const isCreated = init?.method === "POST" && !url.endsWith("/assets")

			return Response.json(
				{ id: crypto.randomUUID(), url, languages: [{ id: "en-us" }], items: [] },
				{ status: isCreated ? 201 : 200 },
			)
		},
	})
	const assets: PrismicMigrationAsset[] = []
	const documents: PrismicMigrationDocument[] = []
	await client.migrate(migration, {
		reporter: (event) => {
			if (event.type === "assets:creating") assets.push(event.data.asset)
			if (event.type === "documents:updating") documents.push(event.data.document)
		},
	})

	return { assets, documents }
}
