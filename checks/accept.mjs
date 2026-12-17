import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
const run = (...args) => execFileSync("./node-demo", args, { encoding: "utf8", stdio: "pipe" }).trim()
const args = ["credit:0:1000000"],
  values = [1000000, 0, 0],
  n = [0, 0, 0]
for (let i = 0; i < 96; i++) {
  const a = i % 3,
    b = (i + 1) % 3,
    v = Math.min(values[a], (i * 17 + 15) % 91)
  args.push(["send", a, b, v].join(":"))
  values[a] -= v
  values[b] += v
  n[a]++
}
for (let i = 0; i < 3; i++) args.push("balance:" + i, "nonce:" + i)
assert.equal(run(...args), values.flatMap((v, i) => [v, n[i]]).join("\n"))
assert.equal(run("credit:0:" + ((1n << 256n) - 1n), "balance:0"), String((1n << 256n) - 1n))
assert.throws(() => run("credit:0:1", "send:0:1:2"))
console.log("verified")
