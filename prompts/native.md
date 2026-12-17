# Native

Define library lifecycle, byte ownership and status mapping for native and Node hosts.

[Upstream responsibility](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/c_bindings.zig)

Export a typed Zig implementation of the native port. Use the shared operation enum and preserve memory ownership.

## Tests first

Exercise zero-length input, repeated create and release, independent instances and bounded allocation errors. Compile a tiny consumer. Exercise the generated module with zig test using node:child_process or via the generated ./node-demo executable. Keep fixtures offline. Exercise failure as well as success. Independently assert public behavior with immutable fixtures. No post-hoc expected values from the candidate. A missing implementation must fail.

## Implementation

Use Zig 0.15.2. Own src/native.zig. Honor the shared contracts module and use injected ports for other subsystems. Implement the behavior in the brief including the tested failure paths. Use no live network, ambient credentials, or reference implementation. Do not duplicate protocol definitions. Keep transitions deterministic and surface unsupported operations explicitly.
