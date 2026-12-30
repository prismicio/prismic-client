export type FetchLike = (input: string, init?: RequestInitLike) => Promise<ResponseLike>
// oxlint-disable-next-line no-explicit-any
export type AbortSignalLike = any
export interface RequestInitLike extends Pick<RequestInit, "cache"> {
	method?: string
	// oxlint-disable-next-line no-explicit-any
	body?: any | FormData | string
	headers?: Record<string, string>
	signal?: AbortSignalLike
}
export interface ResponseLike extends Pick<
	Response,
	"ok" | "status" | "url" | "json" | "text" | "arrayBuffer" | "blob"
> {
	headers: { get(name: string): string | null }
	clone(): ResponseLike
}
export type FetchParams = {
	fetchOptions?: RequestInitLike
	/** @deprecated Move to `fetchOptions.signal`. */
	signal?: AbortSignalLike
}
export type Reply = Pick<ResponseLike, "ok" | "status" | "headers" | "url"> & {
	bytes: ArrayBuffer
	text: () => string
	// oxlint-disable-next-line no-explicit-any
	json: () => any
}

const WRITE_INTERVAL = 1500
const reads = new Set<{ url: string; signal: AbortSignalLike; reply: Promise<Reply> }>()
const queues: Record<string, Promise<number>> = {}

export const wait = (ms: number): Promise<void> | false =>
	ms > 0 && new Promise((resolve) => setTimeout(resolve, ms))
export function enqueue<T>(key: string, interval: number, task: () => Promise<T>): Promise<T> {
	const previous = queues[key]
	const job = (async () => {
		if (previous) await wait((await previous) + interval - performance.now())
		return await task()
	})()
	const now = () => performance.now()
	queues[key] = job.then(now, now)
	return job
}
function share(url: string, signal: AbortSignalLike, task: () => Promise<Reply>): Promise<Reply> {
	for (const read of reads) if (read.url === url && read.signal === signal) return read.reply
	const read = { url, signal, reply: task().finally(() => reads.delete(read)) }
	reads.add(read)
	return read.reply
}

async function read(response: ResponseLike): Promise<Reply> {
	const { ok, status, headers, url } = response
	const bytes = await response.arrayBuffer()
	const text = () => new TextDecoder().decode(bytes)
	return { ok, status, headers, url, bytes, text, json: () => JSON.parse(text()) }
}

export async function send(
	client: { fetchFn: FetchLike; fetchOptions?: RequestInitLike },
	url: string | URL,
	params: FetchParams = {},
	init: RequestInitLike = {},
): Promise<Reply> {
	const { fetchFn, fetchOptions } = client
	const options = {
		...fetchOptions,
		...params.fetchOptions,
		...init,
		headers: { ...fetchOptions?.headers, ...params.fetchOptions?.headers, ...init.headers },
		signal: params.fetchOptions?.signal || params.signal || fetchOptions?.signal,
	}
	const start = () => fetchFn(String(url), options)
	const reply = await (options.body
		? enqueue(new URL(url).hostname, WRITE_INTERVAL, start).then(read)
		: share(String(url), options.signal, () => start().then(read)))
	if (reply.status !== 429) return reply
	const retryAfter = Number(reply.headers.get("retry-after") ?? NaN)
	await wait(Number.isNaN(retryAfter) ? WRITE_INTERVAL : retryAfter * 1000)
	return send(client, url, params, init)
}
