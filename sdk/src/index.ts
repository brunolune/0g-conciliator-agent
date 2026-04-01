import type { Proposal, ConciliationResult, CompromiseSolution, AgentConfig } from "./types.js";

export type { Proposal, ConciliationResult, CompromiseSolution, AgentConfig };

export interface ConciliatorClientConfig {
  /** 0G Chain RPC endpoint */
  zgRpcUrl: string;
  /** 0G Storage endpoint */
  zgStorageEndpoint: string;
  /** 0G Serving endpoint for LLM inference */
  zgServingEndpoint: string;
  /** Private key for signing transactions */
  privateKey: `0x${string}`;
  /** LLM model to use via 0G Serving (default: meta-llama/Llama-3.1-70B-Instruct) */
  model?: string;
}

/**
 * Client SDK for the 0G Conciliator Agent.
 *
 * Usage:
 * ```ts
 * import { ConciliatorClient } from '@brunolune/0g-conciliator';
 *
 * const client = new ConciliatorClient({
 *   zgRpcUrl: 'https://evmrpc-testnet.0g.ai',
 *   zgStorageEndpoint: 'https://storage-testnet.0g.ai',
 *   zgServingEndpoint: 'https://serving-testnet.0g.ai',
 *   privateKey: '0x...',
 * });
 *
 * const result = await client.conciliate([
 *   { id: '1', author: '0x...', title: 'Use React', description: '...', category: 'frontend', timestamp: Date.now() },
 *   { id: '2', author: '0x...', title: 'Use Vue', description: '...', category: 'frontend', timestamp: Date.now() },
 * ]);
 *
 * console.log(result.compromise);
 * ```
 */
export class ConciliatorClient {
  private config: ConciliatorClientConfig;

  constructor(config: ConciliatorClientConfig) {
    this.config = config;
  }

  /**
   * Submit proposals for conciliation.
   * Returns a compromise solution with full reasoning and audit trail.
   */
  async conciliate(proposals: Proposal[]): Promise<ConciliationResult> {
    // Lazy import to keep the SDK lightweight — the heavy agent code
    // is loaded only when conciliate() is called
    const { Conciliator } = await import("../../agent/src/index.js");

    const agent = new Conciliator({
      ...this.config,
      zgRpcUrl: this.config.zgRpcUrl,
      zgStorageEndpoint: this.config.zgStorageEndpoint,
      zgServingEndpoint: this.config.zgServingEndpoint,
      privateKey: this.config.privateKey,
      model: this.config.model,
    });

    return agent.conciliate(proposals);
  }

  /**
   * Retrieve a previously stored conciliation result by its 0G Storage root hash.
   */
  async retrieve(storageRoot: string): Promise<ConciliationResult> {
    const { Conciliator } = await import("../../agent/src/index.js");

    const agent = new Conciliator({
      ...this.config,
      zgRpcUrl: this.config.zgRpcUrl,
      zgStorageEndpoint: this.config.zgStorageEndpoint,
      zgServingEndpoint: this.config.zgServingEndpoint,
      privateKey: this.config.privateKey,
    });

    return agent.retrieve(storageRoot);
  }
}
