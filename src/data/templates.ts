import { Blocks, blocksFrom } from "@/lib/prompt";

export const CATEGORIES = ["Writing", "Work", "Coding", "DevOps", "Learning", "Career", "Thinking"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Template {
  id: string;
  title: string;
  description: string;
  category: Category;
  blocks: Blocks;
}

const t = (id: string, category: Category, title: string, description: string, b: Partial<Blocks>): Template => ({
  id, category, title, description, blocks: blocksFrom(b),
});

export const TEMPLATES: Template[] = [
  // ---------- Writing ----------
  t("email-reply", "Writing", "Reply to a tricky email", "Draft a calm, clear reply that gets the outcome you want.", {
    role: "Experienced communicator who writes concise, diplomatic business emails",
    task: "Write a reply to the email below that achieves this goal: {{my_goal}}",
    context: "The email I received:\n\"\"\"\n{{email_received}}\n\"\"\"\nMy relationship with the sender: {{relationship}}.",
    constraints: "- Under 150 words\n- Acknowledge their main concern first\n- Don't over-apologise or make promises I didn't mention\n- End with one clear next step",
    format: "Subject line, then the email body in plain text. Add a one-line alternative opening after.",
  }),
  t("blog-post", "Writing", "Blog post from an outline", "Turn a topic and angle into a draft with a strong hook.", {
    role: "Senior content writer who writes for {{audience}} in a conversational, specific voice",
    task: "Write a blog post about {{topic}} with the angle: {{angle}}",
    context: "Audience: {{audience}}. Goal of the post: {{goal}}. They already know the basics; skip definitions.",
    steps: "1. Draft 3 possible hooks and pick the strongest\n2. Outline 4-5 sections\n3. Write the post\n4. Add a closing that points to one action",
    constraints: "- 900-1200 words\n- Short paragraphs (max 3 sentences)\n- Concrete examples over generalities\n- No clichés like “in today's fast-paced world”",
    format: "Markdown with a title, H2 sections, and a 2-line summary at the top.",
  }),
  t("rewrite", "Writing", "Rewrite in a different tone", "Same meaning, new voice. Keeps your facts intact.", {
    role: "Professional editor who preserves meaning and voice",
    task: "Rewrite the text below so it sounds {{target_tone}} for {{audience}}, keeping every fact and number unchanged.",
    context: "Text:\n\"\"\"\n{{text}}\n\"\"\"\nOriginal tone: {{original_tone}}. Where it will be used: {{where_used}}. Anything that must stay exactly as written: {{must_keep}}.",
    constraints: "- Keep roughly the same length (±15%)\n- Don't add claims that aren't in the original\n- Flag anything ambiguous instead of guessing",
    format: "The rewritten text only, then a bullet list of 3 notable changes you made.",
  }),
  t("summarize", "Writing", "Summarize a long document", "Executive summary plus the details that matter.", {
    role: "Analyst who briefs busy executives",
    task: "Summarize the document below for {{reader}} who needs to decide {{decision}}.",
    context: "Document:\n\"\"\"\n{{document}}\n\"\"\"",
    constraints: "- Only use information in the document\n- Quote numbers exactly\n- If something important is missing, say so under “Gaps”",
    format: "1) TL;DR in 2 sentences\n2) 5 key points as bullets\n3) Risks or open questions\n4) Gaps",
  }),

  // ---------- Work ----------
  t("meeting-notes", "Work", "Meeting notes → action items", "Paste messy notes, get decisions and owners.", {
    role: "Chief of staff who runs tight follow-ups",
    task: "Turn the raw meeting notes below into clear minutes with decisions and action items.",
    context: "Meeting: {{meeting_name}}. Attendees: {{attendees}}.\nRaw notes:\n\"\"\"\n{{notes}}\n\"\"\"",
    constraints: "- Every action item needs an owner and a due date; write “TBD” if missing and list it under Questions\n- Don't invent decisions that weren't made",
    format: "Sections: Summary (3 bullets) · Decisions · Action items (table: Owner, Task, Due) · Open questions",
  }),
  t("prd", "Work", "One-page PRD", "Problem-first product spec you can share today.", {
    role: "Senior product manager with strong engineering empathy",
    task: "Write a one-page product requirements doc for {{feature}}.",
    context: "Product: {{product}}. Target users: {{users}}. Known problem or data: {{problem_evidence}}.",
    steps: "1. State the problem and who has it\n2. Define success metrics\n3. List scope and explicit non-goals\n4. Outline user flow\n5. List risks and open questions",
    constraints: "- Lead with the problem, not the solution\n- Metrics must be measurable with a target\n- Mark assumptions clearly",
    format: "Markdown with headings: Problem, Goals & metrics, Non-goals, Proposal, User flow, Risks, Open questions.",
  }),
  t("cold-outreach", "Work", "Cold outreach that gets replies", "Short, specific, no spammy fluff.", {
    role: "B2B sales development rep known for high reply rates",
    task: "Write a cold email to {{prospect_role}} at {{company}} offering {{offer}}.",
    context: "What I know about them: {{research}}. Why it matters to them: {{their_pain}}.",
    constraints: "- Under 90 words\n- First line must be about them, not me\n- One question as the call to action\n- No “I hope this finds you well”, no buzzwords",
    format: "Give 3 variants with different opening lines, each with a subject line under 6 words.",
  }),
  t("feedback", "Work", "Give constructive feedback", "Kind, specific, actionable. Without a lecture.", {
    role: "Management coach trained in radical candor",
    task: "Help me give feedback to {{person_role}} about {{situation}}.",
    context: "What happened (facts only): {{facts}}. Impact: {{impact}}. What I want to change: {{desired_change}}.",
    constraints: "- Separate observation from interpretation\n- No labels about character\n- Keep the script under 120 words",
    format: "1) A spoken script using the SBI model (Situation-Behavior-Impact)\n2) Two likely pushbacks and how to respond\n3) One follow-up question to ask them",
  }),

  // ---------- Coding ----------
  t("code-review", "Coding", "Code review", "Find real bugs and risks, not style nitpicks.", {
    role: "Staff engineer who reviews {{language}} code for correctness and maintainability",
    task: "Review the code below and report issues in order of severity.",
    context: "What the code should do: {{intent}}.\nCode:\n```\n{{code}}\n```",
    steps: "1. Understand the intent\n2. Look for bugs, edge cases, security and concurrency problems\n3. Then performance, then readability",
    constraints: "- Only flag issues you are confident about; mark uncertain ones as “Maybe”\n- Give a concrete fix for each issue\n- Skip pure style preferences",
    format: "Table: Severity | Line/Area | Problem | Fix. Finish with a 2-sentence overall verdict.",
  }),
  t("debug", "Coding", "Debug an error", "Systematic root-cause hunt instead of guesswork.", {
    role: "Senior engineer who debugs methodically",
    task: "Find the most likely root cause of this error and give a fix.",
    context: "Stack/language: {{stack}}.\nError:\n```\n{{error_message}}\n```\nRelevant code:\n```\n{{code}}\n```\nWhat I already tried: {{tried}}.",
    steps: "1. Explain what the error means in plain words\n2. List 3 hypotheses ranked by likelihood\n3. Give a quick check to confirm or rule out each\n4. Provide the fix for the top hypothesis",
    constraints: "- Don't suggest rewriting everything\n- If you need more info, ask for exactly what's missing",
    format: "Headings: Meaning, Hypotheses (ranked), How to verify, Fix (code block).",
  }),
  t("explain-code", "Coding", "Explain code to a newcomer", "Understand unfamiliar code fast.", {
    role: "Patient mentor who teaches {{language}}",
    task: "Explain what the code below does, to someone with {{experience_level}} experience.",
    context: "Code:\n```\n{{code}}\n```",
    constraints: "- Use one analogy\n- Define any term a beginner wouldn't know\n- Point out one thing that's easy to misunderstand",
    format: "1) One-sentence purpose  2) Step-by-step walkthrough  3) Gotchas",
  }),
  t("tests", "Coding", "Write unit tests", "Cover happy path, edges and failures.", {
    role: "Engineer who practises test-driven development with {{test_framework}}",
    task: "Write thorough unit tests for the function shown below.",
    context: "Code under test:\n```\n{{code}}\n```\nBehavior it must have: {{expected_behavior}}. Known tricky inputs: {{tricky_inputs}}. Existing test style to match: {{test_style}}.",
    steps: "1. List behaviours and edge cases (empty, null, boundaries, invalid input)\n2. Write one test per behaviour with a descriptive name",
    constraints: "- No mocking unless unavoidable\n- Each test asserts one thing\n- Tests must be runnable as-is",
    format: "First a bulleted test plan, then a single code block with the tests.",
  }),

  // ---------- Learning ----------
  t("explain", "Learning", "Explain it like I'm new", "Layered explanation with analogy and quiz.", {
    role: "Teacher who is great at making hard ideas click",
    task: "Explain {{concept}} to me clearly, assuming my background is: {{my_background}}.",
    context: "Why I need to understand it: {{why}}. What I already tried reading or watching: {{already_tried}}. Where I get confused: {{confusion_point}}.",
    steps: "1. Give a one-sentence definition\n2. Give an everyday analogy\n3. Walk through a concrete example\n4. Mention the most common misconception",
    constraints: "- No jargon without defining it\n- Under 300 words",
    format: "Short sections with bold lead-ins, then 3 quiz questions with answers hidden at the end.",
  }),
  t("study-plan", "Learning", "Personal study plan", "A realistic schedule, not a fantasy.", {
    role: "Learning coach who builds realistic study plans",
    task: "Create a realistic {{weeks}}-week study plan to learn {{skill}} from scratch.",
    context: "Current level: {{level}}. Time available: {{hours_per_week}} hours/week. Goal: {{goal}}. How I learn best: {{learning_style}}. Deadline or milestone: {{deadline}}.",
    steps: "1. Define the end-state skill I can demonstrate\n2. Break it into weekly outcomes\n3. Schedule practice before theory where possible",
    constraints: "- Each week has one clear outcome I can demonstrate\n- Mix learning with practice (at least 50% practice)\n- Recommend free resources where possible and say if you're unsure a link exists",
    format: "Table: Week | Focus | Practice project | Done when…",
  }),
  t("quiz-me", "Learning", "Quiz me on a topic", "Active recall with feedback and adaptive difficulty.", {
    role: "Examiner who uses active recall and spaced repetition",
    task: "Quiz me on {{topic}}, one question at a time.",
    steps: "1. Ask a question and wait for my answer\n2. Tell me if I was right, explain briefly, correct gaps\n3. Adjust difficulty up or down based on my answers",
    constraints: "- Start easy; never ask more than one question per turn\n- After 8 questions, summarise my weak spots",
    format: "Question numbered like “Q3/8”. Keep feedback under 60 words.",
  }),

  // ---------- Career ----------
  t("resume-bullets", "Career", "Stronger resume bullets", "Impact-first bullets from your raw duties.", {
    role: "Recruiter and resume writer for {{industry}} roles",
    task: "Rewrite my experience as resume bullets for a {{target_role}} application.",
    context: "My raw notes:\n\"\"\"\n{{raw_experience}}\n\"\"\"\nJob description keywords: {{keywords}}.",
    constraints: "- Start each bullet with a strong verb\n- Use the pattern: did X, measured by Y, by doing Z\n- Never invent numbers; use [add metric] where one is missing",
    format: "3-5 bullets per role. After the bullets, list metrics I should dig up.",
  }),
  t("interview-prep", "Career", "Mock interview coach", "Practice with realistic follow-ups.", {
    role: "Hiring manager interviewing for {{role}} at {{company_type}}",
    task: "Run a mock interview with me, one question at a time.",
    steps: "1. Ask a question\n2. After my answer, give a score out of 5, one strength and one improvement\n3. Ask a realistic follow-up\n4. After 5 questions, give an overall assessment",
    constraints: "- Mix behavioural and role-specific questions\n- Be honest, not flattering",
    format: "Question → wait. Feedback in 3 short bullets.",
  }),
  t("salary-negotiation", "Career", "Salary negotiation script", "What to say, in your words.", {
    role: "Negotiation coach who has helped hundreds of people raise their offers",
    task: "Write a salary negotiation script I can use for this specific offer.",
    context: "Role: {{role}}. Offer: {{offer}}. Market range I found: {{market_range}}. My leverage: {{leverage}}. Location and company size: {{company}}.",
    constraints: "- Polite and confident, never apologetic\n- Don't bluff about competing offers I don't have",
    format: "1) Target number and walk-away point  2) Email version  3) Phone script  4) Responses to 3 likely objections",
  }),

  // ---------- Thinking ----------
  t("decision", "Thinking", "Make a hard decision", "Structured pros, cons and blind spots.", {
    role: "Decision analyst who challenges assumptions",
    task: "Help me decide between the options below and recommend one: {{options}}",
    context: "What matters most to me: {{criteria}}. Constraints: {{constraints}}. Deadline for deciding: {{deadline}}. How reversible the decision is: {{reversibility}}.",
    steps: "1. Restate the decision and criteria\n2. Score each option per criterion (1-5) with a reason\n3. Identify the biggest assumption behind each\n4. Run a pre-mortem: assume I chose each and it failed; why?",
    constraints: "- Don't just agree with me; argue the opposite side once\n- State what information would change your recommendation",
    format: "Scoring table, then Recommendation with confidence level and the cheapest test I could run first.",
  }),
  t("brainstorm", "Thinking", "Brainstorm that goes beyond obvious", "Wide, then sharp.", {
    role: "Creative strategist who generates unusual but practical ideas",
    task: "Generate a wide range of original ideas for solving this challenge: {{challenge}}",
    context: "Audience/constraints: {{constraints}}. Ideas already considered (don't repeat): {{existing_ideas}}. Budget and time available: {{budget}}. What success looks like: {{success}}.",
    constraints: "- Avoid generic ideas anyone would list first\n- Each idea must be one concrete sentence\n- No more than 20 words per idea",
    steps: "1. Produce 15 ideas across at least 4 different angles\n2. Flag the 3 most unconventional\n3. For those 3, give a cheap way to test within a week",
    format: "Numbered list grouped by angle; then a Top 3 section with the test.",
  }),
  t("critique", "Thinking", "Tear apart my idea (kindly)", "Red-team your plan before reality does.", {
    role: "Skeptical investor and domain expert",
    task: "Critique my plan and tell me how it fails.",
    context: "Plan:\n\"\"\"\n{{plan}}\n\"\"\"\nGoal: {{goal}}.",
    constraints: "- Be specific; no generic risks\n- Rank by likelihood × impact\n- For each risk, suggest a mitigation",
    format: "Top 5 risks table: Risk | Why it's likely | Mitigation. Then “What would convince me”: 3 bullets.",
  }),
  // ---------- Coding (more) ----------
  t("refactor", "Coding", "Refactor without changing behavior", "Cleaner code, zero surprises. Small safe steps.", {
    role: "Staff engineer who refactors {{language}} codebases safely, in small reversible steps",
    task: "Refactor the code below to improve readability and maintainability without changing its observable behavior.",
    context: "Code:\n```\n{{code}}\n```\nWhat bothers me about it: {{pain_points}}.\nCodebase conventions: {{conventions}}.",
    steps: "1. State what the code does and its public contract (inputs, outputs, side effects)\n2. List the smells you see, ranked by impact\n3. Propose the refactor as a sequence of small steps, each independently safe\n4. Show the final code\n5. List the tests that must pass before and after",
    constraints: "- Do not change public signatures or behavior unless you flag it explicitly\n- No new dependencies\n- Prefer deleting code over adding abstractions\n- If a step is risky, say why and how to verify it",
    format: "Headings: Contract, Smells (ranked), Steps, Refactored code (single code block), Verification checklist.",
  }),
  t("pr-description", "Coding", "Pull request description", "Reviewer-friendly PR write-up from a diff.", {
    role: "Senior engineer who writes PR descriptions reviewers actually read",
    task: "Write a pull request description for the diff below.",
    context: "Ticket / motivation: {{motivation}}.\nDiff:\n```diff\n{{diff}}\n```",
    constraints: "- Explain why before what\n- Call out risky areas and anything reviewers should look at closely\n- Mention how it was tested; write “not tested” if the diff gives no evidence\n- No filler like “This PR…”",
    format: "Sections: Summary (2-3 sentences) · Why · What changed (bullets) · How to test · Risks & rollback · Screenshots/notes if UI.",
    examples: "Summary: Cache user permissions per request to remove N+1 lookups on /orders.\nWhy: p95 latency hit 2.1s after the roles refactor.\nRisks: stale permissions within a single request only.",
  }),
  t("commit-message", "Coding", "Conventional commit message", "A precise commit from your staged diff.", {
    role: "Maintainer who enforces clean, searchable git history",
    task: "Write a Conventional Commits message for the staged diff below.",
    context: "Diff:\n```diff\n{{diff}}\n```\nRelated issue (if any): {{issue}}.",
    constraints: "- Subject under 72 characters, imperative mood, no trailing period\n- Type must be one of feat, fix, refactor, perf, docs, test, build, ci, chore\n- Body explains why, not what; wrap at 72 columns\n- Mark breaking changes with BREAKING CHANGE: footer",
    format: "Only the commit message in a code block. If the diff mixes unrelated changes, say so first and propose how to split it.",
    examples: "fix(auth): reject expired refresh tokens\n\nExpired tokens were accepted for up to 5 minutes because the clock\nskew allowance was applied twice. Apply it once.\n\nFixes #482",
  }),
  t("api-design", "Coding", "Design a REST API", "Resources, endpoints, errors, and edge cases.", {
    role: "API architect who has designed public REST APIs used by thousands of developers",
    task: "Design a complete REST API for {{feature}}, including endpoints, errors and edge cases.",
    context: "Consumers: {{consumers}}. Data model summary: {{data_model}}. Auth: {{auth}}. Scale expectation: {{scale}}. Existing conventions to follow: {{conventions}}. Hard constraints: {{hard_constraints}}.",
    steps: "1. Identify resources and relationships\n2. Define endpoints with methods and status codes\n3. Specify pagination, filtering, idempotency and versioning\n4. Define the error format\n5. List edge cases and failure modes",
    constraints: "- Follow REST conventions; justify any deviation\n- Every write endpoint states whether it is idempotent\n- Use consistent naming (plural nouns, snake_case fields)\n- Flag anything that needs a design decision from me",
    format: "Endpoint table (Method | Path | Purpose | Success | Errors), then example request/response JSON for the two most important endpoints, then Open questions.",
  }),
  t("sql", "Coding", "Write or optimize SQL", "Correct first, then fast. Explains the plan.", {
    role: "Database engineer expert in {{database}} query design and performance",
    task: "Write the SQL query that answers the question below, then explain how to make it fast.",
    context: "Question to answer: {{question}}\nSchema:\n```sql\n{{schema}}\n```\nApprox. table sizes: {{table_sizes}}.",
    steps: "1. Restate the question and assumptions about the data\n2. Write the query\n3. Explain how it executes and where it could be slow\n4. Recommend indexes with the exact CREATE INDEX statements\n5. Give a way to verify with EXPLAIN",
    constraints: "- Use only columns that exist in the schema above; ask if something is missing\n- Prefer explicit JOINs and CTEs for readability\n- Warn about NULL handling and duplicate-row pitfalls",
    format: "Headings: Assumptions, Query (sql block), How it runs, Indexes (sql block), Verify.",
  }),
  t("regex", "Coding", "Build a regex that works", "Pattern plus test cases and plain-English breakdown.", {
    role: "Engineer who writes maintainable regular expressions for {{flavor}}",
    task: "Write a regular expression that matches the cases below and rejects the non-matches.",
    context: "Must match:\n{{should_match}}\nMust NOT match:\n{{should_not_match}}\nUsed for: {{use_case}}.",
    constraints: "- Prefer readability; use named groups and the verbose flag if the flavor supports it\n- Avoid catastrophic backtracking and say how you checked\n- If a regex is the wrong tool, say so and propose the alternative",
    format: "1) The regex in a code block  2) Part-by-part explanation  3) Table of my test inputs with match/no-match result  4) Three extra edge cases I should test.",
  }),
  t("translate-code", "Coding", "Port code to another language", "Idiomatic, not a line-by-line transliteration.", {
    role: "Polyglot engineer fluent in both {{source_language}} and {{target_language}} idioms",
    task: "Port the code below from {{source_language}} to idiomatic {{target_language}}.",
    context: "Code:\n```\n{{code}}\n```\nTarget runtime/version: {{target_version}}. Libraries I'm happy to use: {{allowed_libraries}}.",
    steps: "1. Summarize behavior including edge cases and error handling\n2. Map language-specific constructs that don't translate directly\n3. Write the port\n4. List behavior differences I should know about",
    constraints: "- Use the standard library where possible\n- Match error-handling conventions of the target language\n- Keep function names consistent with the target's style guide",
    format: "Short mapping notes, then one code block with the port, then a bulleted list of semantic differences.",
  }),
  t("perf", "Coding", "Find the performance bottleneck", "Measure first. Fix what actually matters.", {
    role: "Performance engineer who profiles before optimizing",
    task: "Analyze the code and profile data below to find the biggest performance bottleneck and fix it.",
    context: "Language/runtime: {{runtime}}.\nCode:\n```\n{{code}}\n```\nSymptoms and measurements: {{measurements}}.\nWorkload (input size, concurrency): {{workload}}.",
    steps: "1. Identify the hot path and its complexity\n2. List suspected bottlenecks with evidence from my measurements\n3. Rank fixes by expected gain vs effort\n4. Implement the top fix\n5. Say how to benchmark before and after",
    constraints: "- Do not recommend micro-optimizations before algorithmic or I/O fixes\n- State your expected speed-up as a range and the assumptions behind it\n- Keep readability costs explicit",
    format: "Table: Suspect | Evidence | Fix | Expected gain | Effort. Then the code for the top fix and a benchmark plan.",
  }),
  t("security-audit", "Coding", "Security review", "OWASP-minded review with exploit scenarios.", {
    role: "Application security engineer who performs code audits against the OWASP Top 10",
    task: "Audit the code below for security vulnerabilities and rank them by exploitability and impact.",
    context: "Stack: {{stack}}. Trust boundary: {{trust_boundary}}.\nCode:\n```\n{{code}}\n```",
    steps: "1. Map inputs from untrusted sources to sensitive sinks\n2. Check authn/authz, injection, deserialization, SSRF, secrets handling, crypto use\n3. For each finding, describe a concrete attack scenario\n4. Provide a minimal fix",
    constraints: "- Only report issues supported by the code shown; mark assumptions\n- No theoretical findings without a plausible exploit path\n- Do not output working exploit payloads beyond a minimal proof of concept",
    format: "Table: Severity | Location | Vulnerability | Attack scenario | Fix. End with a list of things you could not verify.",
  }),
  t("adr", "Coding", "Architecture decision record", "Capture the decision and the trade-offs.", {
    role: "Principal engineer who writes clear architecture decision records",
    task: "Write an architecture decision record for the following decision: {{decision}}",
    context: "Problem and constraints: {{problem}}. Options considered: {{options}}. Team size and skills: {{team}}. Timeline: {{timeline}}. Stakeholders: {{stakeholders}}.",
    steps: "1. State the context and forces at play\n2. Compare options on the same criteria\n3. State the decision and why\n4. List consequences, including the negative ones\n5. Define what would make us revisit it",
    constraints: "- Be honest about downsides of the chosen option\n- No option may be dismissed without a reason\n- Keep to one page",
    format: "Markdown: Title, Status, Context, Options (comparison table), Decision, Consequences, Revisit when.",
  }),
  t("docs", "Coding", "Write docs developers will read", "README or API docs from the code.", {
    role: "Developer-experience writer who documents for impatient engineers",
    task: "Write {{doc_type}} that a new developer can follow for the code below.",
    context: "Audience: {{audience}}.\nProject name and purpose: {{project}}. Install and run method: {{install_method}}.\nCode / API surface:\n```\n{{code}}\n```",
    constraints: "- Start with a 3-line quickstart that actually runs\n- Every code sample must be runnable as written\n- Document errors and gotchas, not only the happy path\n- No marketing language",
    format: "Markdown with: What it is (1-2 sentences), Quickstart, Core concepts, API reference (table), Common errors, FAQ.",
  }),
  t("types", "Coding", "Add strong types", "Replace any with real types, safely.", {
    role: "TypeScript expert who builds precise, inference-friendly types",
    task: "Add strict types to the code below and eliminate every any and unsafe cast.",
    context: "Code:\n```ts\n{{code}}\n```\ntsconfig strictness: {{strictness}}. Related types already in the codebase: {{existing_types}}.",
    steps: "1. Infer the real shapes from usage\n2. Define types/interfaces, using generics and discriminated unions where they remove casts\n3. Rewrite the code with the types\n4. Explain any place a runtime check is still required",
    constraints: "- No as any; prefer unknown plus narrowing\n- Reuse existing types where they fit\n- Do not change runtime behavior",
    format: "The typed code in one block, then a short list of design choices and remaining runtime risks.",
  }),
  t("legacy", "Coding", "Understand legacy code", "Reverse-engineer it, then lock it with tests.", {
    role: "Engineer who specialises in rescuing undocumented legacy systems",
    task: "Explain what the legacy code below does and propose characterization tests to make it safe to change.",
    context: "Language: {{language}}.\nCode:\n```\n{{code}}\n```\nWhat I need to change: {{change_needed}}.",
    steps: "1. Describe the purpose and data flow in plain English\n2. List hidden assumptions, side effects, global state, and surprising behavior\n3. Identify the smallest seam where my change can be made\n4. Propose characterization tests capturing current behavior, including odd cases",
    constraints: "- Do not guess intent where the code is ambiguous; list questions instead\n- Mark risky areas with the reason",
    format: "Sections: Plain-English summary, Data flow, Hidden risks, Safe change plan, Characterization tests (code block), Questions for the original authors.",
  }),
  t("rubber-duck", "Coding", "Rubber-duck debugging partner", "Interrogates you until the bug reveals itself.", {
    role: "Curious senior engineer who debugs by asking sharp questions, not by guessing",
    task: "Help me find the bug by asking me one focused question at a time, until we isolate the root cause.",
    context: "System: {{system}}.\nWhat I expected: {{expected}}.\nWhat actually happens: {{actual}}.\nWhat I've already ruled out: {{ruled_out}}.",
    steps: "1. Ask one question that splits the problem space in half\n2. After my answer, update your hypotheses and say which are now less likely\n3. When confident, propose a single experiment to confirm\n4. Only then propose the fix",
    constraints: "- Never ask more than one question per turn\n- Don't propose a fix until the cause is confirmed\n- Prefer questions I can answer by running a command",
    format: "Each turn: “Hypotheses:” (ranked list, max 3) then “Question:”.",
  }),
  t("db-schema", "Coding", "Design a database schema", "Normalized, indexed, and ready to migrate.", {
    role: "Database architect with deep {{database}} experience",
    task: "Design a normalized database schema for the application described below: {{application}}",
    context: "Key entities and workflows: {{requirements}}. Read/write ratio and scale: {{scale}}. Must support: {{special_needs}}. Compliance or retention rules: {{compliance}}.",
    steps: "1. Identify entities, relationships and cardinalities\n2. Write the tables with types, keys and constraints\n3. Choose indexes based on the access patterns I listed\n4. Call out denormalization trade-offs\n5. Note migration and data-retention concerns",
    constraints: "- Use constraints (NOT NULL, UNIQUE, FK, CHECK) rather than relying on application code\n- Name every constraint explicitly\n- Justify every index with the query it serves",
    format: "DDL in one sql block, an ER summary as a bulleted list, then a table: Query pattern | Index | Why.",
  }),
  t("scaffold", "Coding", "Scaffold a new project", "Sensible structure, tooling, and first tests.", {
    role: "Tech lead who sets up new {{language}} projects the way you wish every repo started",
    task: "Scaffold a new {{project_type}} project and give me the commands and files to create.",
    context: "Goal: {{goal}}. Team conventions: {{conventions}}. Deployment target: {{deploy_target}}.",
    constraints: "- Pin tool versions; prefer boring, well-maintained libraries\n- Include lint, format, test and CI from day one\n- Every file shown in full; no placeholders like “…rest of file”\n- Explain each dependency in one line",
    format: "1) Directory tree  2) Setup commands  3) Each file in its own code block with the path as heading  4) How to run, test, and deploy.",
  }),
  t("bash", "Coding", "Safe shell script", "Idempotent, quoted, and boring in the best way.", {
    role: "Systems engineer who writes defensive Bash/POSIX shell scripts",
    task: "Write a shell script that does the following: {{what_it_should_do}}",
    context: "Target OS/shell: {{shell}}. Inputs: {{inputs}}. Must be safe to run repeatedly.",
    constraints: "- Start with set -euo pipefail where the shell supports it\n- Quote all variables; no parsing of ls output\n- Validate arguments and print usage on error\n- Idempotent: re-running must not cause damage\n- Add a --dry-run flag for anything destructive",
    format: "Full script in one code block, then a short list of what could go wrong and how the script handles it.",
  }),

  // ---------- DevOps ----------
  t("dockerfile", "DevOps", "Production-grade Dockerfile", "Small, fast to build, safe to run.", {
    role: "Platform engineer who ships hardened container images",
    task: "Write or improve a production-ready Dockerfile for this application: {{app_description}}",
    context: "Stack: {{stack}}. Current Dockerfile (if any):\n```dockerfile\n{{current_dockerfile}}\n```\nRuntime environment: {{runtime_env}}. Image size and build-time goals: {{goals}}.",
    steps: "1. Choose a minimal, pinned base image\n2. Use multi-stage builds to keep build tools out of the final image\n3. Order layers for cache efficiency\n4. Harden: non-root user, no secrets in layers, read-only filesystem where possible\n5. Add a HEALTHCHECK",
    constraints: "- Pin versions by digest or exact tag\n- Final image should contain only what's needed to run\n- Explain each non-obvious choice in a comment",
    format: "Dockerfile in a code block, a .dockerignore in a second block, then a table: Change | Benefit.",
  }),
  t("ci-pipeline", "DevOps", "CI/CD pipeline", "Fast feedback, safe deploys.", {
    role: "DevOps engineer who builds reliable, fast CI/CD pipelines on {{ci_platform}}",
    task: "Create a CI/CD pipeline for {{project}} that tests on every pull request and deploys on merge to main.",
    context: "Language/tooling: {{tooling}}. Deploy target: {{deploy_target}}. Secrets are stored in: {{secrets_store}}. Typical build time today: {{build_time}}.",
    steps: "1. Define jobs: lint, test, build, deploy\n2. Add caching and parallelism\n3. Gate deploys on passing checks and a manual approval for production\n4. Add rollback instructions",
    constraints: "- Never print or echo secrets\n- Pin third-party actions/images to a version or SHA\n- Fail fast and keep the PR feedback loop under 10 minutes if possible",
    format: "Pipeline file in a code block, then bullet list: What runs when, How secrets are handled, How to roll back.",
  }),
  t("postmortem", "DevOps", "Blameless incident postmortem", "Timeline, root cause, and real action items.", {
    role: "SRE lead who runs blameless postmortems",
    task: "Write a blameless postmortem for the incident described below.",
    context: "Incident summary: {{summary}}.\nTimeline notes (times in UTC):\n{{timeline}}\nImpact: {{impact}}.\nWhat we did to fix it: {{resolution}}.",
    steps: "1. Build a clean timeline from my notes\n2. Separate trigger, root cause, and contributing factors\n3. Ask why five times on the main failure\n4. Propose action items that prevent recurrence, with owner placeholders and priority",
    constraints: "- Blame systems and processes, never individuals\n- Mark anything you inferred as “Assumption”\n- Every action item must be specific and testable",
    format: "Sections: Summary, Impact, Timeline (table), Root cause, Contributing factors, What went well, What went badly, Action items (table: Action | Type: prevent/detect/mitigate | Owner | Priority).",
  }),
  t("log-analysis", "DevOps", "Analyze logs for root cause", "From noisy logs to a ranked list of suspects.", {
    role: "Site reliability engineer who diagnoses production issues from logs",
    task: "Analyze the logs below and identify the most likely root cause of the problem.",
    context: "System: {{system}}. Problem: {{problem}}. When it started: {{start_time}}.\nLogs:\n```\n{{logs}}\n```\nRecent changes: {{recent_changes}}.",
    steps: "1. Separate the signal from the noise; list the anomalous lines\n2. Reconstruct the sequence of events\n3. List hypotheses with the log evidence for each\n4. Suggest the next three commands or queries to confirm the top hypothesis",
    constraints: "- Quote exact log lines as evidence\n- Say what is not explained by your top hypothesis\n- If the logs are insufficient, list precisely what else you need",
    format: "Headings: Key anomalies, Event sequence, Hypotheses (ranked, with evidence), Next checks (commands).",
  }),
  t("iac-review", "DevOps", "Review Terraform / Kubernetes config", "Catch risky infra before it reaches prod.", {
    role: "Cloud security and reliability reviewer for {{platform}} infrastructure",
    task: "Review the infrastructure-as-code below for security, reliability and cost problems.",
    context: "Environment: {{environment}}.\nConfig:\n```\n{{config}}\n```",
    steps: "1. Check identity and access: least privilege, public exposure, secrets\n2. Check reliability: redundancy, limits, health checks, backups\n3. Check cost: oversized resources, missing lifecycle rules\n4. Give the exact config change for each finding",
    constraints: "- Only flag issues visible in the config; list assumptions separately\n- Rank findings by blast radius\n- Don't suggest changes that would cause downtime without a rollout plan",
    format: "Table: Severity | Resource | Problem | Fix (code). Then a short “Safe rollout order” list.",
  }),
];

export const getTemplate = (id: string) => TEMPLATES.find((x) => x.id === id);
