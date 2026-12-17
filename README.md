> Read [.agents/skills/zevm-factory/SKILL.md](.agents/skills/zevm-factory/SKILL.md). Build ZEVM with automatic mining after every successful transfer. Run both examples, show what changed and verify the difference.

# ZEVM Factory

A native Zig local development ledger with checked 256-bit transfers, mined blocks and a reversible snapshot.

## Run it

Use Node 24, Bun 1.4.5 and Zig 0.15.2 on PATH. On macOS install the command line tools for the native linker.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run compile
bun run test
node factory.mjs start
node factory.mjs start --product products/automine.json
```

Each command after the tests builds in a fresh workspace, runs Smithers CI and prints a working example. Try `./node-demo credit:0:80 snapshot send:0:1:25 balance:1 height revert balance:0` inside the CI workspace. The independent gate compares 96 transfers with a second balance and nonce model, tests uint256 bounds and rejects overdrafts.

| Profile | Actions | What is available |
| --- | ---: | --- |
| [Default](products/default.json) | 13 | Recorded and runnable offline |
| [automine](products/automine.json) | 13 | Changes three actions and shares ten |
| [zevm architecture](products/repository.json) | 73 | 23 independent test requests ready, 23 implementations to author |

The working ledger has 16 account slots. There is no EVM opcode engine, fee processing, networking, consensus or proof validation in that build.

## Build the wider architecture

[Browse the source-linked modules](docs/architecture.md) and edit the [Markdown prompts](prompts). Inspect the work before dispatching any author.

```sh
node factory.mjs build --product products/repository.json --interfaces
node factory.mjs plan --product products/repository.json --packets .vibe/requests
```

The first command replays the tested interface in isolation. The second exports ready requests without invoking a model. Follow [the author guide](docs/author.md) to supply answers and record them. An unfinished build fails CI. No repository-wide parity is claimed.

[Smithers graph](Factory.vibe) · [Acceptance checks](checks/accept.mjs) · [Provenance](NOTICE.md)
