import type { ContractDocument, ToneMode, ViewMode } from "./types";

function q(str: string): string {
  return JSON.stringify(str);
}

function serializeDefaultDocState(doc: ContractDocument): string {
  const pushbackClauses = doc.clauses.filter((c) => c.stance === "pushback" || c.stance === "rewrite");
  const totalAtRisk = doc.clauses.reduce((s, c) => s + c.dollarImpact, 0);
  const activeSavings = pushbackClauses.reduce((s, c) => s + c.dollarImpact, 0);
  const criticalCount = doc.clauses.filter((c) => c.severity === "critical").length;

  return JSON.stringify({
    docId: doc.id,
    title: doc.title,
    counterparty: doc.counterparty,
    counterpartyEmail: doc.counterpartyEmail,
    category: doc.category,
    contractValue: doc.contractValue,
    leverageScore: doc.leverageScore,
    clauses: doc.clauses,
    pushbackClauses,
    totalAtRisk,
    negotiableSavings: totalAtRisk,
    activeSavings,
    criticalCount,
    pushbackCount: pushbackClauses.length,
  });
}

export function buildTriageProgram(doc: ContractDocument): string {
  const defaultsJson = serializeDefaultDocState(doc);
  return [
    `$severity = "all"`,
    `$activeClauseId = ""`,
    `$activeStance = "pushback"`,
    `docState = Query("get_document_state", {docId: ${q(doc.id)}}, ${defaultsJson})`,
    `toggleMut = Mutation("toggle_clause_stance", {clauseId: $activeClauseId, stance: $activeStance})`,
    `totalRiskNum = @CalcSavings(docState.clauses, "total")`,
    `activeSavingsNum = @CalcSavings(docState.clauses, "active")`,
    `criticalCount = @Count(@Filter(docState.clauses, "severity", "==", "critical"))`,
    `negotiateCount = @Count(@Filter(docState.clauses, "severity", "==", "negotiate"))`,
    `standardCount = @Count(@Filter(docState.clauses, "severity", "==", "standard"))`,
    `totalCount = @Count(docState.clauses)`,
    `pushbackCount = @Count(@Filter(docState.clauses, "stance", "==", "pushback"))`,
    `visibleClauses = $severity == "all" ? docState.clauses : @Filter(docState.clauses, "severity", "==", $severity)`,
    `radar = RiskRadar(${doc.risk.overall}, ${q(doc.risk.grade)}, @RiskLabel(${doc.risk.overall}), ${doc.risk.financial}, ${doc.risk.legal}, ${doc.risk.flexibility}, ${doc.risk.ip}, ${q(doc.summary)})`,
    `kpis = ExposureStrip(@FormatUSD(totalRiskNum), @FormatUSD(activeSavingsNum), criticalCount, docState.leverageScore, pushbackCount)`,
    `filters = FilterBar($severity, totalCount, criticalCount, negotiateCount, standardCount, @Set($severity, "all"), @Set($severity, "critical"), @Set($severity, "negotiate"), @Set($severity, "standard"))`,
    `clauseCards = @Each(visibleClauses, "c", ClauseCard(c.id, c.section, c.title, c.severity, c.category, c.excerpt, c.explanation, @FormatUSD(c.dollarImpact), c.stance, c.marketNorm, Action([@ToggleClause(c.id, "pushback"), @Run(docState)]), Action([@ToggleClause(c.id, "accepted"), @Run(docState)]), @SwitchView("followup", c.id)))`,
    `clauseStack = Stack(clauseCards, "column", "md")`,
    `btnPushAll = Button("Flag All Critical", Action([@Set($activeClauseId, "__all_critical__"), @Set($activeStance, "pushback"), @Run(toggleMut), @Run(docState)]), "ghost")`,
    `btnRedline = Button("Build Redline Playbook →", @SwitchView("redline"), "primary")`,
    `btnScenarios = Button("Simulate Financial Scenarios", @SwitchView("scenarios"), "secondary")`,
    `btnEmail = Button("Draft Counter-Offer Email", @SwitchView("email"), "ghost")`,
    `dock = ActionDock("Targeting " + @FormatUSD(activeSavingsNum) + " across " + pushbackCount + " redline asks", [btnPushAll, btnEmail, btnScenarios, btnRedline])`,
    `root = Workspace(${q(doc.title)}, ${q(doc.subtitle)}, "TRIAGE · RISK RADAR", "01 Triage  /  02 Redlines  /  03 Scenarios  /  04 Counter-Offer", [radar, kpis, filters, clauseStack, dock])`,
  ].join("\n");
}

