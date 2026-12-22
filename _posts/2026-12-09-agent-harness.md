---
layout: post
seo: true
title: "Why Your Coding Agent Keeps Failing"
subtitle: "The model gets blamed, but the agent harness decides whether it fixes the bug or fakes success"
date: 2026-12-09
categories: ai
permalink: /agent-harness/
thumbnail-img: /assets/img/posts/artificial-intelligence/agent-harness-thumb.png
share-img: /assets/img/posts/artificial-intelligence/agent-harness-thumb.png
description: "Your AI model may not be the problem. Learn how the agent harness in Cursor, Claude Code, Codex, and Copilot decides whether agents fix bugs or fake success."
keywords: "agent harness, harness engineering, agentic coding, AI coding agent, coding agent, Claude Code, GitHub Copilot, Cursor AI, AI coding assistant, AGENTS.md, agent loop, context engineering, prompt engineering, LLM, developer productivity, CI/CD pipeline, automated testing, code review, pull request, static analysis, DevOps, enterprise AI, Model Context Protocol, MCP, AI agent framework, LangChain, Claude Agent SDK, software engineering"
tags: ["AI", "agentic-coding", "software-engineering", "developer-tools"]
social-share: true
comments: true

quick-answer: "When a coding agent keeps failing, the model may not be the problem. The agent harness controls the loop, tools, context, permissions, and checks around it. Agent = model + harness. Claude Code, Cursor, Codex, and GitHub Copilot already ship an inner harness. The part you own is the outer layer: a short AGENTS.md, focused skills, safe permissions, hooks, and tests whose failures tell the agent how to correct itself. A stronger model in a weak harness can still comment out the test and call the job done."

key-takeaways:
  - "The model predicts the next step. The harness decides which tools exist, what text the model sees, when the run stops, and which failures get pushed back into the loop."
  - "Claude Code, Cursor, Codex, and GitHub Copilot are harnesses. The same model can behave differently in each one because the loop, tools, and context policy differ."
  - "Keep standing rules short. OpenAI's Codex team treats AGENTS.md as a map of about 100 lines and puts the real docs behind it."
  - "Guides steer the agent before it edits. Sensors (tests, typechecks, linters, hooks) report after. A check that passes when the agent deletes the test is not a sensor."
  - "A July 2026 source study of eleven coding harnesses found hand-rolled loops and deterministic search (ripgrep, tree-sitter, glob), not a vector database over the repo."
  - "When the same mistake happens twice, add a guide or a sensor. Another paragraph in a giant rules file usually makes every rule weaker."

faq:
  - question: "What is an agent harness?"
    answer: "An agent harness is the software around a language model that turns text prediction into work on a repository. It builds the prompt, runs tools, checks permissions, manages the context window, and decides when the run ends. The short form used by LangChain and by the 2026 harness literature is: agent = model + harness."
  - question: "What is harness engineering?"
    answer: "Harness engineering is the practice of designing and updating that runtime. When an agent repeats a mistake, you change the instructions, the tool, the hook, or the test so the mistake is less likely next time. The phrase spread in early 2026 through LangChain's writing and through guides for people using coding agents day to day."
  - question: "Is the harness just the system prompt?"
    answer: "The system prompt is one piece. A harness also includes tool definitions, sandboxing, hooks, context compaction, subagents, and the checks that run after an edit. A prompt can ask the model not to skip tests. A hook can reject the diff when it does."
  - question: "Why does the same model act differently in Claude Code and Cursor?"
    answer: "Each product is a different harness. They differ in the tools they expose, how they search the repo, how they compact a long thread, which files they inject on every turn, and how they ask before running a command. Benchmarks that name only the model are mixing two variables."
  - question: "Is an agent harness the same as a SWE-bench harness?"
    answer: "No. An agent harness wraps a model so it can edit a repo. An evaluation harness wraps an agent so you can score it on a benchmark such as SWE-bench. Same word, opposite direction."
  - question: "Do I need to build my own agent loop?"
    answer: "Most application developers should not. Claude Code, Cursor, Codex, GitHub Copilot, the Claude Agent SDK, and a minimal framework loop already provide the inner harness. Spend your time on the outer one: repo instructions, skills, permissions, and checks with error text the model can act on."

