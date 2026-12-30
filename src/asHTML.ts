import { asLink } from "./helpers.js"
import type { LinkResolverFunction } from "./helpers.js"
import { nodeNames } from "./nodeName.js"
import { serialize } from "./richtext.js"
import type { RichTextMapSerializer } from "./richtext.js"
import type {
	AnyOEmbed,
	OEmbedExtra,
	RTAnyNode,
	RTLinkNode,
	RichTextField,
	RichTextNodeTypes,
} from "./types.js"

type Attributes = Record<string, string | boolean | null | undefined>
type Shorthand = { class?: string } & Attributes
type WithStringChildren<Payload> = Omit<Payload, "children"> & { children: string }

export type HTMLRichTextFunctionSerializer = (
	type: RichTextNodeTypes,
	node: RTAnyNode,
	text: string | undefined,
	children: string,
	key: string,
) => string | null | undefined
export type HTMLRichTextMapSerializer = {
	[P in keyof RichTextMapSerializer<string>]:
		| ((
				payload: WithStringChildren<Parameters<NonNullable<RichTextMapSerializer<string>[P]>>[0]>,
		  ) => string | null | undefined)
		| Shorthand
}
export type HTMLRichTextSerializer = HTMLRichTextMapSerializer | HTMLRichTextFunctionSerializer
/** @deprecated Renamed to `HTMLRichTextMapSerializer`. */
export type HTMLMapSerializer = HTMLRichTextMapSerializer
/** @deprecated Renamed to `HTMLRichTextFunctionSerializer`. */
export type HTMLFunctionSerializer = HTMLRichTextFunctionSerializer

const TAGS: Partial<Record<RichTextNodeTypes, string>> = {
	heading1: "h1",
	heading2: "h2",
	heading3: "h3",
	heading4: "h4",
	heading5: "h5",
	heading6: "h6",
	paragraph: "p",
	strong: "strong",
	em: "em",
	label: "span",
	"list-item": "li",
	"o-list-item": "li",
	"group-list-item": "ul",
	"group-o-list-item": "ol",
}
const ESCAPES: Record<string, string> = {
	'"': "&quot;",
	"&": "&amp;",
	"'": "&#39;",
	"<": "&lt;",
	">": "&gt;",
}
const escapeHTML = (text: string) => String(text).replace(/["&'<>]/g, (match) => ESCAPES[match])

function element(tag: string, node: object, attributes: Attributes, html?: string): string {
	const { direction, data } = node as { direction?: string; data?: { label?: string } }
	const classes = [attributes.class, data?.label].filter(Boolean).join(" ")
	const all: Attributes = {
		...attributes,
		...(direction === "rtl" && { dir: "rtl" }),
		...(data?.label && { class: classes }),
	}
	const pairs = Object.entries(all)
		.filter(([, value]) => value)
		.map(([key, value]) => (value === true ? ` ${key}` : ` ${key}="${escapeHTML(String(value))}"`))
	const open = tag + pairs.join("")
	return html === undefined ? `<${open} />` : `<${open}>${html}</${tag}>`
}

function render(
	node: RTAnyNode,
	html: string,
	linkResolver?: LinkResolverFunction | null,
	extra: Attributes = {},
): string | undefined {
	const link = (data: RTLinkNode["data"], html: string, extra?: Attributes) => {
		const href = data.link_type !== ("Any" as string) && { href: asLink(data, { linkResolver }) }
		const web = data.link_type === "Web" && { target: data.target, rel: "noopener noreferrer" }
		return element("a", { data }, { ...extra, ...href, ...web }, html)
	}
	switch (node.type) {
		case "span":
			return escapeHTML(node.text).replace(/\n/g, "<br />")
		case "preformatted":
			return element("pre", node, extra, escapeHTML(node.text))
		case "hyperlink":
			return link(node.data, html, extra)
		case "embed": {
			const { embed_url, type, provider_name, html } = node.oembed as AnyOEmbed & OEmbedExtra
			const data = {
				"data-oembed": embed_url as string,
				"data-oembed-type": type,
				"data-oembed-provider": provider_name,
			}
			return element("div", node, { ...extra, ...data }, String(html))
		}
		case "image": {
			const { url: src, alt, copyright, linkTo } = node
			const image = element("img", node, { ...extra, src, alt, copyright })
			return `<p class="block-img">${linkTo ? link(linkTo, image) : image}</p>`
		}
	}
	const tag = TAGS[node.type]
	return tag && element(tag, node, extra, html)
}

type AsHTML<Field> = Field extends RichTextField ? string : null
type AsHTMLConfig = {
	linkResolver?: LinkResolverFunction | null
	serializer?: HTMLRichTextSerializer | null
}

/**
 * Converts rich text to HTML.
 *
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#ashtml}
 */
export function asHTML<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	config?: AsHTMLConfig,
): AsHTML<Field>
/**
 * Converts rich text to HTML.
 *
 * @deprecated Use object-style configuration instead.
 * @see {@link https://prismic.io/docs/technical-reference/prismicio-client/v7#ashtml}
 */
export function asHTML<Field extends RichTextField | null | undefined>(
	richTextField: Field,
	...config: [
		linkResolver?: LinkResolverFunction | null,
		serializer?: HTMLRichTextSerializer | null,
	]
): AsHTML<Field>
export function asHTML(
	field: RichTextField | null | undefined,
	config?: AsHTMLConfig | LinkResolverFunction | null,
	tupleSerializer?: HTMLRichTextSerializer | null,
): string | null {
	if (!field) return null
	const { linkResolver, serializer } =
		typeof config === "function" || config == null
			? { linkResolver: config, serializer: tupleSerializer }
			: config
	return serialize<string>(field, (type, node, text, children, key) => {
		const html = children.join("")
		if (typeof serializer === "function") {
			return serializer(type, node, text, html, key) ?? render(node, html, linkResolver)
		}
		const own = serializer?.[(nodeNames[type] ?? type) as "span"]
		if (typeof own !== "function") return render(node, html, linkResolver, own)
		const payload = { type, node, text, children: html, key } as Parameters<typeof own>[0]
		return own(payload) || render(node, html, linkResolver)
	}).join("")
}
