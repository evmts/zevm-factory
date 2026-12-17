# Chain

Export Chain with fields ledger, height and methods mine()!void, snapshot() and revert()!void. Save and restore all values atomically, consume the snapshot.

[Reference](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/chainstore)

## Tests first

Invoke ./node-demo with credit:0:7 snapshot mine send:0:1:3 revert height balance:0 nonce:0 and expect 0 7 0. Reject a second revert.

## Implementation

Use Ledger from state.zig. Keep one latest snapshot per instance.
