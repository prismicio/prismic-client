import type { CustomTypeModelLinkSelectType } from "./link.js"
import type { CustomTypeModelFieldType } from "./types.js"

/**
 * A link to media custom type field.
 *
 * More details: {@link https://prismic.io/docs/media}
 */
export interface CustomTypeModelLinkToMediaField {
	type: typeof CustomTypeModelFieldType.Link
	config?: {
		label?: string | null
		placeholder?: string
		select: typeof CustomTypeModelLinkSelectType.Media
		allowText?: boolean
		variants?: string[]
	}
}
