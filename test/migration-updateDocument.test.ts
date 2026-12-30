import { PrismicMigrationDocument } from "../src"
import { it, mockMigrate } from "./it"

it("returns a migration document", async ({ expect, migration, docs }) => {
	const res = migration.updateDocument(docs.default, "title")
	expect(res).toBeInstanceOf(PrismicMigrationDocument)
	expect(res.document).toBe(docs.default)
	expect(res.originalPrismicDocument).toBe(undefined)
	expect(res.title).toBe("title")
	expect((await mockMigrate(migration)).documents).toStrictEqual([res])
})
