import { getNodeName } from "./internal.js"
import { RichTextNodeType } from "./types.js"
import type * as t from "./types.js"

export { RichTextNodeType as Element }

export type RichTextFunctionSerializer<ReturnType> = (
	type: t.RichTextNodeTypes,
	node: t.RTAnyNode,
	text: string | undefined,
	children: ReturnType[],
	key: string,
) => ReturnType | null | undefined
export type RichTextMapSerializerFunction<
	ReturnType,
	Node extends t.RTAnyNode = t.RTAnyNode,
	TextType = string | undefined,
> = (payload: {
	type: Node["type"]
	node: Node
	text: TextType
	children: ReturnType[]
	key: string
}) => ReturnType | null | undefined
type Names = typeof RichTextNodeType
type NodeOf<Type> = Extract<t.RTAnyNode, { type: Type }>
export type RichTextMapSerializer<ReturnType> = {
	[Name in keyof Names]?: RichTextMapSerializerFunction<
		ReturnType,
		NodeOf<Names[Name]>,
		Names[Name] extends t.RTInlineNode["type"] | "span" ? string : undefined
	>
}

interface TreeNode {
	key: string
	type: t.RichTextNodeTypes
	text?: string
	node: t.RTAnyNode
	children: TreeNode[]
}

let lastKey = 0
const nextKey = () => String(++lastKey)
const treeNode = (node: t.RTAnyNode, children: TreeNode[] = []): TreeNode => ({
	key: nextKey(),
	type: node.type,
	text: "text" in node ? node.text : undefined,
	node,
	children,
})
const textNode = (text: string) => treeNode({ type: "span", text, spans: [] })
function nest(
	text: string,
	[span, ...others]: t.RTInlineNode[],
	offset = 0,
	hasLead = span?.start > offset,
): TreeNode[] {
	if (!span) return [textNode(text)]
	const start = span.start - offset
	const end = span.end - offset
	const content = text.slice(start, end)
	const inner = others
		.filter((other) => other.start < span.end || other.end <= span.end)
		.map((other) => ({ ...other, end: Math.min(other.end, span.end) }))
	const rest = others
		.filter((other) => other.end > span.end)
		.map((other) => ({ ...other, start: Math.max(other.start, span.end) }))
	const hasTail = end < text.length
	return [
		...(hasLead ? [textNode(text.slice(0, start))] : []),
		treeNode(
			Object.assign({}, span, { text: content }),
			nest(content, inner.sort(byPosition), span.start),
		),
		...(hasTail || rest.length ? nest(text.slice(end), rest, span.end, hasTail) : []),
	]
}
const byPosition = (a: t.RTInlineNode, b: t.RTInlineNode) => a.start - b.start || b.end - a.end

const LISTS = { "list-item": "group-list-item", "o-list-item": "group-o-list-item" } as const

/** Converts rich text to a tree, for building your own renderer. */
export function asTree(nodes: t.RTNode[]): { key: string; children: TreeNode[] } {
	lastKey = 0
	const blocks: t.RTBlockNode[] = []
	for (const node of nodes) {
		const type = LISTS[node.type as keyof typeof LISTS]
		const last = blocks[blocks.length - 1]
		if (type && last?.type === type) (last.items as t.RTNode[]).push(node)
		else blocks.push(type ? ({ type, items: [node] } as t.RTListNode) : node)
	}
	const toTree = (node: t.RTBlockNode): TreeNode =>
		treeNode(
			node,
			"text" in node
				? nest(node.text, [...node.spans].sort(byPosition))
				: "items" in node
					? node.items.map(toTree)
					: [],
		)
	const children = blocks.map(toTree)
	return { key: nextKey(), children }
}

/** Converts rich text to any format, such as components. */
export function serialize<SerializerReturnType>(
	richTextField: t.RichTextField,
	serializer: RichTextFunctionSerializer<SerializerReturnType>,
): SerializerReturnType[] {
	const walk = (nodes: TreeNode[]): SerializerReturnType[] =>
		nodes
			.map(({ type, node, text, children, key }) =>
				serializer(type, node, text, walk(children), key),
			)
			.filter((result) => result != null)
	return walk(asTree(richTextField).children)
}

/** Converts an object of serializers to a function for `serialize`. */
export const wrapMapSerializer =
	<SerializerReturnType>(
		mapSerializer: RichTextMapSerializer<SerializerReturnType>,
	): RichTextFunctionSerializer<SerializerReturnType> =>
	(type, node, text, children, key) => {
		const name = getNodeName(type) as "span"
		return mapSerializer[name]?.({ type, node, text, children, key } as never)
	}

/** Combines serializers, using the first that returns a result. */
export const composeSerializers =
	<SerializerReturnType>(
		...serializers: (RichTextFunctionSerializer<SerializerReturnType> | undefined)[]
	): RichTextFunctionSerializer<SerializerReturnType> =>
	(...args) => {
		for (const serializer of serializers) {
			const result = serializer?.(...args)
			if (result != null) return result
		}
	}

type AsText<Field> = Field extends t.RichTextField ? string : null

/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends t.RichTextField | null | undefined>(
	richTextField: Field,
	config?: { separator?: string },
): AsText<Field>
/**
 * Converts rich text to plain text, such as for a meta description.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#astext}
 */
export function asText<Field extends t.RichTextField | null | undefined>(
	richTextField: Field,
	...config: [separator?: string]
): AsText<Field>
export function asText(
	field?: t.RichTextField | null,
	config?: { separator?: string } | string,
): string | null {
	const separator = (typeof config === "string" ? config : config?.separator) ?? " "
	if (!field) return null
	let text = ""
	for (const node of field) if ("text" in node) text += (text && separator) + node.text
	return text
}
