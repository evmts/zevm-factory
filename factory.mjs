import { parseArgs } from "node:util"
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, mkdtempSync } from "node:fs"
import { join, resolve } from "node:path"
import assert from "node:assert/strict"
import { loadRuntime } from "./factory/bundle.mjs"

const read = (file) => readFileSync(file, "utf8").trim()
const save = (path, x) => writeFileSync(path, JSON.stringify(x, null, 2) + "\n", { mode: 0o600, flag: "wx" })
async function main() {
  const { previewSteps, runFactory, authorSettings, verifySeedDir, verify } = await loadRuntime()
  const { values: v, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      ...Object.fromEntries(
        "product packets answers agent model jobs limit records out"
          .split(" ")
          .map((k) => [k, { type: "string" }]),
      ),
      choice: { type: "string", multiple: true },
      reviewed: { type: "boolean" },
      cold: { type: "boolean" },
      "persist-artifacts": { type: "boolean" },
      interfaces: { type: "boolean" },
      "tests-only": { type: "boolean" },
    },
  })
  const [cmd] = positionals
  assert(
    positionals.length === 1 && ["plan", "build", "record", "ci", "start"].includes(cmd),
    "Usage: node factory.mjs plan|build|record|ci|start [--product products/default.json]",
  )
  const product = JSON.parse(read(v.product ?? "products/default.json"))
  for (const choice of v.choice ?? []) {
    if (choice === "") {
      continue
    }
    product.choices ??= {}
    for (const pair of choice.split(",")) {
      assert(/^[a-z][a-z0-9_-]*=[a-z][a-z0-9_-]*$/.test(pair), "Use --choice lane=decision")
      const [lane, decision] = pair.split("=")
      product.choices[lane] = decision
    }
  }
  if (v["tests-only"] || v.interfaces)
    assert(cmd === "record" || cmd === "build", "Tests-only preparation cannot verify a build")
  assert(!v.agent || !v.answers, "Choose one author")
  assert(["record", "plan"].includes(cmd) || (!v.agent && !v.answers && !v.cold), "Replay cannot author code")
  assert(!v.packets || cmd === "plan", "Only plan writes packets")
  const author = authorSettings({
    ...v,
    jobs: Number(v.jobs ?? 4),
    limit: Number(v.limit ?? 0),
  })
  const seedDir = resolve(v.cold ? ".vibe/unseeded" : (v.records ?? "records"))
  const identityFile = v.records && !v.cold && seedDir + ".identity.json"
  if (identityFile && !v.agent && !v.model && existsSync(identityFile)) {
    const identity = JSON.parse(read(identityFile))
    assert(["interactive", "agent-cli"].includes(identity.provider) && Array.isArray(identity.tools))
    if (cmd === "record" && identity.provider === "agent-cli")
      throw Error("Pass the original --agent, --model and --limit to continue CLI authorship")
    author.identity = identity
  }
  const expectedSeedDigest = v.cold ? null : read(seedDir + ".sha256")
  if (v.cold) assert(!existsSync(seedDir))
  else {
    assert(/^[0-9a-f]{64}$/.test(expectedSeedDigest), "Invalid record digest")
    // Plan verifies the same snapshot it previews. Build and CI verify inside hydrateSeed.
    if (cmd === "record") verifySeedDir(seedDir, expectedSeedDigest)
  }
  if (cmd === "plan") {
    const rows = await previewSteps({ product, seedDir, expectedSeedDigest, author, verifyAll: true })
    if (v.packets) mkdirSync(v.packets, { recursive: false, mode: 0o700 })
    for (const row of rows) {
      console.log(row.status.padEnd(9), row.id.padEnd(21), row.path)
      if (v.packets && row.request) save(join(v.packets, row.id + ".json"), row.request)
    }
    console.log(
      rows.length + " actions",
      Object.fromEntries(
        Object.entries(Object.groupBy(rows, (r) => r.status)).map(([k, a]) => [k, a.length]),
      ),
    )
    return
  }
  assert(
    !v.records || !["ci", "start"].includes(cmd) || v.reviewed,
    "Review custom code and use --reviewed in isolation",
  )
  mkdirSync(".vibe", { recursive: true })
  const outDir = v.out ? resolve(v.out) : mkdtempSync(resolve(".vibe", "run-"))
  if (v.out) mkdirSync(outDir, { recursive: false, mode: 0o700 })
  const writeSeedDir = cmd === "record" ? join(outDir, "records") : null
  if (writeSeedDir && !v.cold) cpSync(seedDir, writeSeedDir, { recursive: true })
  console.log("Run", outDir)
  const sealRecords = () => {
    const { manifestSha256 } = verifySeedDir(writeSeedDir)
    save(writeSeedDir + ".identity.json", author.identity)
    writeFileSync(writeSeedDir + ".sha256", manifestSha256 + "\n", { flag: "wx" })
  }
  const result = await runFactory({
    product,
    mode: writeSeedDir ? "record" : "replay",
    outDir,
    seedDir,
    expectedSeedDigest,
    writeSeedDir,
    testsOnly: v.interfaces ? "interfaces" : v["tests-only"],
    persistArtifacts: v["persist-artifacts"],
    author,
  }).catch((error) => {
    // Seal completed steps so a retry can reuse them. The run still fails.
    if (writeSeedDir && existsSync(join(writeSeedDir, "manifest.json"))) {
      try {
        sealRecords()
        console.log("Recording failed. Completed records", writeSeedDir)
      } catch (e) {
        console.error("Could not seal completed records: " + e.message)
      }
    }
    throw error
  })
  if (writeSeedDir) {
    sealRecords()
    console.log("Review generated code before CI. Records", writeSeedDir)
  }
  console.log(
    result.testsOnly === "interfaces"
      ? "interfaces only"
      : result.testsOnly
        ? "tests only"
        : product.architecture,
    product.language,
    product.id,
    result.hits + " reused",
    result.misses + " new",
    Math.round(result.elapsedMs) + "ms",
    result.journaledEvidenceCount + " receipts",
  )
  if (cmd === "ci" || cmd === "start") {
    const report = await verify(product, result, cmd === "start")
    console.log("Verified", report.checks, Math.round(report.elapsedMs) + "ms")
    if (cmd === "start") {
      const { start } = await import("./project.mjs")
      await start(result.workDir)
    }
  }
}
main().catch((e) => {
  const message = String(e.message || e)
  console.error(message.length > 3000 ? message.slice(0, 200) + "…\n" + message.slice(-2700) : message)
  process.exitCode = 1
})