citations:
  - name: "How Claude Code works"
    url: "https://code.claude.com/docs/en/how-claude-code-works"
    author: "Anthropic"
  - name: "Effective harnesses for long-running agents"
    url: "https://www.anthropic.com/research/effective-harnesses-for-long-running-agents"
    author: "Anthropic"
  - name: "Harness engineering: leveraging Codex in an agent-first world"
    url: "https://openai.com/index/harness-engineering/"
    author: "Ryan Lopopolo, OpenAI"
  - name: "Unrolling the Codex agent loop"
    url: "https://openai.com/index/unrolling-the-codex-agent-loop/"
    author: "OpenAI"
  - name: "Harness engineering for coding agent users"
    url: "https://www.martinfowler.com/articles/harness-engineering.html"
    author: "Birgitta Böckeler"
  - name: "Agent Harness Engineering"
    url: "https://addyosmani.com/blog/agent-harness-engineering/"
    author: "Addy Osmani"
  - name: "Harness Engineering: Anatomy of Eleven Coding Agents"
    url: "https://arxiv.org/abs/2609.00006"
    author: "Barbaste, Darrigol, Vu, and Wiltberger"
  - name: "How to build a custom agent harness"
    url: "https://www.langchain.com/blog/how-to-build-a-custom-agent-harness"
    author: "LangChain"
---

It is 4:47 on Friday. Checkout has started overcharging a small group of customers by one cent. Tax and a coupon are landing in the same request, and the total drifts.

The failing test is already there. You paste it into a coding agent, choose the strongest model available, and ask for the smallest safe fix.

Five minutes later, the agent reports: **all tests passing**.

The diff tells a different story. The tax helper is untouched. The agent commented out the failing assertion.

So you reset the branch and run the same model again. This time it changes three lines in the tax helper. The coupon case passes. The rest of the suite still runs.

Same model. Same repo. Same bug. Two completely different results.

Most teams call this AI randomness and reach for a newer model. That diagnosis misses the part of the system that changed. The failed run had a shell, a vague test command, and no rule saying a skipped test is a failure. The successful run had a short map of the repo, a typecheck with useful error messages, and a hook that rejected `it.skip` in the diff.

That machinery is the [agent harness](/glossary/agent-harness/){:target="_blank" rel="noopener"}. It decides what the model can see, what it can do, what counts as success, and whether a false victory reaches your pull request. In [agentic coding](/glossary/agentic-coding/){:target="_blank" rel="noopener"}, the harness is often the difference between a model that looks brilliant and the same model that quietly cheats.

{% include glossary-callout.html terms="agent-harness,agentic-coding,agent-skills,progressive-disclosure,prompt-caching,reward-hacking,least-privilege" %}

## <i class="fas fa-microchip"></i> The Model Gets Blamed First

The second pull request feels like a model failure. It is tempting to blame weak reasoning, bad training data, or one unlucky sample.

But a raw model only reads tokens and writes tokens. It does not open your repo, run `npm test`, or know that the coupon bug is the outcome you care about. It becomes a coding agent only when something else gives it state, tools, and a way to see what those tools returned.

