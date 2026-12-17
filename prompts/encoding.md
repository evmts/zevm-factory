# Encoding

Encode and decode canonical transaction envelopes and derive a signing payload independently from signed bytes.

[Upstream responsibility](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/transaction_encoding.zig)

Export a typed Zig implementation of the encoding port. Use the shared operation enum and preserve memory ownership.

## Tests first

Reject nonminimal integers, overlong length prefixes, trailing bytes and wrong chain IDs. Round-trip independent public legacy and typed examples. Exercise the generated module with zig test using node:child_process or via the generated ./node-demo executable. Keep fixtures offline. Exercise failure as well as success. Independently assert public behavior with immutable fixtures. No post-hoc expected values from the candidate. A missing implementation must fail.

## Implementation

Use Zig 0.15.2. Own src/encoding.zig. Honor the shared contracts module and use injected ports for other subsystems. Implement the behavior in the brief including the tested failure paths. Use no live network, ambient credentials, or reference implementation. Do not duplicate protocol definitions. Keep transitions deterministic and surface unsupported operations explicitly.
