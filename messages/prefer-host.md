# Prefer `host`

`@prismicio/client` builds the URLs of a repository's Prismic APIs from its repository name and its `host`, the Prismic platform the repository lives on. The default `host` is `prismic.io`.

If your repository is not on `prismic.io` (for example, on `eu.prismic.io`, `wroom.io` or a local host), use the `host` option instead of a `documentAPIEndpoint` that only changes the host. The `host` option also configures the Asset API, the Migration API, and the toolbar.

```typescript
import * as prismic from "@prismicio/client"

// ✅ Correct
const client = prismic.createClient("my-repo", {
	host: "eu.prismic.io",
})

// ❌ Incorrect: only the Document API uses this endpoint
const client = prismic.createClient("my-repo", {
	documentAPIEndpoint: "https://my-repo.cdn.eu.prismic.io/api/v2",
})
```

If your repository is on `prismic.io`, remove `documentAPIEndpoint`.

Use `documentAPIEndpoint` only to send requests through a proxy.
