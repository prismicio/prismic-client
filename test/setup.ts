import process from "node:process"

import type { Ref } from "@prismicio/client"
import type { CustomType } from "@prismicio/types-internal/lib/customtypes"

import type { Document, Repository } from "./prismic.ts"
import { createRepository, getWriteToken } from "./prismic.ts"

export type Context = {
	repositoryName: string
	languages: unknown[]
	writeToken: string
	accessToken: string
	release: Ref
	docs: {
		default: Document & { uid: string }
		default2: Document & { uid: string }
		default3: Document & { uid: string }
		default4: Document & { uid: string }
		defaultSingle: Document & { uid: null }
		french: Document & { uid: string }
		french2: Document & { uid: string }
		frenchSingle: Document & { uid: null }
	}
}

export const model: CustomType = {
	id: "page",
	status: true,
	label: "Page",
	format: "page",
	repeatable: true,
	json: {
		Main: {
			uid: {
				type: "UID",
			},
			link: {
				type: "Link",
				config: { allowText: true },
			},
			var_link: {
				type: "Link",
				config: { variants: ["foo"] },
			},
			image: {
				type: "Image",
				config: { thumbnails: [{ name: "square" }] },
			},
			richtext: {
				type: "StructuredText",
				config: { multi: "paragraph,image,hyperlink" },
			},
		},
	},
}
export const singleModel: CustomType = {
	id: "single",
	status: true,
	label: "Single",
	format: "custom",
	repeatable: false,
	json: { Main: {} },
}

/** Creates the test repository, and returns a function that deletes it. */
export default async function setup(): Promise<() => Promise<void>> {
	const repository = await createRepository([model, singleModel])
	try {
		process.env.TEST_CONTEXT = JSON.stringify(await createContext(repository))
	} catch (error) {
		await repository.delete()
		throw error
	}
	return () => repository.delete()
}

async function createContext(repository: Repository): Promise<Context> {
	const [{ languages }, writeToken, accessToken, initRelease, testRelease] = await Promise.all([
		repository.getMetadata(),
		getWriteToken(),
		repository.createAccessToken(),
		repository.createRelease("init"),
		repository.createRelease("test"),
	])

	const createDocument = (type: CustomType, tags: string[] = [], locale = "en-us") =>
		repository.createDocument(
			type.id,
			{ tags, locale, release_id: initRelease.id },
			accessToken,
		) as Promise<Document & { uid: never }>
	const [default1, default2, default3, default4, defaultSingle, french, french2, frenchSingle] =
		await Promise.all([
			createDocument(model, ["foo"]),
			createDocument(model, ["bar"]),
			createDocument(model, ["foo", "bar"]),
			createDocument(model, ["foo", "bar"]),
			createDocument(singleModel),
			createDocument(model, ["foo"], "fr-fr"),
			createDocument(model, ["bar"], "fr-fr"),
			createDocument(singleModel, [], "fr-fr"),
		])
	await repository.publishRelease(initRelease.id)

	const refs = await repository.getRefs(accessToken)
	return {
		repositoryName: repository.name,
		languages,
		writeToken,
		accessToken,
		release: refs.find((ref) => ref.id === testRelease.id)!,
		docs: {
			default: default1,
			default2,
			default3,
			default4,
			defaultSingle,
			french,
			french2,
			frenchSingle,
		},
	}
}
