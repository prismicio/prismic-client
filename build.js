import { execSync } from "node:child_process"
import { readFileSync, rmSync, writeFileSync } from "node:fs"

const { version } = JSON.parse(readFileSync("package.json", "utf8"))
writeFileSync("src/version.ts", `export const version = "${version}"\n`)

rmSync("dist", { recursive: true, force: true })
const tsc = "tsc -p tsconfig.build.json"
execSync(tsc, { stdio: "inherit" })
execSync(`${tsc} --module commonjs --moduleResolution bundler --outDir dist/cjs`, {
	stdio: "inherit",
})
writeFileSync("dist/cjs/package.json", `{ "type": "commonjs" }\n`)
for (const entry of ["dist/cjs/index.js", "dist/cjs/richtext/index.js"]) {
	const code = readFileSync(entry, "utf8")
	writeFileSync(
		entry,
		code.replace('Object.defineProperty(exports, "__esModule", { value: true });', ""),
	)
}
