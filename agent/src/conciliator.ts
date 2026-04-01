import { ZgServingClient } from "./0g-serving.js";
import { ZgStorageClient } from "./0g-storage.js";
import type {
  AgentConfig,
  Proposal,
  ConciliationResult,
} from "./types.js";

export class Conciliator {
  private serving: ZgServingClient;
  private storage: ZgStorageClient;
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    this.serving = new ZgServingClient(config);
    this.storage = new ZgStorageClient(config);
  }

  /**
   * Main entry point: takes a set of proposals, analyzes conflicts,
   * generates a compromise, and stores the result on 0G Storage.
   */
  async conciliate(proposals: Proposal[]): Promise<ConciliationResult> {
    if (proposals.length < 2) {
      throw new Error("At least 2 proposals are required for conciliation");
    }

    const max = this.config.maxProposals ?? 20;
    if (proposals.length > max) {
      throw new Error(`Too many proposals (${proposals.length}). Maximum is ${max}`);
    }

    console.log(`Conciliating ${proposals.length} proposals...`);

    // Step 1: Analyze proposals for conflicts and errors
    console.log("Step 1/3: Analyzing proposals...");
    const analysis = await this.serving.analyzeProposals(proposals);

    console.log(
      `  Found ${analysis.conflicts.length} conflicts, ${analysis.errors.length} errors, ${analysis.themes.length} themes`
    );

    // Step 2: Generate compromise solution
    console.log("Step 2/3: Generating compromise solution...");
    const compromise = await this.serving.generateCompromise(proposals, analysis);

    const result: ConciliationResult = {
      analysis,
      compromise,
    };

    // Step 3: Store on 0G Storage for auditability
    console.log("Step 3/3: Storing result on 0G Storage...");
    try {
      result.storageRoot = await this.storage.storeResult(result);
      console.log(`  Stored with root: ${result.storageRoot}`);
    } catch (error) {
      console.warn("  Warning: Failed to store on 0G Storage. Result returned without storage proof.", error);
    }

    return result;
  }

  /**
   * Retrieve a previously stored conciliation result.
   */
  async retrieve(rootHash: string): Promise<ConciliationResult> {
    return this.storage.retrieveResult(rootHash);
  }
}
