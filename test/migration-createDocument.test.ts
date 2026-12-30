import { PrismicMigrationDocument } from "../src"
import { it } from "./it"

it("returns a migration document", async ({ expect, migration }) => {
	const doc = { type: "type", uid: "uid", lang: "lang", data: {} }
	const res = migration.createDocument(doc, "title")
	expect(res).toBeInstanceOf(PrismicMigrationDocument)
	expect(res.document).toBe(doc)
	expect(res.originalPrismicDocument).toBe(undefined)
	expect(res.title).toBe("title")
	expect(migration._documents).toContain(res)
})
