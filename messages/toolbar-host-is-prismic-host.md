# Toolbar `host` is a Prismic host

The `host` option of `getToolbarSrc()` is the host of the Prismic platform the repository lives on, such as `prismic.io`, `eu.prismic.io` or `wroom.io`. It is the same value as the `host` option of `createClient()`.

```typescript
import * as prismic from "@prismicio/client"

// ✅ Correct
const toolbarSrc = prismic.getToolbarSrc("my-repo", { host: "eu.prismic.io" })
```

A `host` with a protocol, such as `https://prismic.io/prismic-toolbar/pr-42`, is the URL the toolbar script is loaded from. This use is deprecated and will be removed in the next major version. To load a toolbar script from another URL, write the URL yourself.

```typescript
// ❌ Deprecated
const toolbarSrc = prismic.getToolbarSrc("my-repo", {
	host: "https://prismic.io/prismic-toolbar/pr-42",
})

// ✅ Correct
const toolbarSrc = "https://prismic.io/prismic-toolbar/pr-42/prismic.js?repo=my-repo"
```