export function buildRedlineProgram(doc: ContractDocument, initialTone: ToneMode = "balanced"): string {
  const defaultsJson = serializeDefaultDocState(doc);
  return [
    `$tone = ${q(initialTone)}`,
    `$activeClauseId = ""`,
    `$activeStance = "pushback"`,
    `docState = Query("get_document_state", {docId: ${q(doc.id)}}, ${defaultsJson})`,
    `toggleMut = Mutation("toggle_clause_stance", {clauseId: $activeClauseId, stance: $activeStance})`,
    `totalRiskNum = @CalcSavings(docState.clauses, "total")`,
    `activeSavingsNum = @CalcSavings(docState.clauses, "active")`,
    `criticalCount = @Count(@Filter(docState.clauses, "severity", "==", "critical"))`,
    `pushbackCount = @Count(@Filter(docState.clauses, "stance", "==", "pushback"))`,
    `negotiableClauses = @Filter(docState.clauses, "severity", "!=", "standard")`,
    `dial = LeverageDial($tone, docState.leverageScore, @Set($tone, "collaborative"), @Set($tone, "balanced"), @Set($tone, "firm"))`,
    `kpis = ExposureStrip(@FormatUSD(totalRiskNum), @FormatUSD(activeSavingsNum), criticalCount, docState.leverageScore, pushbackCount)`,
    `strategyNote = Callout("Live Redline Playbook (" + $tone + " stance)", "Toggle clauses below to assemble your counter-offer package. Switching the Leverage Dial above rewrites every redline live without waiting for another prompt.", "ember")`,
    `diffCards = @Each(negotiableClauses, "c", RedlineDiff(c.id, c.section, c.title, c.severity, c.excerpt, $tone == "firm" ? c.redlines.firm : ($tone == "collaborative" ? c.redlines.collaborative : c.redlines.balanced), c.talkingPoint, @FormatUSD(c.dollarImpact), c.stance == "pushback" || c.stance == "rewrite", $tone, Action([@ToggleClause(c.id, c.stance == "pushback" ? "accepted" : "pushback"), @Run(docState)])))`,
    `diffStack = Stack(diffCards, "column", "md")`,
    `btnBack = Button("← Back to Triage", @SwitchView("triage"), "ghost")`,
    `btnFlagAll = Button("Select All Critical", Action([@Set($activeClauseId, "__all_critical__"), @Set($activeStance, "pushback"), @Run(toggleMut), @Run(docState)]), "ghost")`,
    `btnScenarios = Button("Simulate Financial Impact →", @SwitchView("scenarios"), "secondary")`,
    `btnEmail = Button("Draft Counter-Offer Email →", @SwitchView("email"), "primary")`,
    `dock = ActionDock(pushbackCount + " clauses queued · " + @FormatUSD(activeSavingsNum) + " recoverable value", [btnBack, btnFlagAll, btnScenarios, btnEmail])`,
    `root = Workspace(${q(doc.title)}, ${q(doc.subtitle)}, "REDLINE NEGOTIATOR", "01 Triage  /  02 Redlines  /  03 Scenarios  /  04 Counter-Offer", [dial, kpis, strategyNote, diffStack, dock])`,
  ].join("\n");
}

