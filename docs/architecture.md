# Architecture and validation

The links pin the upstream responsibilities used to write the prompts. The assembly target is a modular reimplementation. It does not reproduce the upstream directory layout.

## Required upstream comparisons

Use reviewed Ethereum execution fixtures and fork rules to compare exact state roots, receipts, gas and rejection reasons. Require validated block replay, reorg recovery, native and WASM comparison, and light proof verification before claiming a client.

## [zevm](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb)

Use `node factory.mjs plan --product products/repository.json`. The contract covers the following additional modules. Each feature owns a Markdown brief, a test file and an implementation. The [contract](../prompts/choices/contracts-repository.md) is shared across these lanes. Integration reads the actual emitted modules.

| Prompt | Responsibility | Source |
| --- | --- | --- |
| [genesis](../prompts/genesis.md) | Parse chain configuration and genesis allocations. Normalize account storage and select active fork rules by timestamp and block. | [src/genesis.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/genesis.zig) |
| [encoding](../prompts/encoding.md) | Encode and decode canonical transaction envelopes and derive a signing payload independently from signed bytes. | [src/transaction_encoding.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/transaction_encoding.zig) |
| [execution](../prompts/execution.md) | Bind an explicit VM backend to accounts, original storage, gas, static context and transaction-local access sets. Select by fork. | [src/evm_backend.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/evm_backend.zig) |
| [processor](../prompts/processor.md) | Validate fees, intrinsic gas, nonce and sender funds before execution. Separate precheck rejection from an included transaction with status zero. | [src/tx_processor.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/tx_processor.zig) |
| [pool](../prompts/pool.md) | Track per-sender executable prefixes, fee replacements and gap queues. Reclassify after block inclusion and rollback. | [src/txpool.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/txpool.zig) |
| [producer](../prompts/producer.md) | Assemble candidate blocks against a parent, respecting gas and blob budgets. Produce receipts and deterministic transaction ordering. | [src/block_builder.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/block_builder.zig) |
| [canonical](../prompts/canonical.md) | Validate the candidate parent and commitments, stage account and index writes, then atomically advance the canonical tip. | [src/chain_import.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/chain_import.zig) |
| [database](../prompts/database.md) | Represent account and storage deltas as versioned batches. Preserve snapshot readers through compaction. | [src/flat](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/flat) |
| [trie](../prompts/trie.md) | Update path-indexed trie nodes from changed leaves with deterministic compaction and root calculation. | [src/pathtrie](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/pathtrie) |
| [proof](../prompts/proof.md) | Verify account and storage inclusion or absence against an independently supplied root with bounded work. | [src/mpt_proof.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/mpt_proof.zig) |
| [engine](../prompts/engine.md) | Implement payload validation and fork-choice transitions across supported Engine API versions. | [src/fullnode](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/fullnode) |
| [transport](../prompts/transport.md) | Implement network capability negotiation and bounded header/body request correlation against a supplied transport. | [src/p2p](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/p2p) |
| [sync](../prompts/sync.md) | Verify and commit snapshot ranges, persist the cursor and heal missing nodes against a trusted target. | [src/snapsync](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/snapsync) |
| [consensus](../prompts/consensus.md) | Validate trusted checkpoint freshness and committee updates through a reviewed verification port. Advance finalized state monotonically. | [src/consensus_verifier.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/consensus_verifier.zig) |
| [light](../prompts/light.md) | Serve proof-backed reads tied to a verified execution header. Partition cache by chain, header and request. | [src/light_exec.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/light_exec.zig) |
| [fork](../prompts/fork.md) | Rebase a local overlay onto a pinned remote block without losing local writes. Use fixture-backed upstream reads. | [src/rebase_fork.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/rebase_fork.zig) |
| [rpc](../prompts/rpc.md) | Expose JSON-RPC validation, batching, method dispatch and subscriptions over injected interfaces. | [src/rpc](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/rpc) |
| [native](../prompts/native.md) | Define library lifecycle, byte ownership and status mapping for native and Node hosts. | [src/c_bindings.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/c_bindings.zig) |
| [browser](../prompts/browser.md) | Expose an allocation-safe WebAssembly reactor with explicit host callbacks and reset. | [src/browser.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/browser.zig) |
| [observability](../prompts/observability.md) | Record per-stage timings, canonical head, validation failures and bounded trace export. | [src/metrics.zig](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/metrics.zig) |

## Tested examples

<!-- smithers:examples -->
- The comparison uses the fetched upstream revision and rejects a different repository. [Test](../tests/reproduce.test.mjs#L32)
- Editing only a generated test changes the comparison even when the implementation is identical. [Test](../tests/reproduce.test.mjs#L72)
<!-- tests ddfe1e0e5ce7f0b87d75a8960cce7bc937366e2f44f1ebea356807741f70e11d -->
<!-- /smithers:examples -->
