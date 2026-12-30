import { mapSliceZone } from "@prismicio/client"
import type {
	GroupField,
	KeyTextField,
	SharedSlice,
	SharedSliceVariation,
	SliceZone,
} from "@prismicio/client"

import { expectTypeOf, it } from "./assert.ts"

type Hero = SharedSlice<"hero", SharedSliceVariation<"default", { title: KeyTextField }>>
type Cards = SharedSlice<
	"cards",
	SharedSliceVariation<"default", { items: GroupField<{ title: KeyTextField }> }>
>

it("gives mapped slices a slice type", async () => {
	const zone = [] as unknown as SliceZone<Hero | Cards, "filled">
	const mapped = await mapSliceZone(zone, {
		hero: () => ({ foo: "bar" }),
		cards: () => ({ foo: "bar" }),
	})
	expectTypeOf<(typeof mapped)[number]["slice_type"]>().toExtend<"hero" | "cards">()
	expectTypeOf<(typeof mapped)[number]["foo"]>().toEqualTypeOf<string>()
})
