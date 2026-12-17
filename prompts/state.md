# State

Ledger has balances of 16 u256 values, nonces of 16 u64s. Export Ledger struct with credit(self,i,v)!void and send(self,from,to,v)!void. Check nonce and arithmetic before any write.

[Reference](https://github.com/evmts/zevm/tree/76684002346cd5c49962136ac38a3f576fb801fb/src/state_diff.zig)

## Tests first

Run ./node-demo with credit:0:50 send:0:1:12 balance:0 balance:1 nonce:0 and expect newline-delimited decimal 38 12 1. Reject overdrafts.

## Implementation

Implement src/state.zig using checked operations. Successful self-send changes nonce only.
