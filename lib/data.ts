// All project context and tasks for the OriginScan team hub.
// Tick state lives in Supabase; this file is the plan. Edit it and redeploy to add tasks.

export type PersonId = "P1" | "P2" | "P3" | "P4" | "P5";
export type Scope = "demo" | "stretch" | "post-demo" | "history";

export interface Person {
  id: PersonId;
  role: string;
  name: string;
  owns: string;
  writes: string;
}

export interface Task {
  id: string;
  owner: PersonId;
  title: string;
  what: string;
  output: string;
  sprint: string;
  start?: string; // ISO date, for the timeline
  due: string; // ISO date
  scope: Scope;
  blockedBy?: string[];
  doneInRepo?: string; // already done before the hub existed (PR or note)
}

export const TODAY_LABEL = "Nov 28, 2026";
export const MILESTONES = [
  { date: "2026-12-01", label: "Pre-reg tag" },
  { date: "2026-12-05", label: "Demo" },
  { date: "2026-12-06", label: "Gate 2" },
  { date: "2026-12-07", label: "Viva week" },
];
export const DEMO_DATE = "2026-12-05";
export const VIVA_START = "2026-12-07";
export const VIVA_END = "2026-12-13";
export const TIMELINE_START = "2026-11-28";
export const TIMELINE_END = "2026-12-13";
export const REPO = "Suharshit/OriginScan";
export const REPO_URL = "https://github.com/Suharshit/OriginScan";

export const PEOPLE: Person[] = [
  {
    id: "P1",
    role: "Research lead & writer",
    name: "P1",
    owns: "Literature, pre-registration, statistics scripts, second labeller, gate meetings, venue",
    writes: "Abstract, intro, related work, discussion; integrates the draft",
  },
  {
    id: "P2",
    role: "Data lead",
    name: "P2",
    owns: "SecRepoBench setup, AI generation runs, LLMVul ingest, splits, memorisation check, dataset release, Docker",
    writes: "Methods: data",
  },
  {
    id: "P3",
    role: "Labels & static lead",
    name: "P3",
    owns: "Labelling protocol, security tests, Cohen's κ, static detectors (D1), static adapter, dashboard",
    writes: "Methods: labels; threats to validity",
  },
  {
    id: "P4",
    role: "Context & tool lead",
    name: "Pranav",
    owns: "tree-sitter parsing, call graph, L1–L3 builders, token caps, CLI, GitHub Action, reports, demo",
    writes: "Methods: context; OriginScan section",
  },
  {
    id: "P5",
    role: "Experiments lead",
    name: "Suharshit",
    owns: "D2 / D3 detectors, experiment runner, cost logging, policy simulator, policy.yaml",
    writes: "Results",
  },
];

const S = (n: number) => `Sprint ${n}`;

