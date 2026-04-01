# 0G Conciliator Agent

A decentralized AI agent that conciliates team proposals, identifies conflicts and errors, and generates compromise solutions — powered by [0G blockchain](https://0g.ai).

## How It Works

1. **Collect** — Team members submit competing proposals
2. **Analyze** — The agent uses decentralized LLM inference (0G Serving) to identify conflicts, errors, and common themes
3. **Synthesize** — A compromise solution is generated, incorporating the best of each proposal
4. **Store** — Full reasoning is stored on 0G Storage for auditability
5. **Record** — The compromise is recorded on-chain via the ConciliatorAgent contract

## Project Structure

```
├── agent/          # Core conciliation logic + 0G integrations
├── sdk/            # Publishable SDK (@brunolune/0g-conciliator)
├── contracts/      # Solidity contracts (Foundry)
└── examples/       # Integration examples
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Copy env and configure
cp .env.example .env

# Build
pnpm build
```

## Usage

```typescript
import { ConciliatorClient } from "@brunolune/0g-conciliator";

const client = new ConciliatorClient({
  zgRpcUrl: "https://evmrpc-testnet.0g.ai",
  zgStorageEndpoint: "https://storage-testnet.0g.ai",
  zgServingEndpoint: "https://serving-testnet.0g.ai",
  privateKey: "0x...",
});

const result = await client.conciliate(proposals);
console.log(result.compromise);
```

## Smart Contract

The `ConciliatorAgent.sol` contract handles:
- **Agent registration** — Register an agent wallet on-chain
- **Team authorization** — Teams vote to authorize the agent
- **Compromise recording** — On-chain event log linking to 0G Storage proof

Deploy with Foundry:
```bash
cd contracts
forge install
forge build
forge test
```

## 0G Infrastructure Used

| Component | Purpose |
|-----------|---------|
| **0G Serving** | Decentralized LLM inference for proposal analysis |
| **0G Storage** | Immutable storage for reasoning traces and audit trail |
| **0G Chain** | EVM-compatible chain for agent registry contract |

## License

MIT