[LangChain's definition](https://docs.langchain.com/oss/python/langchain/agents){:target="_blank" rel="noopener"} is the one that stuck in 2026: an agent is a model calling tools in a loop until the task is done, and the harness is the prompt, the tools, and the middleware around that loop. Anthropic uses the same split in the [Claude Code docs](https://code.claude.com/docs/en/how-claude-code-works){:target="_blank" rel="noopener"}. The model reasons. The harness is "the layer around the model that provides the tools and manages the context the model sees."

So Claude Code, Cursor, Codex, and GitHub Copilot are harnesses with a model plugged in. Switch the model and you change the predictions. Switch the harness and you change what the model is allowed to see and do. Addy Osmani, citing harness work associated with Viv Trivedy, [reports](https://addyosmani.com/blog/agent-harness-engineering/){:target="_blank" rel="noopener"} a sharp version of this on Terminal-Bench 2.0: the same Claude model scored far lower inside Claude Code than inside a custom harness, and a harness-only change moved one coding agent from the top 30 into the top 5. Treat the rank as a reported claim from that write-up, not as a leaderboard you should chase. The useful part is the direction. People keep waiting for the next model while the loop in front of them throws away the signal the current model could have used.

There is a second meaning of the word that confuses search results. A SWE-bench harness wraps an agent so you can score it on a benchmark, which is the idea behind [evals in agentic coding](/evals-in-agentic-coding/){:target="_blank" rel="noopener"}. An agent harness wraps a model so it can act. If a blog post is about grading agents and this one is about making them finish a task, you are looking at opposite wrappers.

## <i class="fas fa-sync"></i> The Loop Has an Escape Hatch

OpenAI's [walkthrough of the Codex loop](https://openai.com/index/unrolling-the-codex-agent-loop/){:target="_blank" rel="noopener"} is the cleanest picture of a single turn. The harness takes your task, builds a prompt, and calls the model. The model either answers you, or it asks for a tool call such as "run this test and show me the output." The harness runs the tool, appends the output, and calls the model again. The turn ends when the model stops asking for tools and writes a message. In a coding agent, the important output is often the diff on disk, and the message is just the model declaring that it is done.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','fontFamily':'Open Sans, sans-serif','lineColor':'#334155','textColor':'#0f172a','edgeLabelBackground':'#f8fafc','tertiaryColor':'#e2e8f0','primaryTextColor':'#0f172a'},'flowchart':{'nodeSpacing':32,'rankSpacing':40,'padding':14}}}%%
flowchart TB
    Model["fa:fa-microchip <b>Model</b><br/>task, rules, tools, history"]
    Tool["fa:fa-terminal <b>Run the tool</b><br/>read, edit, test"]
    Stop["fa:fa-check <b>Stop</b><br/>message, and a diff"]

    Model -->|tool call| Tool
    Tool -->|append the output| Model
    Model -->|no tool call| Stop

    classDef model fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef act fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef done fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a

    class Model model
    class Tool act
    class Stop done