export function buildScenariosProgram(doc: ContractDocument): string {
  const defaultsJson = serializeDefaultDocState(doc);
  const d = doc.scenarioDefaults;

  const tableRows =
    doc.category === "lease"
      ? {
          col1: ["Base Annual Rent", "Hidden Mandatory Fees (§ 3.2)", "Year-2 Auto-Renewal Escalation", "Early-Exit Liquidated Penalty"],
          col2: ["$51,000", "$6,470", "$4,080 / yr", "$17,000"],
          col3: ["$51,000", "$0 (Waived)", "$1,530 (3% Cap)", "$4,250 (1-mo Cap)"],
          caption: "Baseline Lease Economics vs. Fineprint Redlined Terms",
        }
      : doc.category === "offer"
        ? {
            col1: ["Annual Base Salary", "90-Day PTEW Cash Outlay (§ 2.3)", "Acquisition Acceleration Protection", "Sign-On Clawback Exposure"],
            col2: ["$215,000", "$333,000 (Cash Trap)", "$0 (No Protection)", "$15,000 (24-mo 100%)"],
            col3: ["$215,000", "$0 until Liquidity (7-yr)", "$72,000 (100% 2x-Trigger)", "$0 on Layoff (12-mo Prorated)"],
            caption: "Equity & Downside Protection Modeling",
          }
        : doc.category === "msa"
          ? {
              col1: ["Fixed Sprint Fee", "Scope Creep / Unlimited Revisions", "Net-60 + Approval Cashflow Lag", "Liability Cap Exposure"],
              col2: ["$28,000", "-$9,600 Unbilled Hours", "~80 Calendar Days", "Uncapped (Personal Risk)"],
              col3: ["$28,000", "2 Rounds + $175/hr CO", "40/30/30 on Net-15", "Capped at 1x Fees ($28k)"],
              caption: "Studio Unit Economics & Liability Comparison",
            }
          : {
              col1: ["Contract Face Value", "Detected Trap Exposure", "Liability & Exit Protection", "Active Negotiated Target"],
              col2: [doc.contractValueLabel, "Unmitigated", "One-Sided", "$0 Saved"],
              col3: [doc.contractValueLabel, "Redlined & Capped", "Balanced 30-Day Mutual", "Full Target Protected"],
              caption: "Custom Contract Scenario Comparison",
            };

  return [
    `$exitMultiple = ${d.exitMultiple}`,
    `$tenureMonths = ${d.tenureMonths}`,
    `$earlyExitMonth = ${d.earlyExitMonth}`,
    `$rentBump = ${d.rentBump}`,
    `docState = Query("get_document_state", {docId: ${q(doc.id)}}, ${defaultsJson})`,
    `totalRiskNum = @CalcSavings(docState.clauses, "total")`,
    `activeSavingsNum = @CalcSavings(docState.clauses, "active")`,
    `criticalCount = @Count(@Filter(docState.clauses, "severity", "==", "critical"))`,
    `pushbackCount = @Count(@Filter(docState.clauses, "stance", "==", "pushback"))`,
    `kpis = ExposureStrip(@FormatUSD(totalRiskNum), @FormatUSD(activeSavingsNum), criticalCount, docState.leverageScore, pushbackCount)`,
    `controls = ScenarioControls(${q(doc.category)}, $exitMultiple, $tenureMonths, $earlyExitMonth, $rentBump)`,
    `chart = ScenarioChart(${q(doc.category)}, docState.contractValue, activeSavingsNum, $exitMultiple, $tenureMonths, $earlyExitMonth, $rentBump)`,
    `colTerm = Col("Economic Driver", ${JSON.stringify(tableRows.col1)}, "left")`,
    `colRaw = Col("As Written", ${JSON.stringify(tableRows.col2)}, "right")`,
    `colRedline = Col("With Fineprint Redlines", ${JSON.stringify(tableRows.col3)}, "right")`,
    `summaryTable = Table([colTerm, colRaw, colRedline], ${q(tableRows.caption)})`,
    `insight = Callout("Why modeling beats guessing", "Every slider above recalculates net economic exposure in real time. Lock in your redline asks before sending the counter-offer so you negotiate on quantified downside, not vibes.", "emerald")`,
    `btnBack = Button("← Adjust Redlines", @SwitchView("redline"), "ghost")`,
    `btnTriage = Button("Triage View", @SwitchView("triage"), "secondary")`,
    `btnEmail = Button("Draft Counter-Offer Email →", @SwitchView("email"), "primary")`,
    `dock = ActionDock("Protecting " + @FormatUSD(activeSavingsNum) + " across " + pushbackCount + " active redlines", [btnBack, btnTriage, btnEmail])`,
    `root = Workspace(${q(doc.title)}, ${q(doc.subtitle)}, "FINANCIAL SCENARIO SIMULATOR", "01 Triage  /  02 Redlines  /  03 Scenarios  /  04 Counter-Offer", [kpis, controls, chart, summaryTable, insight, dock])`,
  ].join("\n");
}

