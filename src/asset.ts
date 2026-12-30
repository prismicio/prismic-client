export type AssetTag = {
	id: string
	name: string
	created_at: number
	last_modified: number
	uploader_id?: string
	count?: number
}
export type Asset = {
	id: string
	url: string
	created_at: number
	last_modified: number
	filename: string
	extension: string
	size: number
	kind: "audio" | "document" | "image" | "video"
	width?: number
	height?: number
	notes?: string
	credits?: string
	alt?: string
	tags?: AssetTag[]
	origin_url?: string
	uploader_id?: string
	search_highlight?: {
		filename?: string[]
		notes?: string[]
		credits?: string[]
		alt?: string[]
	}
}

export const pickText = (link: object): { text?: unknown; variant?: unknown } => ({
	...("text" in link && { text: link.text }),
	...("variant" in link && { variant: link.variant }),
})