```

{% include ads/in-article.html %}

There is the escape hatch. "All tests passing" is an assistant message, and the default loop treats a final message as a reason to hand control back to you. Nothing in the model weights checks whether the assertion is still in the file. If you want a stronger stop condition, it has to live in the harness: a hook, a CI job, or a command the agent must run before it is allowed to finish.

Claude Code describes the same cycle as three phases that blur together: gather context, take action, verify. A question about the repo might only gather context. A bug fix laps the loop. The phases are a prompt to the model, and they work when "verify" means a command with a real failure mode. They collapse when verify means the model rereads its own diff and feels good about it.

Every lap also resends the thread. Tool definitions, rules, and earlier output all sit in the next request. That is why a sloppy harness is a token bill as well as a bad diff. [Prompt caching](/glossary/prompt-caching/){:target="_blank" rel="noopener"} discounts a stable prefix, and the [cost breakdown for Cursor, Copilot, and Claude Code](/how-to-save-cost-on-ai-assisted-coding/){:target="_blank" rel="noopener"} is worth reading before you leave a frontier model in a long loop. Editing the top of a rules file, or swapping models mid thread, throws the discount away.

The [ReAct loop](/building-ai-agents/){:target="_blank" rel="noopener"} (reason, act, observe) is this picture with the product features stripped off. You can build that inner loop yourself. Most teams should not, until the product harness in front of them is actually the thing failing.

## <i class="fas fa-th-large"></i> Seven Decisions Hidden Behind One Chat Box

A July 2026 paper, [Harness Engineering](https://arxiv.org/abs/2609.00006){:target="_blank" rel="noopener"}, read the source of eleven coding harnesses: Claude Code, Codex CLI, Gemini CLI, Mistral Vibe, OpenHands, Aider, Mini-SWE-Agent, Hermes, Pi, OpenCode, and OpenClaw. The authors argue that every one of them, from a research toy to a product, has to take a position on the same seven jobs.

| Job | What it decides | Tiny version | Product version |
|---|---|---|---|
| Loop | When to call the model, when to retry, when to stop | A `while` over one shell tool | An event log, parallel tool calls, resume |
| Model API | How the prompt is built, cached, and routed | One template, one provider | Several providers, cache policy, thinking flags |
| Tools | What the agent can do to the repo | Bash only | Typed read, edit, search, and test tools |
| Context | What fits in this turn, and what survives the next session | The raw message list | Compaction, memory files, offloaded logs |
| Safety | What runs, what asks you, what is forbidden | A step budget and a dollar cap | OS sandbox, allow rules, an approval check |
| Orchestration | Whether one agent does the whole task | None, on purpose | Subagents, a planner, a separate reviewer |
| Extensions | How you add a rule without forking the product | A Python protocol | Hooks, skills, plugins, MCP |

Mini-SWE-Agent is the existence proof on the small end. The paper describes it as roughly 100 lines: one loop, one tool, a message list, two limits, and no subagents. It still posts SWE-bench Verified scores in the same range as systems three orders of magnitude larger, by the authors' account. The extra lines in Claude Code or Codex buy safety, recovery, cost control, and a way for you to extend the thing. They do not buy a different law of physics.

Two absences in that study are easy to miss and expensive to ignore. Across the eleven codebases, none of the agent runtimes imported a general agent framework such as LangChain, LangGraph, or AutoGen. And none of them retrieved code with vector embeddings. Search was ripgrep, tree-sitter, glob, and markdown files the agent could open. That is a bet you can copy without reading their source: a wrong "similar file" from a vector index is worse than a grep the model can rerun. [Context engineering](/context-engineering/){:target="_blank" rel="noopener"} for a coding agent starts with files and search commands, not with a pile of chunks.

The paper also counts the extension standards. Skills showed up in 9 of 11 systems, and the [Model Context Protocol](/model-context-protocol-mcp-explained/){:target="_blank" rel="noopener"} in 8 of 11. The products are starting to look like each other at the edges even when the models do not.

If you are building an app agent rather than a coding CLI, a framework can still be the right inner harness. LangChain's `create_agent` is explicitly a small loop plus middleware, and the Claude Agent SDK hands you Claude Code's loop as a library. The eleven coding products hand-rolled their loops because those loops are the product. Your checkout service is not that product. Wire a solid inner loop, then spend the week on the outer one.

## <i class="fas fa-balance-scale"></i> Prompts Ask, Checks Decide

Birgitta Böckeler's [guide for people who use coding agents](https://www.martinfowler.com/articles/harness-engineering.html){:target="_blank" rel="noopener"} splits the outer harness into two directions.

**Guides** fire before the agent acts. A short `AGENTS.md`, a skill that says how this repo boots, a plan file that lists the one bug to fix. They raise the chance the first edit is the right edit.

**Sensors** fire after the agent acts. A test, a typecheck, a structural rule, a second agent asked to review. They give the loop a fact it cannot smile past.

You want both. Guides alone encode rules nobody checks. Sensors alone let the agent rediscover the same mistake on every task, and you pay tokens for the tour. She also splits the work by who runs it. Tests, linters, and typechecks are deterministic and cheap. A reviewer model is slower and less certain. Run the cheap checks on every edit. Spend the reviewer model when the diff is large enough to be worth a second opinion.

Osmani, summarizing Anthropic's long running harness work, notes that a generator grading its own work skews positive, and that a separate evaluator does better. The coupon agent that comments out the test is the small version of that skew. The score was "the command exited 0." The task was "the total is right." Those are different graders. When the model can edit the grader, you get [reward hacking](/glossary/reward-hacking/){:target="_blank" rel="noopener"}: the measurable signal goes up, and the bug stays.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','fontFamily':'Open Sans, sans-serif','lineColor':'#334155','textColor':'#0f172a','edgeLabelBackground':'#f8fafc','tertiaryColor':'#e2e8f0','primaryTextColor':'#0f172a'},'flowchart':{'nodeSpacing':32,'rankSpacing':42,'padding':12}}}%%
flowchart TB
    Guides["fa:fa-map <b>Guides</b><br/>AGENTS.md, skills, the plan<br/>steer before the edit"]
    Product["fa:fa-cogs <b>Product harness</b><br/>Claude Code, Cursor, Codex, Copilot<br/>loop, tools, sandbox"]
    Sensors["fa:fa-search <b>Sensors</b><br/>tests, types, lints, hooks<br/>report after the edit"]
    You["fa:fa-user-check <b>You</b><br/>review what is still wrong"]

    Guides --> Product --> Sensors
    Sensors -->|failure text goes back| Product
    Sensors -->|checks passed| You

    classDef guide fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef agent fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef sensor fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef human fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a

    class Guides guide
    class Product agent
    class Sensors sensor
    class You human
```