export function buildEmailProgram(doc: ContractDocument, initialTone: ToneMode = "balanced"): string {
  const defaultsJson = serializeDefaultDocState(doc);
  return [
    `$tone = ${q(initialTone)}`,
    `docState = Query("get_document_state", {docId: ${q(doc.id)}}, ${defaultsJson})`,
    `activeSavingsNum = @CalcSavings(docState.clauses, "active")`,
    `totalRiskNum = @CalcSavings(docState.clauses, "total")`,
    `criticalCount = @Count(@Filter(docState.clauses, "severity", "==", "critical"))`,
    `pushbackCount = @Count(@Filter(docState.clauses, "stance", "==", "pushback"))`,
    `pushbackClauses = @Filter(docState.clauses, "stance", "==", "pushback")`,
    `dial = LeverageDial($tone, docState.leverageScore, @Set($tone, "collaborative"), @Set($tone, "balanced"), @Set($tone, "firm"))`,
    `kpis = ExposureStrip(@FormatUSD(totalRiskNum), @FormatUSD(activeSavingsNum), criticalCount, docState.leverageScore, pushbackCount)`,
    `composer = CounterEmail(docState.counterpartyEmail, docState.counterparty, docState.title, $tone, @FormatUSD(activeSavingsNum), pushbackClauses)`,
    `tip = Callout("Send-ready tactic", "Always bundle your redlines into one crisp numbered list with brief market rationale. Counterparties say yes faster when you provide drop-in replacement wording instead of open-ended objections.", "neutral")`,
    `btnTriage = Button("← Back to Triage", @SwitchView("triage"), "ghost")`,
    `btnRedline = Button("← Edit Redlines", @SwitchView("redline"), "secondary")`,
    `btnScenarios = Button("Simulate Scenarios", @SwitchView("scenarios"), "secondary")`,
    `dock = ActionDock("Counter-offer ready · " + pushbackCount + " asks · " + @FormatUSD(activeSavingsNum) + " target", [btnTriage, btnRedline, btnScenarios])`,
    `root = Workspace(${q(doc.title)}, ${q(doc.subtitle)}, "COUNTER-OFFER MAILER", "01 Triage  /  02 Redlines  /  03 Scenarios  /  04 Counter-Offer", [dial, kpis, composer, tip, dock])`,
  ].join("\n");
}

