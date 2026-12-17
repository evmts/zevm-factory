## Wire the repository

Keep all smoke-profile behavior in place.  Compose the supplied modules into one usable product, explicitly connect their dependencies and run their real entry points. Use Zig 0.15.2. Include no second implementation, canned responses or external dispatches. Do not claim compatibility with untested portions of upstream.

Exercise a cross-module scenario through the public entry point for every subsystem. Verify independent clients, failed initialization, cancellation or interrupted work, resource release, and restart where applicable. The module list follows.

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