export const TASKS: Task[] = [
  // ---------------- P1 ----------------
  {
    id: "P1-01", owner: "P1", scope: "demo", sprint: S(2), start: "2026-11-28", due: "2026-12-01",
    title: "Freeze pre-registration v1 with a git tag",
    what: "Write the RQs, hypotheses H1–H4, fallbacks F1–F7, equivalence margins and the list of tests. Commit it and push the tag `prereg-v1` before P5 starts the mini run, so the plan is timestamped before any result exists.",
    output: "`paper/preregistration.md` on main and a pushed tag `prereg-v1`. One section per RQ: hypothesis, test, margin, fallback.",
  },
  {
    id: "P1-02", owner: "P1", scope: "demo", sprint: "Demo", start: "2026-12-01", due: "2026-12-04",
    title: "Viva slide deck",
    what: "Problem, research questions, architecture, the live demo flow, first results from the mini grid, limitations, and the plan to Jan 17. Leave a results slide for P5's table.",
    output: "10–12 slides, link added here. The results slide uses the numbers from P5-05, nothing typed by hand.",
    blockedBy: ["P5-05"],
  },
  {
    id: "P1-03", owner: "P1", scope: "demo", sprint: S(2), start: "2026-11-29", due: "2026-12-03",
    title: "Slide-ready related-work comparison table",
    what: "Compare OriginScan with ConfColl, Lira et al., SecRepoBench, PrimeVul and the other reading-list papers. Check each cell against the full paper.",
    output: "One table: rows = papers, columns = AI vs human origin?, context depth studied?, C/C++?, cost reported?, tool shipped?. Each cell has a page reference.",
  },
  {
    id: "P1-04", owner: "P1", scope: "demo", sprint: S(7), start: "2026-12-05", due: "2026-12-06",
    title: "Chair Gate 2 (moved to Dec 6)",
    what: "Look at the mini-grid trend: is there an origin × level pattern? Decide with the team whether RQ3 stays the headline or the paper leads with RQ1–RQ2 and the fallbacks.",
    output: "A dated entry in `docs/decisions.md` with the decision, the numbers it used and who attended.",
    blockedBy: ["P5-05"],
  },
  { id: "P1-05", owner: "P1", scope: "post-demo", sprint: S(5), due: "2026-11-15", title: "Statistics scripts v0 on simulated data",
    what: "Mixed-effects origin × level model, McNemar, bootstrap CIs, Holm correction, run on fake data. P5 reviews.",
    output: "`analysis/stats_*.py` that run end to end on a simulated grid and print the tables." },
  { id: "P1-06", owner: "P1", scope: "post-demo", sprint: S(6), due: "2026-11-22", title: "Second labeller on P3's stratified sample",
    what: "Label P3's sample independently so P3 can compute Cohen's κ.", output: "A CSV of your labels, same columns as `labels.csv`." },
  { id: "P1-07", owner: "P1", scope: "post-demo", sprint: S(7), due: "2026-12-06", title: "Power estimate from the dev pilot",
    what: "Use the dev grid to estimate how many test slots are needed.", output: "A short note with the estimate and the script that made it." },
  { id: "P1-08", owner: "P1", scope: "post-demo", sprint: S(8), due: "2026-12-06", title: "Results section skeleton",
    what: "Tables generated by script, numbers still empty.", output: "Overleaf skeleton that compiles." },
  { id: "P1-09", owner: "P1", scope: "post-demo", sprint: S(9), due: "2026-12-13", title: "Fallback scripts F1, F2, F5",
    what: "TOST equivalence, answer flips, run-to-run consistency.", output: "Scripts that run on the partial grid." },
  { id: "P1-10", owner: "P1", scope: "post-demo", sprint: S(10), due: "2026-12-20", title: "H1 and H2 on the test grid",
    what: "First results tables with confidence intervals.", output: "H1/H2 tables generated by script." },
  { id: "P1-11", owner: "P1", scope: "post-demo", sprint: S(11), due: "2026-12-27", title: "F3, F4, F6 and the Discussion draft",
    what: "Calibration, right for the right reason, cheapest good-enough level.", output: "Tables by script; Discussion draft in Overleaf." },
  { id: "P1-12", owner: "P1", scope: "post-demo", sprint: S(12), due: "2027-01-03", title: "Traceability check",
    what: "Every number in the paper traces to a script and a run ID.", output: "Checklist complete." },
  { id: "P1-13", owner: "P1", scope: "post-demo", sprint: "Sprints 13–14", due: "2027-01-17", title: "Abstract, intro, conclusion; submit",
    what: "Integrate all sections, final literature search, submit.", output: "Submission confirmation." },

  // ---------------- P2 ----------------
  {
    id: "P2-01", owner: "P2", scope: "demo", sprint: "Demo", start: "2026-11-28", due: "2026-11-30",
    title: "Pick 10 dev slots for the demo",
    what: "Choose 10 SecRepoBench tasks from small dev repos (file/file, mm2/little-cms, blosc/c-blosc2, libredwg/libredwg). Avoid php-src and ImageMagick: they are slow to index. Mix CWEs if you can.",
    output: "`data/demo_slots.csv` with columns `task_id, repo, cwe, file, function`, 10 rows, posted in a PR.",
  },
  {
    id: "P2-02", owner: "P2", scope: "demo", sprint: "Demo", start: "2026-11-30", due: "2026-12-01",
    title: "Clone the demo repos at the fixing commit and its parent",
    what: "For each of the 10 slots, clone the repo and check out the fixing commit and its parent. P5's make_slots.py reads from these.",
    output: "`scripts/clone_demo_repos.py` plus clones under `data/repos/<owner>__<name>/`. A table of slot → fixing commit → parent commit in the PR.",
    blockedBy: ["P2-01"],
  },
  {
    id: "P2-03", owner: "P2", scope: "stretch", sprint: S(3), start: "2026-12-01", due: "2026-12-02",
    title: "Generation prompt and g2 (Gemma) runs on the 10 slots",
    what: "Write the AI generation prompt template and generate one AI version per demo slot with g2. Agree with P5 who runs exp/generate.py.",
    output: "`src/originscan/exp/prompts/gen_v1.txt` and `data/bodies/<slot_id>/ai-g2.c` for the 10 slots, with a log of model ID, date, prompt version and seed.",
    blockedBy: ["P2-01"],
  },
  { id: "P2-04", owner: "P2", scope: "post-demo", sprint: S(2), due: "2026-10-25", title: "Count how many of the 318 tasks build and pass tests",
    what: "Plan B labels need this.", output: "A count and a list of failing tasks with reasons." },
  { id: "P2-05", owner: "P2", scope: "post-demo", sprint: S(1), due: "2026-10-18", title: "Request LLMVul and AIDev; check licences",
    what: "Access and licence check.", output: "A note with access status and licence terms." },
  { id: "P2-06", owner: "P2", scope: "post-demo", sprint: "Sprints 3–5", due: "2026-11-15", title: "Full generation batches (g1 and g2)",
    what: "Every buildable slot gets an AI version from both generators.", output: "Bodies plus a generation log." },
  { id: "P2-07", owner: "P2", scope: "post-demo", sprint: S(5), due: "2026-11-15", title: "Memorisation check (F7)",
    what: "Flag AI versions that are near-copies of the human code.", output: "A similarity score for every AI version." },
  { id: "P2-08", owner: "P2", scope: "post-demo", sprint: S(6), due: "2026-11-22", title: "Tag corpus-v1.0 and draft the datasheet",
    what: "split.csv already exists (P5) and freezes when tuning starts.", output: "Tag `corpus-v1.0` and a datasheet draft." },
  { id: "P2-09", owner: "P2", scope: "post-demo", sprint: S(8), due: "2026-12-06", title: "Replication scripts and Docker image v0",
    what: "Pre-download tiktoken's file so runs work offline.", output: "A teammate rebuilds the corpus from a fresh clone." },
  { id: "P2-10", owner: "P2", scope: "post-demo", sprint: "Sprints 9–10", due: "2026-12-20", title: "LLMVul real-world check and sample",
    what: "Where AI code sits in real repos; detector runs on the sample with P5.", output: "Summary plus sample list; rows in the grid." },
  { id: "P2-11", owner: "P2", scope: "post-demo", sprint: S(11), due: "2026-12-27", title: "Publish the dataset",
    what: "Zenodo or GitHub with the final datasheet.", output: "A public link that works." },
  { id: "P2-12", owner: "P2", scope: "post-demo", sprint: S(12), due: "2027-01-03", title: "Replication package v1",
    what: "Docker plus a fresh clone reproduces the main tables.", output: "Main tables match from a clean run." },
  { id: "P2-13", owner: "P2", scope: "post-demo", sprint: "Sprints 13–14", due: "2027-01-17", title: "Methods: data; artifacts section",
    what: "Corpus, generation, splits, memorisation check.", output: "Section in the draft." },

  // ---------------- P3 ----------------
  {
    id: "P3-01", owner: "P3", scope: "stretch", sprint: S(1), start: "2026-12-01", due: "2026-12-03",
    title: "Cppcheck and Flawfinder on the 10 demo slots",
    what: "Run both tools on the pre-fix and post-fix version of each demo slot. This gives the demo a static baseline row next to the LLM detector.",
    output: "`analysis/static_demo.csv` with `version_id, tool, flagged (yes/no), cwe, line, seconds`, 40 rows (10 slots × 2 versions × 2 tools).",
    blockedBy: ["P2-02"],
  },
  {
    id: "P3-02", owner: "P3", scope: "stretch", sprint: S(4), start: "2026-12-02", due: "2026-12-03",
    title: "Provisional labels for the 10 AI versions",
    what: "Read each AI version and mark it vulnerable, safe or broken. Clearly provisional: the real labels come from the security tests later.",
    output: "`data/labels_provisional.csv` with `version_id, label_vulnerable, label_cwe, label_source=manual-provisional`.",
    blockedBy: ["P2-03"],
  },
  { id: "P3-03", owner: "P3", scope: "post-demo", sprint: S(1), due: "2026-10-18", title: "Static tool timing table",
    what: "Semgrep, Cppcheck, Flawfinder, CodeQL if it builds.", output: "Timing table plus a list of what failed." },
  { id: "P3-04", owner: "P3", scope: "post-demo", sprint: S(2), due: "2026-10-25", title: "Labelling protocol",
    what: "When an AI version is vulnerable, safe or broken. Reviewed by P1.", output: "Protocol document." },
  { id: "P3-05", owner: "P3", scope: "post-demo", sprint: S(3), due: "2026-11-01", title: "Security-test harness on human versions",
    what: "Pre-fix must fail, post-fix must pass.", output: "Harness agrees with known labels on all human slots." },
  { id: "P3-06", owner: "P3", scope: "post-demo", sprint: "Sprints 4–5", due: "2026-11-15", title: "Label AI versions (batches 1–2); draw the rater sample",
    what: "Tests and PoCs, static tools as a second check.", output: "All AI versions labelled; sample ready for P1." },
  { id: "P3-07", owner: "P3", scope: "post-demo", sprint: S(6), due: "2026-11-22", title: "Cohen's κ and final labels.csv",
    what: "κ ≥ 0.6, target 0.75.", output: "κ report and `labels.csv` (version_id, label_vulnerable, label_cwe, label_source)." },
  { id: "P3-08", owner: "P3", scope: "post-demo", sprint: "Sprints 7–8", due: "2026-12-06", title: "D1 static tools on dev and test",
    what: "Re-check labels where every detector disagrees.", output: "D1 rows in the grid; re-check log." },
  { id: "P3-09", owner: "P3", scope: "post-demo", sprint: S(9), due: "2026-12-13", title: "Semgrep adapter behind DetectorAdapter",
    what: "The tool's first static detector.", output: "Adapter returns findings on a demo file." },
  { id: "P3-10", owner: "P3", scope: "post-demo", sprint: "Sprints 10–12", due: "2027-01-03", title: "Results dashboard",
    what: "Accuracy and cost by origin, level and policy, reading the grid.", output: "Dashboard URL live." },
  { id: "P3-11", owner: "P3", scope: "post-demo", sprint: "Sprints 13–14", due: "2027-01-17", title: "Methods: labels; threats to validity; poster",
    what: "Protocol, κ, limits.", output: "Sections in the draft; poster PDF." },

  // ---------------- P4 ----------------
  { id: "P4-H1", owner: "P4", scope: "history", sprint: "Weeks 1–3", due: "2026-10-25", title: "Foundations, parser and token counter",
    what: "Package skeleton, interfaces, config loader, CI, tree-sitter C/C++ parser, pluggable token counter.", output: "Phases 1–2", doneInRepo: "Phases 1–2" },
  { id: "P4-H2", owner: "P4", scope: "history", sprint: "Weeks 3–6", due: "2026-11-08", title: "L1/L2/L3 context builders with hard caps",
    what: "Priority-ordered L2, repo index, call graph with ambiguity rule, L3 slices.", output: "Phases 3–4", doneInRepo: "Phases 3–4" },
  { id: "P4-H3", owner: "P4", scope: "history", sprint: "Weeks 6–12", due: "2026-11-15", title: "Runner, diff, provenance, CLI, reports, policy, Action",
    what: "scan / context / index CLI, JSON and Markdown reports, escalation with budget, GitHub Action.", output: "Phases 5–7", doneInRepo: "Phases 5–7" },
  { id: "P4-H4", owner: "P4", scope: "history", sprint: "Weeks 13–14", due: "2026-11-15", title: "Docs, paper drafts, scan wired end to end",
    what: "Limitations, context and tool paper sections; #2 wired scan and made tests offline.", output: "Phase 8 and #2", doneInRepo: "Phase 8, #2" },
  {
    id: "P4-01", owner: "P4", scope: "demo", sprint: S(11), start: "2026-11-28", due: "2026-12-01",
    title: "Demo repo and demo PR",
    what: "A team-owned fork of a small C project. Open one PR with two commits: one with a `Co-authored-by: copilot[bot]` trailer (AI) and one plain human commit, each touching a function with a known bug.",
    output: "Repo URL and PR URL added here. `originscan scan` on the PR shows one `ai` and one `human` function.",
  },
  {
    id: "P4-02", owner: "P4", scope: "demo", sprint: S(11), start: "2026-12-01", due: "2026-12-03",
    title: "GitHub Action posts a live comment on the demo PR",
    what: "Dry run first, then live. Switch to the real detector once P5-06 is merged.",
    output: "One PR comment showing origin, start level, escalation, verdict, CWE, confidence and tokens per function. Link to the comment.",
    blockedBy: ["P4-01", "P5-06"],
  },
  {
    id: "P4-03", owner: "P4", scope: "demo", sprint: S(12), start: "2026-12-03", due: "2026-12-04",
    title: "Demo script",
    what: "The exact commands, in order, with what to say at each step, timed to 5 minutes. Include the fallback if the network fails.",
    output: "`docs/demo-script.md`: steps, commands, expected output, talking points, backup plan.",
  },
  {
    id: "P4-04", owner: "P4", scope: "demo", sprint: S(7), start: "2026-12-01", due: "2026-12-02",
    title: "L3 token check against vLLM's 16,384 limit",
    what: "Measure L3 sizes on the 10 demo slots with the Qwen tokenizer. An L3 near 15k cl100k tokens measured about 16.2k Qwen tokens, over the limit. Agree the fix with P5.",
    output: "Table of slot → L1/L2/L3 tokens (cl100k and Qwen), and a decision: raise `--max-model-len` to 20,480 or lower the L3 cap.",
    blockedBy: ["P2-02"],
  },
  {
    id: "P4-05", owner: "P4", scope: "demo", sprint: S(1), start: "2026-11-28", due: "2026-11-30",
    title: "Acknowledge the choose_start interface change",
    what: "choose_start now delegates to policy.py and the default is all-L1.",
    output: "Your acknowledgement line in `docs/interface-changes.md`.",
  },
  {
    id: "P4-06", owner: "P4", scope: "demo", sprint: S(6), start: "2026-12-02", due: "2026-12-03",
    title: "Fix context bugs found in the mini run",
    what: "P5 files any context or index failures from the mini run; fix them the same day.",
    output: "PRs linked here; the mini run has 0 context errors.",
  },
  { id: "P4-07", owner: "P4", scope: "post-demo", sprint: S(7), due: "2026-12-13", title: "Faster call-graph rebuild for AI versions",
    what: "Only if slow: rebuild only edges touching the swapped file.", output: "Benchmark before and after." },
  { id: "P4-08", owner: "P4", scope: "post-demo", sprint: S(6), due: "2026-12-13", title: "Revise Methods: context draft",
    what: "Update after the pilot.", output: "Section in Overleaf." },
  { id: "P4-09", owner: "P4", scope: "post-demo", sprint: S(12), due: "2027-01-03", title: "Demo scan with the real policy.yaml",
    what: "Real PR, real policy, tool README.", output: "Recorded dry run." },
  { id: "P4-10", owner: "P4", scope: "post-demo", sprint: S(14), due: "2027-01-17", title: "Demo video (2–3 minutes)",
    what: "Open PR → scan → comment.", output: "Video uploaded." },

  // ---------------- P5 ----------------
  { id: "P5-H1", owner: "P5", scope: "history", sprint: "Sprints 1–2", due: "2026-10-26", title: "Setup, split, data model, single choose_start",
    what: "#1 main, CI, exp layout · #3 dev/test split · #4–#5 data model and CallRecord · #6 one choose_start, default all-L1.", output: "#1, #3–#6", doneInRepo: "#1, #3, #4, #5, #6" },
  { id: "P5-H2", owner: "P5", scope: "history", sprint: "Sprints 2–3", due: "2026-10-26", title: "CorpusResolver and version IDs",
    what: "#7–#8 resolver, AI versions get their own L3 call graph · #9 version_id and code_path formats.", output: "#7–#9", doneInRepo: "#7, #8, #9" },
  { id: "P5-H3", owner: "P5", scope: "history", sprint: "Sprints 3–5", due: "2026-11-17", title: "Models, D2 detector, Kaggle vLLM",
    what: "#10 models and $10 cap · #11 D2 LLMDetector with throttle, retries, quota stop, cache · #12 cheap detector on Kaggle.", output: "#10–#12", doneInRepo: "#10, #11, #12" },
  {
    id: "P5-01", owner: "P5", scope: "demo", sprint: S(3), start: "2026-11-28", due: "2026-11-30",
    title: "D2 prompt as a versioned file; fixed temperature",
    what: "Move the detector prompt into a file and set the detector temperature in config.",
    output: "`src/originscan/exp/prompts/d2_v1.txt`, `temperature.detector` set in `config/experiment.yaml`, decision logged.",
  },
  {
    id: "P5-02", owner: "P5", scope: "demo", sprint: S(2), start: "2026-11-30", due: "2026-12-01",
    title: "make_slots.py for the 10 demo slots",
    what: "Write human-pre and human-post rows and their stored bodies.",
    output: "`scripts/make_slots.py`; `data/slots.csv` with 20 rows; `data/bodies/<slot_id>/human-pre.c` and `human-post.c`.",
    blockedBy: ["P2-02"],
  },
  {
    id: "P5-03", owner: "P5", scope: "demo", sprint: S(5), start: "2026-11-29", due: "2026-12-01",
    title: "Minimal runner and Parquet grid",
    what: "versions × levels × k=3 → one CallRecord per call, with resume from the reply cache and a run manifest.",
    output: "`src/originscan/exp/run.py`; `data/grid/<run_id>.parquet`; manifest with git commit, config hash, model, prompt version, caps.",
  },
  {
    id: "P5-04", owner: "P5", scope: "demo", sprint: S(6), start: "2026-12-02", due: "2026-12-02",
    title: "Run the mini grid on Kaggle (180 calls)",
    what: "10 slots × 2 human versions × L1/L2/L3 × 3 runs with the cheap detector. Use a personal network, not the college Wi-Fi.",
    output: "Grid with 180 rows, 0 missing, parse status for each; cost and GPU time noted.",
    blockedBy: ["P5-02", "P5-03", "P4-04", "P1-01"],
  },
  {
    id: "P5-05", owner: "P5", scope: "demo", sprint: S(7), start: "2026-12-02", due: "2026-12-03",
    title: "Pilot results table",
    what: "Accuracy, 3-run agreement and tokens by level from the mini grid.",
    output: "`analysis/pilot_table.py` writing `analysis/out/pilot_table.md` and `.csv`: rows L1/L2/L3, columns accuracy, agreement, mean tokens, calls.",
    blockedBy: ["P5-04"],
  },
  {
    id: "P5-06", owner: "P5", scope: "demo", sprint: S(11), start: "2026-12-02", due: "2026-12-03",
    title: "Real detector in originscan scan",
    what: "Add `--detector fake|llm` to scan; confidence from 3-run agreement; CLI test.",
    output: "`originscan scan --detector llm` prints real verdicts; new CLI test passes in CI.",
  },
  {
    id: "P5-07", owner: "P5", scope: "demo", sprint: S(2), start: "2026-12-03", due: "2026-12-03",
    title: "Record measured token sizes and the demo caps",
    what: "The token pilot falls out of the mini run. Write the sizes and the caps used.",
    output: "A dated entry in `docs/decisions.md` with sizes per level (p50, p95) and the caps.",
    blockedBy: ["P5-04"],
  },
  {
    id: "P5-08", owner: "P5", scope: "stretch", sprint: S(3), start: "2026-12-01", due: "2026-12-02",
    title: "exp/generate.py and AI versions for the 10 slots",
    what: "With P2: run g2 on the 10 demo slots and add the AI rows to slots.csv, then run them through the detector.",
    output: "10 `ai-g2` rows in `slots.csv`; their detector rows in the grid (verdicts only, no labels yet).",
  },
  {
    id: "P5-09", owner: "P5", scope: "demo", sprint: "Demo", start: "2026-12-04", due: "2026-12-05",
    title: "Full rehearsal and backup video",
    what: "The whole team runs the demo once end to end. Record it as a backup in case Kaggle or the network fails.",
    output: "Rehearsal done, under 10 minutes; backup video link added here.",
    blockedBy: ["P4-03", "P1-02"],
  },
  { id: "P5-10", owner: "P5", scope: "post-demo", sprint: S(7), due: "2026-12-13", title: "Full dev grid; tune τ, λ, P-Origin; freeze the split",
    what: "All tuning on dev, committed before any test run.", output: "Tuned values in config; split frozen." },
  { id: "P5-11", owner: "P5", scope: "post-demo", sprint: S(4), due: "2026-12-13", title: "D3 RagDetector",
    what: "Leak-free example index, embedding choice.", output: "D3 runs on 10 dev slots; cost logged." },
  { id: "P5-12", owner: "P5", scope: "post-demo", sprint: S(9), due: "2026-12-13", title: "Strong detector (Nemotron) runs",
    what: "1 run each on test.", output: "Rows complete." },
  { id: "P5-13", owner: "P5", scope: "post-demo", sprint: "Sprints 8–10", due: "2026-12-20", title: "Test-split runs and completeness check",
    what: "Cheap k=3 all levels, strong, D3; RQ4 only if money remains.", output: "Completeness script reports 0 gaps; cost summary." },
  { id: "P5-14", owner: "P5", scope: "post-demo", sprint: S(11), due: "2026-12-27", title: "Policy simulator and policy.yaml",
    what: "All policies at equal budgets, noisy origin, Pareto curves.", output: "Pareto plot and `policy.yaml` committed." },
  { id: "P5-15", owner: "P5", scope: "post-demo", sprint: S(12), due: "2027-01-03", title: "make results and final statistics",
    what: "Bootstrap, McNemar with Holm, H2 regression, fallbacks.", output: "Every table and figure rebuilt by one command." },
  { id: "P5-16", owner: "P5", scope: "post-demo", sprint: "Sprints 13–14", due: "2027-01-17", title: "Results section",
    what: "RQ1–RQ3, RQ4 and fallbacks as needed; number check.", output: "Section in the draft; number check signed off." },
];

