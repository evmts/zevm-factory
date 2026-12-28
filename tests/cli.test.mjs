import { test } from "node:test"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { sha256 } from "../factory/cache.mjs"
import { verify } from "../factory/ci.mjs"
import { gates } from "../project.mjs"
import { makeSteps } from "../factory/prompts.mjs"

const cli = (...args) => spawnSync(process.execPath, ["factory.mjs", ...args], { encoding: "utf8", timeout: 30_000 })
const json = (...path) => JSON.parse(readFileSync(join(...path), "utf8"))
function scratch(t) {
  mkdirSync(".vibe", { recursive: true })
  const dir = mkdtempSync(resolve(".vibe", "test-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

// state-test fails while chain-test is still running, until the marker file is removed.
const stub = `#!/usr/bin/env node
import { existsSync, writeFileSync } from "node:fs"
import { setTimeout } from "node:timers/promises"
let input = ""
for await (const chunk of process.stdin) input += chunk
const { id } = JSON.parse(input)
if (existsSync(new URL("fail", import.meta.url))) {
  const started = new URL("chain-started", import.meta.url)
  if (id === "state-test") {
    for (let i = 0; i < 200 && !existsSync(started); i++) await setTimeout(25)
    process.exit(1)
  }
  if (id === "chain-test") {
    writeFileSync(started, "")
    await setTimeout(250)
  }
}
console.log("// " + id)
`

test("a failed agent recording resumes from its completed steps", (t) => {
  const dir = scratch(t)
  const agent = join(dir, "agent.mjs")
  writeFileSync(agent, stub, { mode: 0o755 })
  writeFileSync(join(dir, "fail"), "")
  const author = ["--agent", agent, "--model", "stub", "--limit", "20"]

  const first = cli("record", "--cold", ...author, "--out", join(dir, "first"))
  assert.equal(first.status, 1, first.stdout + first.stderr)
  assert.equal(json(dir, "first", "run-report.json").failed, true)

  rmSync(join(dir, "fail"))
  const records = join(dir, "first", "records")
  assert.equal(json(records + ".identity.json").model, "stub")
  const second = cli("record", ...author, "--records", records, "--out", join(dir, "second"))
  assert.equal(second.status, 0, second.stdout + second.stderr)
  const cache = new Map(json(dir, "second", "run-report.json").steps.map((s) => [s.stepId, s.cache]))
  for (const id of ["contracts-test", "contracts", "chain-test"]) assert.equal(cache.get(id), "hit", id)
  assert.equal(cache.get("state-test"), "miss")
})

test("a trailing slash on --records keeps the recorded author", (t) => {
  const records = join(scratch(t), "records")
  cpSync("records", records, { recursive: true })
  cpSync("records.sha256", records + ".sha256")
  const identity = { provider: "interactive", model: "custom-author", tools: [] }
  writeFileSync(records + ".identity.json", JSON.stringify(identity))
  const plain = cli("plan", "--records", records)
  const slash = cli("plan", "--records", records + "/")
  assert.equal(plain.status, 0, plain.stderr)
  assert.equal(slash.status, 0, slash.stderr)
  // The bundled answers belong to another model, so this identity must not reuse them.
  assert.match(plain.stdout, /^author +contracts-test /m)
  assert.equal(slash.stdout, plain.stdout)
})

test("a failed gate keeps the end of its output in the CI report", async (t) => {
  const dir = scratch(t)
  const workDir = join(dir, "workspace")
  mkdirSync(join(workDir, "src"), { recursive: true })
  mkdirSync(join(workDir, "tests"))
  const source = 'process.stderr.write("x".repeat(5000) + "GATE_SENTINEL")\nprocess.exitCode = 1\n'
  writeFileSync(join(workDir, "node-demo"), "#!/usr/bin/env node\n" + source, { mode: 0o755 })
  writeFileSync(join(workDir, "src/index.mjs"), source)
  writeFileSync(join(workDir, "tests/a.test.mjs"), 'import { test } from "node:test"\ntest("a", () => {})\n')
  const product = { files: { integration: "src/index.mjs" } }
  const report = { executionId: "fixture", workDir, files: { "src/index.mjs": sha256(source) } }
  await assert.rejects(verify(product, report))
  const saved = json(dir, "ci-report.json")
  assert.equal(saved.passed, false)
  assert.match(saved.errors.acceptance, /GATE_SENTINEL/)
})

test("the unit gate rejects unfinished tests", async (t) => {
  const dir = scratch(t)
  mkdirSync(join(dir, "tests"))
  const file = join(dir, "tests/a.test.mjs")
  const passing = 'import { test } from "node:test"\ntest("a", () => {})\n'
  const { unit } = gates(dir, { files: {} })
  writeFileSync(file, passing)
  assert.equal(await unit(), 1)
  writeFileSync(file, passing + 'test("b", { todo: true }, () => { throw Error("unfinished") })\n')
  await assert.rejects(unit(), /Missing tests/)
})

test("start rejects the unsupported port option", (t) => {
  const result = cli("start", "--port", "8080", "--out", join(scratch(t), "run"))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unknown option '--port'/)
})

test("the contract references the workspace executable", () => {
  const doc = makeSteps(json("products/default.json")).find((step) => step.id === "contracts-doc")
  assert.match(doc.fixed, /use \.\/node-demo/)
  assert.doesNotMatch(doc.fixed, /\.\.\/node-demo/)
})

test("a one-call budget keeps the completed contract test for a retry", (t) => {
  const dir = scratch(t)
  const agent = join(dir, "agent.mjs")
  writeFileSync(agent, stub, { mode: 0o755 })
  const record = (...args) => cli("record", "--agent", agent, "--model", "stub", ...args)
  const first = record("--limit", "1", "--out", join(dir, "first"))
  assert.equal(first.status, 1)
  assert.match(first.stderr, /Agent call limit reached/)
  const records = join(dir, "first", "records")
  const retry = record("--limit", "7", "--records", records + "/", "--out", join(dir, "retry"))
  assert.equal(retry.status, 0, retry.stderr)
  const steps = json(dir, "retry", "run-report.json").steps
  assert.equal(steps.find((step) => step.stepId === "contracts-test").cache, "hit")
})

test("repeated choices preserve the first lane in the authored packet", (t) => {
  const packet = (...options) => {
    const dir = join(scratch(t), "packets")
    const result = cli("plan", "--cold", "--packets", dir, ...options)
    assert.equal(result.status, 0, result.stderr)
    return json(dir, "contracts-test.json")
  }
  const combined = packet("--choice", "contracts=repository,integration=repository")
  const repeated = packet("--choice", "contracts=repository", "--choice", "integration=repository")
  assert.notEqual(combined.stepKey, packet("--choice", "integration=repository").stepKey)
  assert.deepEqual(repeated, combined)
})
