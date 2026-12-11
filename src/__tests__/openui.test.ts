import { describe, expect, test } from "bun:test";
import {
  createParser,
  createStreamingParser,
  generateSystemPrompt,
  isReactiveSchema,
} from "@openuidev/lang-core";
import { analyzeCustomContract } from "../lib/analyzer";
import { calcSavingsFn, formatUsdFn, riskLabelFn } from "../lib/openui-functions";
import { generateProgramForView } from "../lib/openui-programs";
import {
  FilterBarSchema,
  FINEPRINT_TOOL_SPECS,
  LeverageDialSchema,
  ScenarioControlsSchema,
  fineprintCoreLibrary,
  getFineprintLibrarySpec,
} from "../lib/openui-schemas";
import { PRESET_CONTRACTS } from "../lib/presets";
import type { ViewMode } from "../lib/types";

describe("Fineprint OpenUI Lang 1.0 engine", () => {
  const schema = fineprintCoreLibrary.toJSONSchema();
  const parser = createParser(schema, fineprintCoreLibrary.root);

  test("library compiles to valid JSON Schema and system prompt", () => {
    expect(schema.$defs?.Workspace).toBeDefined();
    expect(schema.$defs?.RiskRadar).toBeDefined();
    expect(schema.$defs?.ClauseCard).toBeDefined();
    expect(schema.functions?.FormatUSD).toBeDefined();
    expect(schema.functions?.CalcSavings).toBeDefined();
    expect(schema.functions?.RiskLabel).toBeDefined();
    expect(schema.actions?.CopyToClipboard).toBeDefined();
    expect(schema.actions?.DownloadRedline).toBeDefined();
    expect(schema.actions?.ToggleClause).toBeDefined();
    expect(schema.actions?.SwitchView).toBeDefined();

    const prompt = generateSystemPrompt({
      library: getFineprintLibrarySpec(),
      promptOptions: {
        tools: FINEPRINT_TOOL_SPECS,
        toolCalls: true,
        bindings: true,
        preamble: "You are Fineprint, a zero-chat contract negotiation interface.",
      },
    });
    expect(prompt).toContain("Workspace(");
    expect(prompt).toContain("@FormatUSD");
    expect(prompt).toContain("@CalcSavings");
    expect(prompt).toContain("@CopyToClipboard");
    expect(prompt).toContain("get_document_state");
  });

  test("every preset and every screen view parses with ZERO parser errors", () => {
    const views: ViewMode[] = ["triage", "redline", "scenarios", "email", "followup"];

    for (const preset of PRESET_CONTRACTS) {
      for (const view of views) {
        const program = generateProgramForView(preset, view);
        const result = parser.parse(program);

        expect(result.root).not.toBeNull();
        expect(result.root?.typeName).toBe("Workspace");
        expect(result.meta.incomplete).toBe(false);
        expect(result.meta.errors).toEqual([]);
        expect(result.meta.unresolved).toEqual([]);
      }
    }
  });

  test("streamed programs paint the Workspace before the docState Query arrives", () => {
    const views: ViewMode[] = ["triage", "redline", "scenarios", "email", "followup"];
    for (const view of views) {
      const program = generateProgramForView(PRESET_CONTRACTS[0], view);
      const beforeQuery = program.slice(0, program.indexOf("docState = Query("));
      const result = createStreamingParser(schema, fineprintCoreLibrary.root).set(beforeQuery);
      expect(result.root?.typeName).toBe("Workspace");
    }
  });

  test("bound $variable props keep their reactive mark so other components see slider moves", () => {
    const { exitMultiple, tenureMonths, earlyExitMonth, rentBump } = ScenarioControlsSchema.shape;
    for (const prop of [exitMultiple, tenureMonths, earlyExitMonth, rentBump]) {
      expect(isReactiveSchema(prop)).toBe(true);
    }
    expect(isReactiveSchema(FilterBarSchema.shape.activeSeverity)).toBe(true);
    expect(isReactiveSchema(LeverageDialSchema.shape.tone)).toBe(true);
  });

  test("custom pasted contract heuristic analyzer generates valid OpenUI Lang 1.0", () => {
    const sampleRaw = `CONSULTING AGREEMENT — ACME ENTERPRISES
Fixed Engagement Value: $64,000.00
Section 4: Payment terms are Net-90 following final client sign-off.
Section 7: Agreement shall automatically renew for 12 months unless terminated by certified mail 90 days prior.
Section 9: Contractor irrevocably assigns all intellectual property including pre-existing tools and frameworks.
Section 11: Contractor shall indemnify Client for all consequential damages without monetary cap.`;

    const doc = analyzeCustomContract(sampleRaw, "acme-consulting.txt");
    expect(doc.title).toContain("acme consulting");
    expect(doc.contractValue).toBe(64000);
    expect(doc.clauses.length).toBeGreaterThanOrEqual(4);
    expect(doc.risk.overall).toBeGreaterThanOrEqual(65);

    const views: ViewMode[] = ["triage", "redline", "scenarios", "email", "followup"];
    for (const view of views) {
      const program = generateProgramForView(doc, view);
      const result = parser.parse(program);
      expect(result.root).not.toBeNull();
      expect(result.meta.errors).toEqual([]);
      expect(result.meta.unresolved).toEqual([]);
    }
  });

  test("custom @ functions compute accurate currency, savings, and risk labels", () => {
    expect(formatUsdFn.fn({ amount: 18420 })).toBe("$18,420");
    expect(formatUsdFn.fn({ amount: -4250.4 })).toBe("-$4,250");
    expect(formatUsdFn.fn({ amount: 0 })).toBe("$0");

    const sampleClauses = [
      { dollarImpact: 8500, stance: "pushback" },
      { dollarImpact: 6470, stance: "rewrite" },
      { dollarImpact: 2450, stance: "accepted" },
    ];
    expect(calcSavingsFn.fn({ clauses: sampleClauses, mode: "active" })).toBe(14970);
    expect(calcSavingsFn.fn({ clauses: sampleClauses, mode: "total" })).toBe(17420);

    expect(riskLabelFn.fn({ score: 84 })).toBe("Severe Exposure");
    expect(riskLabelFn.fn({ score: 72 })).toBe("High Risk");
    expect(riskLabelFn.fn({ score: 52 })).toBe("Moderate Risk");
    expect(riskLabelFn.fn({ score: 25 })).toBe("Low Risk");
  });
});
