import { Indexer, ZgFile } from "@0glabs/0g-ts-sdk";
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import type { AgentConfig, ConciliationResult } from "./types.js";

export class ZgStorageClient {
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  /**
   * Store a conciliation result on 0G Storage for auditability.
   * Returns the storage root hash that can be used to retrieve the data.
   */
  async storeResult(result: ConciliationResult): Promise<string> {
    const account = privateKeyToAccount(this.config.privateKey);

    const walletClient = createWalletClient({
      account,
      transport: http(this.config.zgRpcUrl),
    });

    const indexer = new Indexer(this.config.zgStorageEndpoint);

    // Serialize the result to a temporary file for upload
    const content = JSON.stringify(
      {
        type: "conciliation_result",
        version: "0.1.0",
        timestamp: Date.now(),
        result,
      },
      null,
      2
    );

    const encoder = new TextEncoder();
    const data = encoder.encode(content);

    // Upload to 0G Storage
    const [tx, rootHash] = await indexer.upload(walletClient, data);

    console.log(`Conciliation result stored on 0G Storage`);
    console.log(`  TX: ${tx}`);
    console.log(`  Root: ${rootHash}`);

    return rootHash;
  }

  /**
   * Retrieve a previously stored conciliation result by its root hash.
   */
  async retrieveResult(rootHash: string): Promise<ConciliationResult> {
    const indexer = new Indexer(this.config.zgStorageEndpoint);

    const data = await indexer.download(rootHash);
    const decoder = new TextDecoder();
    const content = decoder.decode(data);

    const parsed = JSON.parse(content) as {
      type: string;
      version: string;
      timestamp: number;
      result: ConciliationResult;
    };

    return parsed.result;
  }
}
