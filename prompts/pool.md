# Pool

Track per-sender executable prefixes, fee replacements and gap queues. Reclassify after block inclusion and rollback.

[Upstream responsibility](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/txpool.zig)

Export a typed Zig implementation of the pool port. Use the shared operation enum and preserve memory ownership.

## Tests first

Feed nonces 2, 0, 1 out of order, reject an underpriced replacement and verify stable selection across restart. Exercise the generated module with zig test using node:child_process or via the generated ./node-demo executable. Keep fixtures offline. Exercise failure as well as success. Independently assert public behavior with immutable fixtures. No post-hoc expected values from the candidate. A missing implementation must fail.

## Implementation

Use Zig 0.15.2. Own src/pool.zig. Honor the shared contracts module and use injected ports for other subsystems. Implement the behavior in the brief including the tested failure paths. Use no live network, ambient credentials, or reference implementation. Do not duplicate protocol definitions. Keep transitions deterministic and surface unsupported operations explicitly.
