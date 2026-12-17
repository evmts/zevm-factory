import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
const { chainId } = JSON.parse(readFileSync("settings.json"))
const [id, alice, bob, height, after] = execFileSync(
  "./node-demo",
  [
    "--chain=" + chainId,
    "chainid",
    "credit:0:80",
    "snapshot",
    "send:0:1:25",
    "balance:0",
    "balance:1",
    "height",
    "revert",
    "balance:0",
  ],
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
console.log({ id, alice, bob, height, after })
