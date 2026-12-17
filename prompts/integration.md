# Integration

Implement a native command stream over positional arguments. credit:I:V, send:I:J:V, balance:I, nonce:I, mine, height, snapshot, revert and chainid. Queries print decimal lines to stdout.

[Reference](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/rpc/dev_runtime.zig)

## Tests first

Exercise CLI composition, invalid commands and syntax, heights and self transfer. Use node:test with ./node-demo.

## Implementation

Zig 0.15.2 main imports Chain from chain.zig, index and amount from contracts.zig. Use std.process.argsAlloc, std.fs.File.stdout().writeAll. Reject extra arguments. Use dev chain ID 31337 by default, overridable by --chain=ID as first argument.
