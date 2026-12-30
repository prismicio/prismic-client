import { it } from "./it"

it("returns a document with a matching UID", async ({ expect, migration }) => {
	migration.createDocument({ type: "type2", uid: "bar", lang: "lang", data: {} }, "title")
	const doc = migration.createDocument(
		{ type: "type", uid: "foo", lang: "lang", data: {} },
		"title",
	)
	migration.createDocument({ type: "type", uid: "bar", lang: "lang", data: {} }, "title")
	const res = migration.getByUID("type", "foo")
	expect(res).toBe(doc)
	expect(migration.getByUID("type2", "foo")).toBeUndefined()
})

it("returns `undefined` if a document is not found", async ({ expect, migration }) => {
	const res = migration.getByUID("type", "foo")
	expect(res).toBe(undefined)
})
