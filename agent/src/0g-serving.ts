import { createPublicClient, createWalletClient, http } from "viem";
import type { AgentConfig, Proposal, AnalysisResult, CompromiseSolution } from "./types.js";

const ANALYSIS_SYSTEM_PROMPT = `You are a team conciliation agent. Your role is to:
1. Analyze multiple proposals from team members
2. Identify conflicts, overlaps, and complementary ideas
3. Flag factual errors or technically infeasible proposals
4. Synthesize a compromise solution that incorporates the best of each proposal

Be objective, fair, and constructive. Always explain your reasoning.`;

const ANALYSIS_PROMPT = `Analyze the following proposals from team members. Identify:
- Conflicts between proposals (where they contradict each other)
- Errors or technically infeasible suggestions
- Common themes and shared goals

Respond in JSON format:
{
  "conflicts": [{ "proposalIds": [...], "dimension": "...", "description": "...", "severity": "low|medium|high" }],
  "errors": [{ "proposalId": "...", "field": "...", "issue": "...", "suggestion": "..." }],
  "themes": ["..."]
}

Proposals:
`;

const COMPROMISE_PROMPT = `Based on the following proposals and analysis, generate a compromise solution that:
- Incorporates the strongest elements from each proposal
- Resolves identified conflicts with fair tradeoffs
- Corrects any flagged errors
- Explains what was kept from each proposal and why

Respond in JSON format:
{
  "title": "...",
  "description": "...",
  "reasoning": "...",
  "incorporated": [{ "proposalId": "...", "whatWasKept": "..." }],
  "tradeoffs": ["..."]
}

Proposals:
`;

export class ZgServingClient {
  private config: AgentConfig;
  private model: string;

  constructor(config: AgentConfig) {
    this.config = config;
    this.model = config.model ?? "meta-llama/Llama-3.1-70B-Instruct";
  }

  async analyzeProposals(proposals: Proposal[]): Promise<AnalysisResult> {
    const proposalText = proposals
      .map((p) => `[${p.id}] "${p.title}" by ${p.author}:\n${p.description}`)
      .join("\n\n---\n\n");

    const response = await this.infer(
      ANALYSIS_SYSTEM_PROMPT,
      ANALYSIS_PROMPT + proposalText
    );

    return JSON.parse(response) as AnalysisResult;
  }

  async generateCompromise(
    proposals: Proposal[],
    analysis: AnalysisResult
  ): Promise<CompromiseSolution> {
    const proposalText = proposals
      .map((p) => `[${p.id}] "${p.title}" by ${p.author}:\n${p.description}`)
      .join("\n\n---\n\n");

    const analysisText = JSON.stringify(analysis, null, 2);

    const response = await this.infer(
      ANALYSIS_SYSTEM_PROMPT,
      `${COMPROMISE_PROMPT}${proposalText}\n\nAnalysis:\n${analysisText}`
    );

    const compromise = JSON.parse(response) as CompromiseSolution;
    compromise.conflicts = analysis.conflicts;
    compromise.errors = analysis.errors;

    return compromise;
  }

  private async infer(systemPrompt: string, userPrompt: string): Promise<string> {
    // 0G Serving provides an OpenAI-compatible chat completions API
    // Providers register models on-chain; clients call them via the serving endpoint
    const response = await fetch(`${this.config.zgServingEndpoint}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      throw new Error(`0G Serving inference failed: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
    };

    return data.choices[0].message.content;
  }
}
