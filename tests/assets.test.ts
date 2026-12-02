import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import manifest from "../spec/assets-manifest.json" with { type: "json" }

function sha256(path: string) {
  return createHash("sha256").update(readFileSync(path)).digest("hex")
}

function pngSize(path: string) {
  const body = readFileSync(path)
  return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) }
}

function walk(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path.replaceAll("\\", "/")]
  })
}

describe("supplied assets", () => {
  it("matches the manifest bytes in the source kit and in public", () => {
    for (const file of manifest.files) {
      const source = sha256(file.path)
      expect(source, file.path).toBe(file.sha256)
      expect(statSync(file.path).size).toBe(file.bytes)
      if (!file.production) continue
      const published = join("public", file.path)
      expect(sha256(published), published).toBe(file.sha256)
      if (file.path.endsWith(".png") && file.width && file.height) {
        expect(pngSize(published)).toEqual({ width: file.width, height: file.height })
      }
    }
  })

  it("does not publish master images", () => {
    const published = walk("public")
    expect(published.some((path) => path.includes("-master."))).toBe(false)
    expect(published.some((path) => path.includes("/design/") || path.includes("/docs/"))).toBe(false)
  })
})
