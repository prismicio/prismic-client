import type { RichTextField } from "./types.js"

type AsText<Field> = Field extends RichTextField ? string : null

/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	config?: { separator?: string },
): AsText<Field>
/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	...config: [separator?: string]
): AsText<Field>
export function asText(
	field?: RichTextField | null,
	config?: { separator?: string } | string,
): string | null {
	const separator = (typeof config === "string" ? config : config?.separator) ?? " "
	if (!field) return null
	let text = ""
	for (const node of field) if ("text" in node) text += (text && separator) + node.text
	return text
}