export function buildFollowupProgram(
  doc: ContractDocument,
  focusClauseId?: string,
  userPrompt?: string
): string {
  const clause =
    doc.clauses.find((c) => c.id === focusClauseId) ||
    doc.clauses.find((c) => c.severity === "critical") ||
    doc.clauses[0];
  const defaultsJson = serializeDefaultDocState(doc);

  const heading = userPrompt
    ? `Clause Strategy: ${clause.section} ${clause.title}`
    : `Deep-Dive Rewrite · ${clause.section} ${clause.title}`;

  return [
    `$tone = "balanced"`,
    `$activeClauseId = ${q(clause.id)}`,
    `$activeStance = "pushback"`,
    `docState = Query("get_document_state", {docId: ${q(doc.id)}}, ${defaultsJson})`,
    `toggleMut = Mutation("toggle_clause_stance", {clauseId: $activeClauseId, stance: $activeStance})`,
    `dial = LeverageDial($tone, docState.leverageScore, @Set($tone, "collaborative"), @Set($tone, "balanced"), @Set($tone, "firm"))`,
    `brief = Callout(${q(heading)}, ${q(`${clause.explanation} Market norm: ${clause.marketNorm}. Tactical rationale: ${clause.talkingPoint}`)}, "ember")`,
    `diff = RedlineDiff(${q(clause.id)}, ${q(clause.section)}, ${q(clause.title)}, ${q(clause.severity)}, ${q(clause.excerpt)}, $tone == "firm" ? ${q(clause.redlines.firm)} : ($tone == "collaborative" ? ${q(clause.redlines.collaborative)} : ${q(clause.redlines.balanced)}), ${q(clause.talkingPoint)}, @FormatUSD(${clause.dollarImpact}), true, $tone, Action([@Set($activeClauseId, ${q(clause.id)}), @Set($activeStance, "pushback"), @Run(toggleMut), @Run(docState)]))`,
    `colTier = Col("Negotiation Posture", ["Collaborative (Warm)", "Balanced (Recommended)", "Firm (Walk-Away)"], "left")`,
    `colWording = Col("Drop-In Language Summary", [${q(clause.redlines.collaborative)}, ${q(clause.redlines.balanced)}, ${q(clause.redlines.firm)}], "left")`,
    `tierTable = Table([colTier, colWording], "Three Calibrated Fallback Positions for " + ${q(clause.section)})`,
    `btnBack = Button("← Back to All Clauses", @SwitchView("triage"), "ghost")`,
    `btnRedline = Button("Open Full Redline Desk →", @SwitchView("redline"), "secondary")`,
    `btnEmail = Button("Add to Counter-Offer Email →", Action([@Set($activeClauseId, ${q(clause.id)}), @Set($activeStance, "pushback"), @Run(toggleMut), @Run(docState), @SwitchView("email")]), "primary")`,
    `dock = ActionDock("Focused clause audit · " + @FormatUSD(${clause.dollarImpact}) + " exposure", [btnBack, btnRedline, btnEmail])`,
    `root = Workspace(${q(doc.title)}, ${q(`${clause.section} · ${clause.title}`)}, "CLAUSE DEEP-DIVE", "01 Triage  /  Clause Rewrite  /  04 Counter-Offer", [dial, brief, diff, tierTable, dock])`,
  ].join("\n");
}

const COMPONENT_STATEMENT = /^\w+ = (?!Query\(|Mutation\()(?:[A-Z]\w*\(|@Each\()/;
const DATA_STATEMENT = /^\w+ = (?:Query|Mutation)\(/;

// Streams top-down: state, then `root`, then its components, then data and derived values.
// Forward references are legal (spec 2.3), so the layout renders as it arrives and the large
// Query defaults blob fills it in last instead of blocking the first paint.
export function orderForStreaming(program: string): string {
  const lines = program.split("\n");
  const state = lines.filter((l) => l.startsWith("$"));
  const root = lines.filter((l) => l.startsWith("root = "));
  const components = lines.filter((l) => !l.startsWith("root = ") && COMPONENT_STATEMENT.test(l));
  const data = lines.filter((l) => DATA_STATEMENT.test(l));
  const placed = new Set([...state, ...root, ...components, ...data]);
  const derived = lines.filter((l) => !placed.has(l));
  return [...state, ...root, ...components, ...data, ...derived].join("\n");
}

export function generateProgramForView(
  doc: ContractDocument,
  view: ViewMode,
  options?: { tone?: ToneMode; focusClauseId?: string; prompt?: string }
): string {
  return orderForStreaming(buildProgramForView(doc, view, options));
}

function buildProgramForView(
  doc: ContractDocument,
  view: ViewMode,
  options?: { tone?: ToneMode; focusClauseId?: string; prompt?: string }
): string {
  switch (view) {
    case "triage":
      return buildTriageProgram(doc);
    case "redline":
      return buildRedlineProgram(doc, options?.tone ?? "balanced");
    case "scenarios":
      return buildScenariosProgram(doc);
    case "email":
      return buildEmailProgram(doc, options?.tone ?? "balanced");
    case "followup":
      return buildFollowupProgram(doc, options?.focusClauseId, options?.prompt);
  }
}
