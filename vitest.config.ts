import { defineConfig } from "vitest/config"

export default defineConfig({
	test: {
		globalSetup: ["./test/setup.global.ts"],
		setupFiles: ["./test/setup.ts"],
		// Most tests wait for Prismic instead of using the CPU.
		maxWorkers: 6,
		typecheck: {
			enabled: true,
		},
		coverage: {
			provider: "v8",
			reporter: ["lcovonly", "text"],
			include: ["src"],
		},
	},
})
