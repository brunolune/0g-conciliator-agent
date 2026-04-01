/**
 * Example: Using the 0G Conciliator Agent with DBrains
 *
 * This shows how a DBrains project team could use the agent
 * to conciliate competing proposals before a governance vote.
 */
import { ConciliatorClient, type Proposal } from "@brunolune/0g-conciliator";

async function main() {
  const client = new ConciliatorClient({
    zgRpcUrl: "https://evmrpc-testnet.0g.ai",
    zgStorageEndpoint: "https://storage-testnet.0g.ai",
    zgServingEndpoint: "https://serving-testnet.0g.ai",
    privateKey: "0x...", // Replace with agent wallet private key
  });

  // Example: Two team members disagree on a task approach
  const proposals: Proposal[] = [
    {
      id: "proposal-1",
      author: "0xAlice0000000000000000000000000000000001",
      title: "Migrate auth to OAuth2 with Google provider",
      description:
        "We should migrate our authentication system to OAuth2 using Google as the identity provider. This simplifies onboarding since most users already have Google accounts. Estimated effort: 2 weeks.",
      category: "backend",
      timestamp: Date.now(),
    },
    {
      id: "proposal-2",
      author: "0xBob00000000000000000000000000000000000002",
      title: "Implement wallet-based auth with SIWE",
      description:
        "Sign-In With Ethereum (SIWE) is the right approach for a Web3 project. Users authenticate with their wallet, no centralized identity provider needed. This aligns with our decentralization goals. Estimated effort: 1 week.",
      category: "backend",
      timestamp: Date.now(),
    },
    {
      id: "proposal-3",
      author: "0xCharlie000000000000000000000000000000003",
      title: "Keep current auth, add MFA",
      description:
        "The current auth works fine. Instead of a full migration, just add multi-factor authentication for better security. Estimated effort: 3 days.",
      category: "backend",
      timestamp: Date.now(),
    },
  ];

  console.log("Submitting 3 proposals for conciliation...\n");

  const result = await client.conciliate(proposals);

  console.log("=== COMPROMISE SOLUTION ===");
  console.log(`Title: ${result.compromise.title}`);
  console.log(`\nDescription:\n${result.compromise.description}`);
  console.log(`\nReasoning:\n${result.compromise.reasoning}`);

  console.log("\n=== WHAT WAS INCORPORATED ===");
  for (const inc of result.compromise.incorporated) {
    console.log(`  [${inc.proposalId}]: ${inc.whatWasKept}`);
  }

  console.log("\n=== CONFLICTS IDENTIFIED ===");
  for (const conflict of result.analysis.conflicts) {
    console.log(
      `  [${conflict.severity}] ${conflict.dimension}: ${conflict.description}`
    );
  }

  if (result.analysis.errors.length > 0) {
    console.log("\n=== ERRORS FLAGGED ===");
    for (const error of result.analysis.errors) {
      console.log(`  [${error.proposalId}] ${error.field}: ${error.issue}`);
      console.log(`    Suggestion: ${error.suggestion}`);
    }
  }

  console.log("\n=== TRADEOFFS ===");
  for (const tradeoff of result.compromise.tradeoffs) {
    console.log(`  - ${tradeoff}`);
  }

  if (result.storageRoot) {
    console.log(`\n0G Storage root: ${result.storageRoot}`);
    console.log("Full reasoning is auditable on 0G Storage.");
  }
}

main().catch(console.error);
