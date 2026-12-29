import type { SharedSliceModelVariation } from "./sharedSliceVariation.js"
import type { CustomTypeModelSliceType } from "./sliceZone.js"

/**
 * A Prismic shared Slice model.
 *
 * More details: {@link https://prismic.io/docs/slice}
 *
 * @typeParam Variation - A variation for the shared Slice.
 */
export interface SharedSliceModel<
	ID extends string = string,
	Variation extends SharedSliceModelVariation = SharedSliceModelVariation,
> {
	type: typeof CustomTypeModelSliceType.SharedSlice
	id: ID
	name: string
	description?: string
	variations: readonly Variation[]
}