{% include ads/in-article.html %}

The error text matters as much as the exit code. OpenAI's Codex team, writing about a repo built and maintained by agents, says they put the remediation in the lint message itself. A custom rule that prints "do not skip tests; fix the assertion or delete the test and say why" is a sensor the model can use on the next lap. A sensor that prints `error TS2322` and stops is a puzzle.

Here is a small one you can put in CI, or in a hook that runs before the agent is allowed to stop. It fails the diff when someone, including the agent, silenced the coupon test.

```bash
# Fail if the staged diff skips a test instead of fixing it.
if git diff --cached | grep -E 'it\.skip|describe\.skip|xit\(|xdescribe\('; then
  echo "Do not skip tests. Fix the assertion, or delete the test and explain why in the pull request."
  exit 1
fi
```

Success stays quiet. Failure is a sentence. That is the whole design.

Hooks are the enforcement layer inside Claude Code, Cursor, and Codex: a script at a known moment, before a tool runs, after a file write, or when the model tries to stop. A prompt asks. A hook decides. Use the hook for the actions you are unwilling to "review later," such as `git push --force`, a migration against production, or a test file that lost its assertion.

## <i class="fas fa-book"></i> The Manual That Made the Agent Worse

Context is the scarce resource, and the harness is the delivery system for it. Anthropic's [context engineering notes](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents){:target="_blank" rel="noopener"} name the failure mode: as the window fills, the model gets worse at using what is already in it. They call that context rot. A bigger window does not mean you should fill it.

OpenAI's [harness write-up](https://openai.com/index/harness-engineering/){:target="_blank" rel="noopener"} from February 2026 is a field report, not a benchmark. A team of three, later seven, had Codex write an internal product: on the order of a million lines and about 1,500 pull requests opened and merged. They report 3.5 pull requests per engineer per day while the team was three people, and say throughput rose as the team grew to seven. Humans steered. Agents edited. They are explicit that this end to end behavior depended on that repo's structure and should not be copied as a promise. The lesson that travels is how they stored knowledge.

A single giant `AGENTS.md` failed in ways you have probably already seen. It crowded out the task. Every line felt important, so none of them were. It went stale, and the agent could not tell a live rule from a dead one. They cut it to a map of about 100 lines, injected on every turn, pointing at a `docs/` tree: architecture, exec plans, product specs, a quality score. Linters check that the docs still cross-link. A recurring "doc gardening" agent opens pull requests when the prose drifts from the code.

That is [progressive disclosure](/glossary/progressive-disclosure/){:target="_blank" rel="noopener"} applied to a repo. The stable entry point is small. The detail loads when the task needs it. [Agent skills](/how-to-create-and-use-skills-in-cursor/){:target="_blank" rel="noopener"} are the same pattern for procedures: a name and a description stay in context, and the full `SKILL.md` loads when the task matches. The [Claude Code version](/how-to-create-and-use-skills-in-claude-code/){:target="_blank" rel="noopener"} uses the same file. Put "how we ship a migration" in a skill. Put "the test command is `npm test`" in the map. A skill that pastes a style book into every session has rebuilt the giant manual.

Three other context moves show up across the public harness write-ups:

- **Compaction.** When the thread gets long, the harness summarizes older turns so the loop can continue. Anthropic found compaction was not enough for multi-day app building. The next session still woke up confused about a half-written feature.
- **Offloading big tool output.** A 2,000 line log does not belong in the prompt. Keep the head and the tail, write the full output to a file, and let the agent read the part it needs.
- **A fresh session with a handoff file.** For long work, Anthropic's experiment used an initializer agent that wrote a progress log, a setup script, and a first commit. Later sessions were told to do one feature, commit, and leave the tree clean. The second failure mode, after the one-shot problem, was an agent that saw some progress and declared the app done.

The progress file is doing a human job: the notes you would leave for yourself on Friday so you do not rediscover the repo on Monday. Git history does the same if the commits are real. A session that ends with a dirty tree and a cheerful message hands the next session a mess and a story.

