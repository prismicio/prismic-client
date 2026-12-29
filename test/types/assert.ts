type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

/** Requires an argument, which no test passes, when the assertion fails. */
type Check<Actual extends boolean, Expected extends boolean> = [Actual] extends [Expected]
	? []
	: [error: "The type assertion failed."]

type Assertions<A, Expected extends boolean = true> = {
	not: Assertions<A, false>
	toExtend: <B>(...error: Check<[A] extends [B] ? true : false, Expected>) => void
	toEqualTypeOf: <B>(...error: Check<Equal<A, B>, Expected>) => void
	toBeNullable: (
		...error: Check<null extends A ? true : undefined extends A ? true : false, Expected>
	) => void
}

/** Type tests are only checked by `tsc`. They never run. */
export declare function it(name: string, fn: () => void): void
export declare function assertType<T>(value: T): void
export declare function expectTypeOf<A>(value?: A): Assertions<A>
