import { RichTextNodeType } from "./types.js"
export const nodeNames: Record<string, string> = Object.fromEntries(
	Object.entries(RichTextNodeType).map(([name, type]) => [type, name]),
)