export const CONTEXT = {
  oneLiner:
    "OriginScan studies whether knowing who wrote code (human or AI) should change how much surrounding context a vulnerability detector reads, and ships a pull-request scanner that applies the answer.",
  rqs: [
    { id: "RQ1", text: "Do LLM detectors find vulnerabilities in AI-written code as well as in human-written code?" },
    { id: "RQ2", text: "Does more context (L1 function → L2 file → L3 repo slice) help, and does it help AI code differently from human code?" },
    { id: "RQ3", text: "Does an origin-aware policy (start level chosen by origin, escalate on low confidence) beat a confidence-only policy at the same token budget?" },
    { id: "RQ4", text: "Optional, if money remains: do same-family generator/detector pairs behave differently from cross-family pairs?" },
  ],
  levels: [
    { id: "L1", text: "Target function only", cap: "2,000 tokens" },
    { id: "L2", text: "L1 + same-file types, macros, globals, helpers (priority-ordered)", cap: "6,000 tokens" },
    { id: "L3", text: "L2 + cross-file callers and callees, 1–2 hops", cap: "15,000 tokens" },
  ],
  pipeline: [
    "SecRepoBench tasks (318 tasks, 27 C/C++ repos) → slots.csv: human pre-fix, human post-fix and AI versions",
    "CorpusResolver + build_context at L1 / L2 / L3",
    "D2 LLM detector (and later D3 RAG) × 3 runs each",
    "Results grid: one CallRecord row per detector call (Parquet)",
    "Join labels → statistics and policy simulator → policy.yaml",
    "The tool (originscan scan + GitHub Action) loads policy.yaml for real PRs",
  ],
  decisions: [
    "Dataset: SecRepoBench, pinned by revision and sha256; PrimeVul as fallback",
    "Split by repo: dev if SHA-256(owner/name) mod 5 = 0 → 8 dev repos (126 slots), 192 test slots",
    "version_id = srb-<task>.<variant>; AI bodies go into the fixing commit",
    "Default policy: every origin starts at L1 until the study exports policy.yaml",
    "Models: generators Qwen 3.8 27B (Groq) and Gemma 4 31B (Google AI Studio); detectors Qwen2.5-Coder-14B-AWQ on Kaggle vLLM (cheap) and Nemotron 3 Ultra on OpenRouter (strong)",
    "Money cap: $10 in total",
    "Tune only on dev; never look at test until tuned values are committed",
  ],
  demo: [
    "Live tool: originscan scan on the demo PR with the real detector; the Action posts the report as a PR comment",
    "First real results: 10 dev slots × human pre/post × L1/L2/L3 × 3 runs = 180 calls; labels come from the benchmark",
    "Stretch: AI versions (g2) for the same slots, verdicts only",
  ],
  links: [
    { label: "GitHub repo", href: REPO_URL },
    { label: "README", href: `${REPO_URL}#readme` },
    { label: "Decision log", href: `${REPO_URL}/blob/main/docs/decisions.md` },
    { label: "Data model", href: `${REPO_URL}/blob/main/docs/data-model.md` },
    { label: "Context design", href: `${REPO_URL}/blob/main/docs/context-design.md` },
    { label: "Model setup", href: `${REPO_URL}/blob/main/docs/setup-models.md` },
  ],
  rules: [
    "Every PR is reviewed by someone from another workstream",
    "Put the task ID (for example P5-03) in your PR title so the hub links it",
    "Never tune on the test split",
    "API keys live in secrets, never in code or logs",
  ],
};
