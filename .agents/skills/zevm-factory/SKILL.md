---
name: zevm-factory
description: Build, customize and verify the ZEVM Smithers factory. Use for a native Zig local development ledger with checked 256-bit transfers, mined blocks and a reversible snapshot. Select runnable and repository-wide profiles and author missing features.
metadata:
  version: "1.0.0"
---

Read [the author guide](../../../docs/author.md) and [the architecture map](../../../docs/architecture.md). Use Node 26.15.1, Bun 1.4.5 and Zig 0.15.2 on PATH. On macOS install the command line tools for the native linker. Run `bun install --frozen-lockfile --ignore-scripts` then `bun run compile`. Start with products/default.json. For automatic mining after every successful transfer use products/automine.json.

Copy a profile before changing it and pass `--product products/NAME.json` to every command. Run `node factory.mjs plan` before authoring. Review the exact reads and outputs. Run `bun run test` and `node factory.mjs start` for both variants. Verify user-visible behavior and report the output directory, hits, misses, checks and gaps.

For a wider build choose products/repository.json. Use `build --interfaces` for the tested shared API only. Request independent tests first, then implementations, then integration. Follow the packet loop and review before execution. Use reviewed Ethereum execution fixtures and fork rules to compare exact state roots, receipts, gas and rejection reasons. Require validated block replay, reorg recovery, native and WASM comparison, and light proof verification before claiming a client. Never infer full parity from the recorded example or count a missing result as a pass.
