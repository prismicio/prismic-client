// The few Node.js APIs that the tests use. They replace `@types/node`.

declare module "node:process" {
	const process: { env: Record<string, string | undefined> }
	export default process
}

declare module "node:test" {
	// oxlint-disable-next-line no-explicit-any
	type AnyFunction = (...args: any[]) => any

	export type Mock<T extends AnyFunction> = T & {
		mock: {
			calls: { arguments: Parameters<T> }[]
			callCount(): number
			mockImplementationOnce(implementation: T, onCall?: number): void
			resetCalls(): void
			restore(): void
		}
	}

	type MockTracker = {
		fn<T extends AnyFunction>(implementation: T): Mock<T>
		method<T extends object, K extends keyof T>(
			object: T,
			name: K,
			implementation: T[K] & AnyFunction,
		): Mock<T[K] & AnyFunction>
		reset(): void
		timers: {
			enable(options: { apis: "Date"[]; now: number }): void
			tick(ms: number): void
		}
	}

	export type TestContext = { mock: MockTracker; diagnostic(message: string): void }

	export const mock: MockTracker
	export function test(
		name: string,
		options: { timeout: number },
		fn: (t: TestContext) => Promise<void>,
	): void
	export function describe(name: string, fn: () => void): void
	export function describe(name: string, options: { concurrency: boolean }, fn: () => void): void
}

declare module "node:assert/strict" {
	type Expected = RegExp | (abstract new (...args: never[]) => unknown)

	const assert: {
		ok(value: unknown, message?: string): void
		equal(actual: unknown, expected: unknown): void
		deepEqual(actual: unknown, expected: unknown): void
		notDeepEqual(actual: unknown, expected: unknown): void
		partialDeepStrictEqual(actual: unknown, expected: unknown): void
		match(value: string, pattern: RegExp): void
		throws(fn: () => unknown, expected?: Expected): void
		doesNotThrow(fn: () => unknown): void
		rejects(fn: () => Promise<unknown>, expected?: Expected): Promise<void>
	}
	export default assert
}
