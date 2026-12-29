import type { CustomTypeModelFieldType } from "./types.js"

/**
 * A geopoint custom type field.
 *
 * More details: {@link https://prismic.io/docs/geopoint}
 */
export interface CustomTypeModelGeoPointField {
	type: typeof CustomTypeModelFieldType.GeoPoint
	config?: {
		label?: string | null
	}
}
