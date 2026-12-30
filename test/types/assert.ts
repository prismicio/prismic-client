type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

type Check<Actual extends boolean, Expected extends boolean> = [Actual] extends [Expected]
	? []
	: [error: "The type assertion failed."]

type Assertions<A, Expected extends boolean = true> = {
	not: Assertions<A, false>
	// oxlint-disable-next-line no-explicit-any
	returns: Assertions<A extends (...args: any) => infer R ? R : never, Expected>
	resolves: Assertions<Awaited<A>, Expected>
	// oxlint-disable-next-line no-explicit-any
	toBeCallableWith: (...args: A extends (...args: infer P) => any ? P : never) => void
	toExtend: <B>(...error: Check<[A] extends [B] ? true : false, Expected>) => void
	toEqualTypeOf: <B>(...error: Check<Equal<A, B>, Expected>) => void
	toBeNullable: (
		...error: Check<null extends A ? true : undefined extends A ? true : false, Expected>
	) => void
}

export declare function it(name: string, fn: () => void): void
export declare function assertType<T>(value: T): void
export declare function expectTypeOf<A>(value?: A): Assertions<A>