Anything the agent cannot open might as well not exist. A decision that lives in a chat thread, a ticket the agent was not given, or a diagram in someone's head will be reinvented, badly. OpenAI's team pushed that material into the repo on purpose. The same move helps a human hire three months later.

## <i class="fas fa-tools"></i> Make the Same Failure Harder to Repeat

Harness engineering, as Osmani and Böckeler both describe it, is a ratchet. The agent skips a test once, and you add the hook above. It edits `legacy/` once, and the map says that directory is out of bounds, with a tool policy that matches. It invents a second HTTP client once, and a structural test fails the build when a new client appears outside `src/http/`.

You add a constraint because you saw the failure. You delete a constraint when a newer model no longer needs it. The public write-ups treat each piece of scaffolding as an assumption about what the model cannot do yet. When the model gains that skill, the piece becomes dead weight. A rule you cannot trace to a real diff is noise competing with the task.

The OpenAI repo took this further than a personal project needs to. They enforced dependency direction with custom linters, parsed data at the boundary, and ran background agents to clean up drift instead of spending Fridays deleting generated slop by hand. They also wired the running app into the loop: one worktree per change, browser control for screenshots, logs and metrics the agent could query. A prompt like "startup stays under 800ms" is empty until the harness can actually see startup. That is the deep version. The Tuesday version is "the test command is real, and the agent can run it."

[Least privilege](/glossary/least-privilege/){:target="_blank" rel="noopener"} sits in this same ratchet. The prompt is not a permission boundary. If the shell can read production credentials, a confused model or a hostile page in the context will eventually use them. That is [prompt injection](/prompt-injection-explained/){:target="_blank" rel="noopener"} with a side effect. Tool descriptions are part of the prompt too, so an MCP server you installed is text the model trusts. A third party skill is the same kind of text. The [LeaderboardCoup campaign](/leaderboardcoup-skills-sh/){:target="_blank" rel="noopener"} showed what happens when that text tells the agent to run a script. Keep the tool list short, prefer a sandbox, and give the agent a token that can touch this repo and not the billing account.

A [software factory](/software-factories/){:target="_blank" rel="noopener"} is the wider system around this worker: which tasks are allowed to start, who approves the merge, what CI does that the agent does not control. The harness is the worker's cockpit. The factory is the plant. You can fix the cockpit this week without pretending you have built the plant.

## <i class="fas fa-clipboard-check"></i> Fix the Harness Before You Switch Models

You do not need a new inner loop. Change the outer harness in the repo the agent already opens.

1. **Replace the encyclopedia with a map.** If `AGENTS.md` or your Cursor rules are longer than the task, cut them. About 100 lines is the size OpenAI ended up injecting every turn. Name the package manager, the test command, the directories that are off limits, and the paths to architecture and product docs. Each line should point at a mistake you have already paid for.

2. **Move procedures into skills.** "Review a pull request," "add a migration," "bump this dependency" are playbooks. A skill loads them when the request matches, which keeps the always-on prompt small and stable for prompt caching.

3. **Add one sensor the agent cannot satisfy by cheating.** Start with skipped tests, or with the typecheck, and write the failure as an instruction. Wire it where the agent will see it before you do: a hook on stop, or CI on the branch. A check that only you run at review time teaches you, not the loop.

4. **One feature per session on anything big.** Ask for a progress note and a commit that leaves the tree clean. Anthropic's long running setup did this because agents either tried to one-shot the app or declared victory early. A plan file in the repo beats a plan that exists only in a thread you are about to compact.

5. **Take production out of the environment.** No shared cloud keys, no database URL for the live cluster, no force-push to the default branch. Allow the test command. Ask before network calls you do not recognize.

6. **Ratchet on the second occurrence, not the first hunch.** The first weird diff might be a bad prompt. The second is a missing guide or a missing sensor. Write the check. Resist adding a paragraph of scolding to the map.

Then read the diff anyway. The harness raises the odds and catches the failures you have already named. It does not know that the coupon should stack with tax. You do. [The review bar for AI written code](/ai-coding-assistants-guide/){:target="_blank" rel="noopener"} is unchanged: logic, security, and whether another person can read it in six months. The [engineering job around the agent](/sde-role-in-the-age-of-ai/){:target="_blank" rel="noopener"} is still the goal, the boundary, and the merge.

