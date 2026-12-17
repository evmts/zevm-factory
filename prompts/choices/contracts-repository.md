## Repository interfaces

Preserve the core API above. Additionally publish independently compilable signatures, value types, error contracts and host ports for every subsystem below, using Zig 0.15.2. No implementation bodies for these subsystems belong in the contract. Test that each public port is defined. Test-only doubles must never escape their tests. The public reference is [this pinned tree](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb).

- genesis (src/genesis.zig) — Parse chain configuration and genesis allocations. Normalize account storage and select active fork rules by timestamp and block.
- encoding (src/encoding.zig) — Encode and decode canonical transaction envelopes and derive a signing payload independently from signed bytes.
- execution (src/execution.zig) — Bind an explicit VM backend to accounts, original storage, gas, static context and transaction-local access sets. Select by fork.
- processor (src/processor.zig) — Validate fees, intrinsic gas, nonce and sender funds before execution. Separate precheck rejection from an included transaction with status zero.
- pool (src/pool.zig) — Track per-sender executable prefixes, fee replacements and gap queues. Reclassify after block inclusion and rollback.
- producer (src/producer.zig) — Assemble candidate blocks against a parent, respecting gas and blob budgets. Produce receipts and deterministic transaction ordering.
- canonical (src/canonical.zig) — Validate the candidate parent and commitments, stage account and index writes, then atomically advance the canonical tip.
- database (src/database.zig) — Represent account and storage deltas as versioned batches. Preserve snapshot readers through compaction.
- trie (src/trie.zig) — Update path-indexed trie nodes from changed leaves with deterministic compaction and root calculation.
- proof (src/proof.zig) — Verify account and storage inclusion or absence against an independently supplied root with bounded work.
- engine (src/engine.zig) — Implement payload validation and fork-choice transitions across supported Engine API versions.
- transport (src/transport.zig) — Implement network capability negotiation and bounded header/body request correlation against a supplied transport.
- sync (src/sync.zig) — Verify and commit snapshot ranges, persist the cursor and heal missing nodes against a trusted target.
- consensus (src/consensus.zig) — Validate trusted checkpoint freshness and committee updates through a reviewed verification port. Advance finalized state monotonically.
- light (src/light.zig) — Serve proof-backed reads tied to a verified execution header. Partition cache by chain, header and request.
- fork (src/fork.zig) — Rebase a local overlay onto a pinned remote block without losing local writes. Use fixture-backed upstream reads.
- rpc (src/rpc.zig) — Expose JSON-RPC validation, batching, method dispatch and subscriptions over injected interfaces.
- native (src/native.zig) — Define library lifecycle, byte ownership and status mapping for native and Node hosts.
- browser (src/browser.zig) — Expose an allocation-safe WebAssembly reactor with explicit host callbacks and reset.
- observability (src/observability.zig) — Record per-stage timings, canonical head, validation failures and bounded trace export.

## Public operations

Declare an operation enum and a Port function table for each module with explicit input bytes, allocator-owned output bytes and typed errors. Use a Zig test invoked by node:test to check public declarations before a complete CLI is available.

- genesis — parse, allocate
- encoding — decode, encode
- execution — call, step
- processor — validate, apply
- pool — submit, select
- producer — build, seal
- canonical — importBlock, reorg
- database — batch, snapshot
- trie — update, root
- proof — verify, read
- engine — newPayload, forkchoiceUpdated
- transport — negotiate, request
- sync — resume, commitRange
- consensus — verifyUpdate, advance
- light — prove, query
- fork — pin, rebase
- rpc — dispatch, subscribe
- native — create, release
- browser — invoke, reset
- observability — record, collect
