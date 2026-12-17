# Contracts

A Zig 0.15.2 command-line ledger. Numeric account slots 0..15, unsigned decimal U256, all-or-nothing writes. Export index(text)!usize, amount(text)!u256. All tests use ../node-demo and node:child_process from the workspace root.

[Reference](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/config.zig)

## Tests first

Execute ./node-demo with positional command arguments. Reject invalid index, overflow and negatives with nonzero exit. Test balance:0 returns 0.

## Implementation

Write Zig 0.15.2. Reject signs, separators and non-ASCII digits.