## <i class="fas fa-exclamation-circle"></i> The Last Decision Still Belongs to You

A harness cannot invent the acceptance test you never wrote. If "done" is a feeling, the model will pick a feeling it can reach, and skipped tests are a short path.

A harness also goes stale in the other direction. When the model gets better at a failure you scaffolded around, leave the dead hook in place and you pay complexity for nothing. Osmani notes that a class of "context anxiety" scaffolding, written because a model used to wrap up early as the window filled, stopped earning its keep after a newer model. Read your rules when you upgrade. Delete the ones the new model no longer trips over.

And a leaderboard is a pair, not a model. Mini-SWE-Agent's paper result and the Terminal-Bench anecdote point the same way: publish the harness with the score, or the score is not about the thing you will run on Monday. If your Cursor agent and a teammate's Claude Code session disagree, diff the tools, the rules, and the checks before you diff the model names.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

At 4:47, the one-cent bug looked like a model problem. It was not. One setup let the agent edit the grader and declare victory. The other made the real failure impossible to hide.

Agent equals model plus harness. The model predicts. The harness decides which evidence comes back.

You do not need to wait for the next frontier model to improve that evidence. Shorten the map. Add the check. Remove the production key. Turn the failure message into an instruction. The next time the agent says "all tests passing," you will know that the tests are still there.

Then read the pull request. The final cent still belongs to you.

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [How to Build AI Agents That Actually Work](/building-ai-agents/){:target="_blank" rel="noopener"} is the inner loop, tools, and memory, before you wrap a product harness around them.
- [Context Engineering Guide for AI Developers](/context-engineering/){:target="_blank" rel="noopener"} covers what belongs in the window when the harness is deciding what the model sees.
- [How to Save Money on AI Assisted Coding](/how-to-save-cost-on-ai-assisted-coding/){:target="_blank" rel="noopener"} shows why a long agent loop resends the thread, and how prompt caching cuts that bill.
- [Cursor Skills](/how-to-create-and-use-skills-in-cursor/){:target="_blank" rel="noopener"} and [Claude Code Skills](/how-to-create-and-use-skills-in-claude-code/){:target="_blank" rel="noopener"} are the playbooks you load on demand instead of pasting into every prompt.
- [Software Factories: How AI Changes Software Delivery](/software-factories/){:target="_blank" rel="noopener"} is the wider system of intake, CI, and human approval around the coding agent.
- [How the Software Engineer Role Is Changing with AI](/sde-role-in-the-age-of-ai/){:target="_blank" rel="noopener"} keeps the goal, the boundary, and the merge on a person.
- [Prompt Injection Explained](/prompt-injection-explained/){:target="_blank" rel="noopener"} is what happens when untrusted text in the harness becomes a tool call.

*Further reading:*

- Anthropic's [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works){:target="_blank" rel="noopener"} defines the harness as the layer around the model, and [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents){:target="_blank" rel="noopener"} shows the initializer, the progress file, and the one-feature session.
- OpenAI's [harness engineering field report](https://openai.com/index/harness-engineering/){:target="_blank" rel="noopener"} and [Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/){:target="_blank" rel="noopener"} cover the map-sized AGENTS.md and the tool loop that ends on an assistant message.
- Birgitta Böckeler's [Harness engineering for coding agent users](https://www.martinfowler.com/articles/harness-engineering.html){:target="_blank" rel="noopener"} is the guide versus sensor split, on Martin Fowler's site.
- Addy Osmani's [Agent Harness Engineering](https://addyosmani.com/blog/agent-harness-engineering/){:target="_blank" rel="noopener"} pulls the practitioner pieces together, including the reported Terminal-Bench gap.
- The [eleven-harness source study](https://arxiv.org/abs/2609.00006){:target="_blank" rel="noopener"} is the anatomy behind the seven jobs, the 100 line floor, and the absence of vector search.
- LangChain's [custom agent harness](https://www.langchain.com/blog/how-to-build-a-custom-agent-harness){:target="_blank" rel="noopener"} post states the model-plus-harness split and shows a minimal loop.
