# Execution

Bind an explicit VM backend to accounts, original storage, gas, static context and transaction-local access sets. Select by fork.

[Upstream responsibility](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/evm_backend.zig)

Export a typed Zig implementation of the execution port. Use the shared operation enum and preserve memory ownership.

## Tests first

Use Ethereum execution-spec fixtures for exceptional halt versus REVERT, cold versus warm access and nested rollback. Compare gas, output, logs and post-state. Exercise the generated module with zig test using node:child_process or via the generated ./node-demo executable. Keep fixtures offline. Exercise failure as well as success. Independently assert public behavior with immutable fixtures. No post-hoc expected values from the candidate. A missing implementation must fail.

## Implementation

Use Zig 0.15.2. Own src/execution.zig. Honor the shared contracts module and use injected ports for other subsystems. Implement the behavior in the brief including the tested failure paths. Use no live network, ambient credentials, or reference implementation. Do not duplicate protocol definitions. Keep transitions deterministic and surface unsupported operations explicitly.
