// Viva plan: running order and what each person speaks about.
// Numbers marked "from P5-05" come from the mini-grid table; fill them in once it exists.

import type { PersonId } from "./data";

export interface QA {
  q: string;
  a: string;
}

export interface VivaPart {
  owner: PersonId;
  order: number;
  minutes: number;
  topic: string;
  oneLine: string;
  points: string[];
  show: string[];
  numbers: string[];
  questions: QA[];
  ifAskedAboutGaps: string;
}

export const VIVA_INTRO = {
  format:
    "About 15 minutes of talk and demo, then questions. Each person speaks only about their own part, and hands over with one sentence that links to the next part.",
  story:
    "AI now writes a lot of code. Vulnerability detectors read a fixed amount of surrounding code. We ask whether knowing who wrote a function (AI or human) should change how much context the detector reads, and we ship a PR scanner that applies the answer.",
  rules: [
    "Say what is done and what is planned. Never present planned work as finished.",
    "Every number you say must come from the repo (a script, a config or the mini-grid table).",
    "If you don't know an answer, say which teammate owns it and hand over.",
    "Keep the live demo short; the backup video is ready if the network fails.",
  ],
};

export const VIVA_PARTS: VivaPart[] = [
  {
    owner: "P1",
    order: 1,
    minutes: 3,
    topic: "Problem, research questions and related work",
    oneLine: "Why this matters, what we ask, and what is new compared with earlier work.",
    points: [
      "The problem: LLM detectors are usually given a fixed amount of context. AI-written code may need more (or less) context than human code to judge correctly.",
      "RQ1: do detectors find vulnerabilities in AI code as well as in human code?",
      "RQ2: does more context (L1 function → L2 file → L3 repo slice) help, and differently for AI code?",
      "RQ3: does an origin-aware policy beat a confidence-only policy at the same token budget?",
      "RQ4 (optional): same-family vs cross-family generator/detector pairs.",
      "Pre-registration: hypotheses H1–H4 and fallbacks F1–F7 were tagged in git before any result existed, so we cannot tune to the answer.",
      "Related work: position against ConfColl, Lira et al., SecRepoBench and PrimeVul using the comparison table. Our gap: origin × context depth × cost, plus a working tool.",
    ],
    show: ["Slide: the 3 RQs", "Slide: related-work comparison table", "The `prereg-v1` git tag"],
    numbers: ["4 RQs, 4 hypotheses, 7 fallback analyses"],
    questions: [
      { q: "Why does origin matter at all?", a: "AI code can look clean but miss checks that the surrounding code relies on, so the detector may need the file or callers to see the bug. That is exactly what RQ2 tests." },
      { q: "What if you find no difference between AI and human code?", a: "That is a valid result. The pre-registration has equivalence tests (F1) and other fallbacks, and the tool then falls back to the confidence-only policy." },
      { q: "How is this different from ConfColl / Lira et al.?", a: "Point to the comparison table: they study detection or confidence, not how much context to give based on who wrote the code, and they do not measure cost per level." },
      { q: "Why pre-register a student project?", a: "So the main analyses are fixed before we see data. It protects the result from tuning by outcome." },
    ],
    ifAskedAboutGaps:
      "Statistics scripts and the full Results section come after the test-split runs (Sprints 8–12); the pre-registration fixes which tests we will run.",
  },
  {
    owner: "P2",
    order: 2,
    minutes: 2,
    topic: "Data: corpus, split and AI versions",
    oneLine: "Where the code comes from and how we keep the evaluation fair.",
    points: [
      "Corpus: SecRepoBench, 318 real vulnerability-fix tasks from 27 C/C++ repositories, pinned by revision and SHA-256 so anyone gets the same file.",
      "Each task gives a human pre-fix version (vulnerable) and post-fix version (safe) of one function.",
      "AI versions: two generators from different families (Qwen 3.8 27B, Gemma 4 31B) rewrite the same function; each version gets an ID like `srb-123.ai-g2`.",
      "Dev/test split by repository, not by function: a repo is dev if SHA-256(owner/name) mod 5 = 0. 8 repos (126 slots) are dev, 192 slots are test. No repo is on both sides.",
      "All tuning happens on dev only; test is not looked at until tuned values are committed.",
      "Memorisation check (F7): flag AI versions that are near-copies of the human code, so they don't fake an 'AI = human' result.",
    ],
    show: ["The 10 demo slots (`data/demo_slots.csv`)", "Split rule in `docs/decisions.md`"],
    numbers: ["318 tasks", "27 repos", "8 dev repos / 126 dev slots", "192 test slots"],
    questions: [
      { q: "Why split by repository and not randomly?", a: "Functions from one repo share style and helpers. A random split would leak that between tuning and testing." },
      { q: "Why SecRepoBench?", a: "It gives real fixes with the repo, commit, function and CWE, which map straight onto our slots, and it has security tests we can reuse for labels." },
      { q: "Dev share is 40% of slots, not 20%. Why keep it?", a: "The rule was fixed before we saw the result; changing it to hit a share would be tuning by outcome. Test still has 192 slots." },
      { q: "Could the generators have memorised the original fix?", a: "Possibly. That is why F7 scores similarity for every AI version and those cases are reported separately." },
    ],
    ifAskedAboutGaps:
      "Full generation for all slots, the build count and the dataset release are scheduled after the demo (Sprints 8–11).",
  },
  {
    owner: "P3",
    order: 3,
    minutes: 2,
    topic: "Labels and static baselines",
    oneLine: "How we know which version is really vulnerable, and what simple tools find.",
    points: [
      "Human versions are labelled by construction: pre-fix = vulnerable, post-fix = safe. That is what the first results use.",
      "AI versions need real labels: run the project's security test / PoC against each version (vulnerable, safe, or broken if it doesn't compile).",
      "Two raters on a stratified sample; Cohen's κ must be at least 0.6 (target 0.75).",
      "Static tools (Cppcheck, Flawfinder, Semgrep) are the D1 baseline: cheap, no context levels, a floor the LLM detectors should beat.",
      "Labels are the ground truth for everything, so a label error changes every result. Where every detector disagrees with a label, we re-check it.",
    ],
    show: ["Static baseline rows next to the LLM results (if ready)", "Labelling rules: vulnerable / safe / broken"],
    numbers: ["κ target ≥ 0.6, aim 0.75", "Static row: 10 slots × 2 versions × 2 tools = 40 runs (if done)"],
    questions: [
      { q: "Why trust pre-fix = vulnerable?", a: "The benchmark's own crash test fails on pre-fix and passes on post-fix, so the label comes from execution, not opinion." },
      { q: "What if an AI version doesn't compile?", a: "It is labelled 'broken' and kept out of the accuracy numbers, but counted and reported." },
      { q: "Why static tools at all?", a: "They show what is possible with zero LLM cost; if LLMs don't beat them, that is a finding too." },
    ],
    ifAskedAboutGaps:
      "AI-version labels and κ are not done yet; the demo results use only human versions, whose labels are exact. AI labels come with the security-test harness after the demo.",
  },
  {
    owner: "P4",
    order: 4,
    minutes: 3,
    topic: "Context builder and the OriginScan tool (live demo)",
    oneLine: "How L1/L2/L3 are built, how origin is detected, and the scanner running on a real PR.",
    points: [
      "tree-sitter parses C/C++; L1 is the function, L2 adds same-file types, macros, globals and helpers in priority order, L3 adds callers and callees 1–2 hops away.",
      "Every level has a hard token cap (2k / 6k / 15k); truncation is deterministic, so the same input always gives the same context.",
      "Call graph is approximate (no build system): ambiguous names are resolved same file → same directory → anywhere, and flagged.",
      "Provenance from git metadata only: Co-authored-by trailers, bot authors, tool trailers → ai / human / unknown. Unknown falls back to the safe default.",
      "Tool: `originscan scan` on a diff → changed functions → origin → start level from policy → detect → escalate if confidence is low → JSON + Markdown report → GitHub Action posts a PR comment.",
      "The tool and the study use the same code, so the tool behaves exactly as measured.",
    ],
    show: [
      "Live: the demo PR with one AI commit and one human commit",
      "The PR comment: origin, start level, escalation, verdict, CWE, confidence, tokens",
      "`originscan context --level L3` output for one function",
    ],
    numbers: ["Caps 2,000 / 6,000 / 15,000 tokens", "329 tests passing", "8 build phases complete"],
    questions: [
      { q: "The call graph is approximate. Doesn't that make L3 wrong?", a: "It can miss function-pointer and macro calls; those limits are documented and every included item is listed, so errors are visible. All levels use the same rules for AI and human code." },
      { q: "What if commits have no AI metadata?", a: "Origin is 'unknown' and the tool uses the confidence-only policy, never guesses." },
      { q: "Why these caps?", a: "Provisional; the token pilot sets them near the 95th percentile of real sizes. One L3 measured over the cheap model's limit, so we checked that on the demo slots." },
    ],
    ifAskedAboutGaps:
      "The tool currently starts every origin at L1; the origin-aware policy file comes from the study after the test runs (Sprint 11).",
  },
  {
    owner: "P5",
    order: 5,
    minutes: 3,
    topic: "Experiments: detectors, cost and first results",
    oneLine: "How every result is produced, what it costs, and what the first 180 calls show.",
    points: [
      "Detectors: a cheap one (Qwen2.5-Coder-14B, self-hosted with vLLM on Kaggle's free GPUs) and a strong one (Nemotron 3 Ultra on OpenRouter), from different families.",
      "Every version × detector × level is run 3 times; one row per call goes into a Parquet results grid with tokens, latency, model, prompt version and config hash.",
      "3-run agreement is the confidence signal: if the runs disagree, the policy escalates to the next level.",
      "Total money cap is $10: everything else is free tiers or self-hosted, so the study is cheap to reproduce.",
      "First results: 10 dev slots × human pre/post × L1/L2/L3 × 3 runs = 180 calls. Show accuracy, agreement and tokens per level from the table.",
      "Next: full dev grid, tune τ and λ on dev only, then test runs, then the policy simulator compares policies at equal token budgets and exports `policy.yaml` for the tool.",
    ],
    show: ["The mini-grid table (`analysis/out/pilot_table.md`)", "One grid row, to show what is logged", "`docs/decisions.md`: every decision with its reason"],
    numbers: [
      "180 calls in the mini grid",
      "$10 total money cap",
      "~3,700 input tokens/s on Kaggle 2× T4 (4 requests in parallel)",
      "Accuracy, agreement and mean tokens per level: from P5-05",
    ],
    questions: [
      { q: "10 slots is tiny. What can you conclude?", a: "Nothing statistical yet: it proves the pipeline works end to end and shows the cost per level. The test split has 192 slots; P1's power estimate sets the final size." },
      { q: "Why 3 runs per call?", a: "LLM answers vary. Agreement across 3 runs is our confidence measure and the escalation trigger, and it lets us report run-to-run consistency (F5)." },
      { q: "How do you stop tuning on test?", a: "τ, λ and start levels are tuned on dev and committed before any test run; the split file is frozen when tuning starts." },
      { q: "Why open-weight models only?", a: "Reproducibility and cost: anyone can rerun them, and the whole study fits in $10." },
    ],
    ifAskedAboutGaps:
      "The RAG detector (D3), the strong-detector runs, the test split and the policy simulator are planned for Sprints 8–11; the mini grid is the first real run.",
  },
  {
    owner: "P1",
    order: 6,
    minutes: 1,
    topic: "Close: plan to Jan 17 and Gate 2",
    oneLine: "What happens next and how the paper's story is decided.",
    points: [
      "Gate 2 (Dec 6): if the mini grid shows an origin × level trend, RQ3 stays the headline; if not, the paper leads with RQ1–RQ2 and the fallbacks. The main runs go ahead either way.",
      "Dec–Jan: test-split runs, statistics, policy export, the tool running with the real policy, paper and replication package by Jan 17.",
      "Thank the examiners and invite questions.",
    ],
    show: ["Timeline slide (the Stats page timeline is a good source)"],
    numbers: ["Gate 2 on Dec 6", "Submission Jan 17"],
    questions: [
      { q: "What is the biggest risk now?", a: "AI-version labels. Mitigation: security-test labels with two raters and κ; human-version results don't depend on them." },
    ],
    ifAskedAboutGaps: "Name the owner and the sprint for any missing piece; the hub's Stats page shows the plan.",
  },
];
