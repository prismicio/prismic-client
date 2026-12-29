import { registerHooks } from "node:module"

// Makes the tests' imports of the package resolve to its CommonJS build.
registerHooks({
	resolve(specifier, context, nextResolve) {
		const conditions = specifier.startsWith("@prismicio/client")
			? context.conditions.map((condition) => (condition === "import" ? "require" : condition))
			: context.conditions
		return nextResolve(specifier, { ...context, conditions })
	},
})
