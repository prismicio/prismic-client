import { PrismicError } from "./errors"
import { isRepositoryName } from "./isRepositoryName"
import { devMsg } from "./lib/devMsg"

/**
 * @deprecated A `host` with a protocol is the URL the toolbar script is loaded from. Use a Prismic
 *   host, such as `"eu.prismic.io"`, instead.
 */
export function getToolbarSrc(
	repositoryName: string,
	config: {
		/** The version of the Prismic Toolbar to load. Defaults to 4. */
		version?: 4 | 5
		/** @deprecated The URL the toolbar script is loaded from, without a trailing slash. */
		host: `https://${string}` | `http://${string}`
	},
): string
/**
 * Returns the URL for a Prismic repository's Prismic Toolbar script. Use the URL to inject the
 * script into your app.
 *
 * @example
 * 	```typescriptreact
 * 	// In Next.js apps, use `next/script` in your `app/layout.tsx` file.
 *
 * 	import Script from "next/script";
 * 	import * as prismic from "@prismicio/client";
 *
 * 	export default function RootLayout({
 * 	children,
 * 	}: {
 * 	children: React.ReactNode,
 * 	}) {
 * 	const toolbarSrc = prismic.getToolbarSrc("my-repo");
 *
 * 	return (
 * 	<html lang="en">
 * 	<body>{children}</body>
 * 	<Script src={toolbarSrc} />
 * 	</html>
 * 	);
 * 	}
 * 	```
 *
 * @param repositoryName - The name of the Prismic repository. For example, `"my-repo"` if the
 *   repository URL is `my-repo.prismic.io`.
 * @param config - Options that configure the toolbar URL.
 * @returns The URL for the given Prismic repository's Prismic Toolbar script.
 */
export function getToolbarSrc(
	repositoryName: string,
	config?: {
		/** The version of the Prismic Toolbar to load. Defaults to 4. */
		version?: 4 | 5
		/** The host of the Prismic platform the repository lives on. Defaults to `"prismic.io"`. */
		host?: string
	},
): string
export function getToolbarSrc(
	repositoryName: string,
	config?: { version?: 4 | 5; host?: string },
): string {
	if (isRepositoryName(repositoryName)) {
		const host = config?.host || "prismic.io"
		const isScriptURL = /^https?:\/\//i.test(host)
		if (isScriptURL && process.env.NODE_ENV === "development") {
			console.warn(
				`[@prismicio/client] getToolbarSrc() was given a URL as \`host\` (\`${host}\`). A URL \`host\` is deprecated; \`host\` is the host of the Prismic platform the repository lives on, such as "prismic.io" or "eu.prismic.io". For more details, see ${devMsg("toolbar-host-is-prismic-host")}`,
			)
		}

		const url = new URL(`${isScriptURL ? host : "https://static.cdn.prismic.io"}/prismic.js`)
		url.searchParams.set(
			"repo",
			isScriptURL || host === "prismic.io" ? repositoryName : `${repositoryName}.${host}`,
		)
		if (config?.version) url.searchParams.set("v", config.version.toString())

		return url.toString()
	} else {
		throw new PrismicError(
			`An invalid Prismic repository name was given: ${repositoryName}`,
			undefined,
			undefined,
		)
	}
}
