---
layout: post
seo: true
title: "The AI Coding Eval Problem Nobody Talks About"
subtitle: "The truth behind misleading SWE-bench scores, and how evals reveal whether Cursor, Claude Code, or Codex actually got better"
date: 2026-12-11
categories: ai
permalink: /evals-in-agentic-coding/
thumbnail-img: /assets/img/posts/artificial-intelligence/evals-in-agentic-coding-thumb.png
share-img: /assets/img/posts/artificial-intelligence/evals-in-agentic-coding-thumb.png
description: "Learn how evals work in agentic coding. See why SWE-bench scores mislead, how pass@k and graders work, and how to build your own eval suite for Claude Code, Cursor, and Codex."
keywords: "evals in agentic coding, agentic coding evals, evals for coding agents, AI agent evaluation, how to evaluate AI coding agents, coding agent benchmarks, SWE-bench, SWE-bench Verified, SWE-bench Pro, Terminal-Bench, pass@k, pass^k, LLM as a judge, LLM evaluation, AI evals, eval harness, regression testing, agentic coding, AI coding agent, Claude Code, Cursor AI, OpenAI Codex, GitHub Copilot, AGENTS.md, agent harness, reward hacking, CI/CD pipeline, automated testing, unit testing, GitHub Actions, code review, pull request, developer productivity, software testing, test automation, MLOps, LLMOps, AI observability"
tags: ["AI", "agentic-coding", "evals", "testing", "software-engineering"]
social-share: true
comments: true

quick-answer: "Evals are automated tests for your coding agent. You keep a small bank of real tasks from your own repo, run the agent on each one in a clean checkout, and score the result with graders: unit tests first, static checks next, and an LLM rubric for code quality. Run every task several times, because the same agent gives different results on the same task, and track pass@1 and pass^k. Run the suite before you change the model, the AGENTS.md file, a skill, or a hook. Public benchmarks like SWE-bench measure a model on someone else's tasks, and OpenAI has already stopped reporting SWE-bench Verified because of flawed tests and contamination."

key-takeaways:
  - "Without evals, every change to your coding agent setup is judged by feel. With evals, you get a before and after number you can trust."
  - "An eval has a task, a clean environment, and a grader. Run each task several times, because agents are not deterministic."
  - "pass@k is the chance of at least one success in k tries. pass^k is the chance of success every time. One research setup scored 34.4% pass@1, 52.9% pass@5, and only 15.5% pass^5."
  - "SWE-bench Verified had flawed tests and leaked solutions. OpenAI stopped reporting it in February 2026, then retracted its SWE-bench Pro recommendation in July after estimating about 30% of tasks were broken."
  - "METR found maintainer merge decisions about 24 percentage points lower than the SWE-bench automated grader. Passing tests is not the same as a mergeable pull request."
  - "Grade the outcome, not the path. Copy the real tests in after the agent finishes, reject skipped or deleted tests, and read the transcripts to catch broken tasks and reward hacking."
  - "Start with 20 to 50 tasks pulled from real bugs and reverted commits. A small suite you run on every change beats a big one you never run."

faq:
  - question: "What are evals in agentic coding?"
    answer: "Evals are automated tests for the behavior of a coding agent. You give the agent a fixed set of tasks, run it in a clean environment, and score the result with graders such as unit tests, linters, or a rubric. They tell you whether a change to the model, prompt, AGENTS.md file, skills, or harness made the agent better or worse on the work you actually do."
  - question: "How do I evaluate an AI coding agent?"
    answer: "Collect 20 to 50 real tasks from your own bug tracker and git history. For each one, write a clear prompt and keep a reference solution plus tests that prove it works. Run the agent on every task in a fresh checkout, several times each. Score with unit tests and static checks first, then add an LLM rubric for code quality. Compare pass rates before and after each change."
  - question: "What is the difference between pass@k and pass^k?"
    answer: "pass@k is the probability that at least one of k attempts succeeds, so it rises as you allow more retries. pass^k is the probability that all k attempts succeed, so it falls as you demand more consistency. They are equal at k=1. Use pass@k when one working answer is enough, and pass^k when users need the agent to work every time."
  - question: "Why did OpenAI stop reporting SWE-bench Verified?"
    answer: "In February 2026 OpenAI said SWE-bench Verified no longer measured frontier coding ability. Its audit of 138 hard problems found that at least 59.4% had flawed tests or unclear descriptions, and all the frontier models it tested could reproduce some original fixes or problem details from training. Scores increasingly reflected exposure to the benchmark, not coding skill."
  - question: "Can I use an LLM as a judge for code?"
    answer: "Yes, but treat it as a second layer, not the first. Code-based graders such as tests and static analysis are faster, cheaper, and easier to debug. Use an LLM judge with a clear rubric for things tests cannot see, like readability or following repo conventions. Calibrate it against human reviews, grade one dimension per judge, and let it answer 'unknown' instead of guessing."
  - question: "How many times should I run each eval task?"
    answer: "More than once. Agent results vary between runs, so a single run can pass or fail by luck. Three to five trials per task is a practical start for a small suite. Report pass@1 and pass^k with the number of trials, and treat small differences between two configurations as noise unless the gap is consistent."
  - question: "Do I need evals if I only use Cursor or Claude Code?"
    answer: "If you only ask for one-off edits, a careful code review is enough. Evals pay off when you change shared setup that many people rely on: the AGENTS.md file, skills, MCP servers, hooks, or the default model. A short eval run tells you whether that change helped before the whole team inherits it."
  - question: "What is an eval harness, and is it the same as an agent harness?"
    answer: "No. An agent harness wraps a model so it can work on a repository. An eval harness wraps an agent so you can run tasks, collect transcripts, and score the results. The words are the same but the direction is opposite. Your eval harness should run the same agent harness you use in daily work, or the score is about something else."

citations:
  - name: "Demystifying evals for AI agents"
    url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"
    author: "Anthropic"
  - name: "Why SWE-bench Verified no longer measures frontier coding capabilities"
    url: "https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/"
    author: "OpenAI"
  - name: "Separating signal from noise in coding evaluations"
    url: "https://openai.com/index/separating-signal-from-noise-coding-evaluations/"
    author: "OpenAI"
  - name: "Many SWE-bench-Passing PRs Would Not Be Merged into Main"
    url: "https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/"
    author: "METR"
  - name: "On Randomness in Agentic Evals"
    url: "https://arxiv.org/html/2602.07150v3"
    author: "arXiv 2602.07150"
  - name: "SWE-bench"
    url: "https://www.swebench.com/"
    author: "SWE-bench team"
---

You change one line in your team's `AGENTS.md`. You tell the agent to "prefer small, focused diffs."

On Tuesday it feels better. The pull requests are shorter. On Thursday a teammate says the agent got worse: it now skips the refactor it needs to make and leaves duplicate code behind. You both have a story. You both have examples. Neither of you has a number.

So the rule stays, or it goes, based on whoever complains louder. A month later someone upgrades the default model and the same argument starts again.

That is the normal state of agentic coding today. We change prompts, skills, hooks, and models all the time, and we judge each change by feel. Software teams stopped doing that for code decades ago. We write tests. The missing piece is the same idea, applied to the agent itself.

That piece is called **evals**. This post covers what evals are in [agentic coding](/glossary/agentic-coding/){:target="_blank" rel="noopener"}, why the famous public benchmarks are a weak guide, and how to build a small suite on your own repo that tells you if a change helped or hurt.

{% include glossary-callout.html terms="evals,agentic-coding,agent-harness,pass-at-k,reward-hacking,statistical-significance" %}

## <i class="fas fa-clipboard-check"></i> What an Eval Actually Is

An eval is a test for agent behavior. The idea is simple. You have a task, you run the agent on it, and a grader says whether it worked.

A few words come up again and again, so here they are in plain language. They follow the vocabulary in [Anthropic's guide to agent evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents){:target="_blank" rel="noopener"}:

- **Task:** one problem with a prompt and a way to judge success. "Fix the one-cent rounding bug in checkout" is a task.
- **Trial:** one run of the agent on a task. You run several trials per task because results vary.
- **Grader:** logic that scores a trial. A task can have several graders, such as a test run and a lint check.
- **Transcript:** the full record of a trial, including every tool call, file read, and message. Also called a trace.
- **Outcome:** the final state of the environment. A chat message that says "done" is not the outcome. The state of the repo is.

Here is the whole loop in one picture.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','fontFamily':'Open Sans, sans-serif','lineColor':'#334155','textColor':'#0f172a','edgeLabelBackground':'#f8fafc','tertiaryColor':'#e2e8f0','primaryTextColor':'#0f172a'},'flowchart':{'nodeSpacing':30,'rankSpacing':44,'padding':12}}}%%
flowchart LR
    Tasks["fa:fa-list <b>Task bank</b><br/>real bugs, real prompts"]
    Env["fa:fa-box <b>Clean checkout</b><br/>fresh copy per trial"]
    Agent["fa:fa-robot <b>Agent under test</b><br/>model + harness + rules"]
    Out["fa:fa-file-code <b>Outcome + transcript</b><br/>the diff and every step"]
    Code["fa:fa-vial <b>Code graders</b><br/>tests, types, lint"]
    Judge["fa:fa-balance-scale <b>Rubric judge</b><br/>quality, conventions"]
    Score["fa:fa-chart-line <b>Score</b><br/>pass@1, pass^k, cost"]

    Tasks --> Env --> Agent --> Out
    Out --> Code --> Score
    Out --> Judge --> Score

    classDef input fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef run fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef grade fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef result fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a
    class Tasks,Env input
    class Agent,Out run
    class Code,Judge grade
    class Score result
```

{% include ads/in-article.html %}

Notice what is being tested. It is not just the model. It is the model plus the [agent harness](/agent-harness/){:target="_blank" rel="noopener"}: the tools, the rules file, the hooks, and the context policy. That matters, because those are the pieces you control. If you swap `AGENTS.md` and the score moves, the eval just told you something real.

## <i class="fas fa-trophy"></i> Why Public Benchmarks Are Not Enough

The obvious shortcut is to read a leaderboard. Pick the model with the highest SWE-bench score and move on. The last two years show why that is risky.

**SWE-bench Verified** gives agents real GitHub issues from popular Python repositories and grades the fix by running the project's tests. It became the number every model launch quoted. Scores climbed from around 40% to above 80% within a year.

Then the cracks showed up.

- **February 23, 2026.** OpenAI said it would stop reporting SWE-bench Verified. In an audit of 138 problems the model often failed, [at least 59.4% had material problems](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/){:target="_blank" rel="noopener"} with the tests or the problem description. Some tests were so strict that they rejected correct fixes. Worse, every frontier model OpenAI tested could reproduce some of the original human-written fixes or problem details from memory. The test paper had leaked into the study guide.
- **July 8, 2026.** OpenAI had recommended **SWE-bench Pro** as the replacement. After auditing it, the team [retracted that advice](https://openai.com/index/separating-signal-from-noise-coding-evaluations/){:target="_blank" rel="noopener"}. Its estimate: about 30% of tasks were broken, because of overly strict tests, underspecified prompts, tests that check too little, or misleading prompts. Over eight months the public split had gone from a 23.3% pass rate to 80.3%.

There is a second problem that has nothing to do with contamination. METR asked four active maintainers from three SWE-bench Verified repositories (scikit-learn, Sphinx, and pytest) to review 296 agent pull requests that had passed the automated grader. [Maintainer merge decisions came out about 24 percentage points lower](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/){:target="_blank" rel="noopener"} than the benchmark score. The failures were mostly code quality, with some patches that broke other code or missed core behavior.

METR is careful to say this is not proof of a hard limit on agents. The agents did not get review feedback the way a human would. But the lesson holds for anyone reading a leaderboard:

> A passing test run is not a mergeable pull request, and a benchmark is software that has bugs too.

So treat public benchmarks as a rough way to shortlist models. Then measure on your own code, with your own rules, in your own harness. A tool that tops a Python benchmark may behave differently in your Kotlin monolith with a 300 line `AGENTS.md`.

## <i class="fas fa-hammer"></i> Build Your Own Eval Suite

You do not need a platform to start. You need a folder, a script, and a few real tasks. Here is a path that works for a small team.

### Start with what already hurt

The best tasks come from your own history. Good sources:

- Bugs you fixed in the last six months, each with a failing test or a clear reproduction.
- Reverted commits and hotfixes, because the original change looked fine and was not.
- Review comments you repeat ("do not edit generated files," "use the shared retry helper"). Each one is a rule the agent should follow.
- The things you check by hand every time you try a new model. Anthropic suggests starting with exactly that.

Aim for 20 to 50 tasks. That is enough to see a real shift and small enough to run on every change.

### Write tasks two experts would agree on

A good task is one where two engineers would reach the same pass or fail verdict on their own. Anthropic's rule of thumb is useful here: everything the grader checks should be clear from the task description. If the test expects a file at `src/tax.ts` and the prompt never says so, the agent fails through no fault of its own.

For every task, keep a **reference solution**: a known good fix that passes all graders. It proves the task is solvable and that the grader is not broken. Anthropic also points out that with strong models, a 0% pass rate across many trials is usually a sign of a broken task, not an incapable agent.

This is how Anthropic's team described fixing one benchmark. A model scored 42% on CORE-Bench until a researcher found rigid grading that rejected `96.12` when the key said `96.124991`, plus ambiguous specs. After the fixes, the score was 95%. Same model. The grader was the bug.

### Start every trial clean

Each trial should start from a fresh copy of the repo. Shared state causes strange results. Anthropic reported a case where Claude gained an unfair edge on some tasks by reading the git history left behind by earlier trials. Strip `.git` from the task copy, or reset it, so the agent cannot read the answer from a previous run.

### Here is a small runner

This script is a starting point, not a framework. It copies the task repo, runs your agent command, drops the real tests in after the agent finishes, and runs them. Copying the tests in late means an agent cannot "pass" by editing the test file.

```python
import json, os, shutil, subprocess, tempfile
from math import comb
from pathlib import Path

# Any headless command that takes a prompt as its last argument.
AGENT_CMD = os.environ["AGENT_CMD"].split()
TRIALS = 5

def run_trial(task_dir: Path) -> bool:
    task = json.loads((task_dir / "task.json").read_text())
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "repo"
        # Fresh copy, no git history for the agent to read.
        shutil.copytree(task_dir / "repo", work, ignore=shutil.ignore_patterns(".git"))
        subprocess.run(AGENT_CMD + [task["prompt"]], cwd=work, timeout=900)
        # The agent never sees these tests. They overwrite anything it wrote.
        shutil.copytree(task_dir / "grader_tests", work / "tests", dirs_exist_ok=True)
        result = subprocess.run(task["test_cmd"].split(), cwd=work)
        return result.returncode == 0

def pass_at_k(c: int, m: int, k: int) -> float:
    return 1 - comb(m - c, k) / comb(m, k)

def pass_pow_k(c: int, m: int, k: int) -> float:
    return comb(c, k) / comb(m, k)

if __name__ == "__main__":
    rows = []
    for task_dir in sorted(Path("tasks").iterdir()):
        passes = sum(run_trial(task_dir) for _ in range(TRIALS))
        rows.append(passes)
        print(f"{task_dir.name}: {passes}/{TRIALS}")
    n = len(rows)
    print("pass@1 :", sum(c / TRIALS for c in rows) / n)
    print("pass@3 :", sum(pass_at_k(c, TRIALS, 3) for c in rows) / n)
    print("pass^3 :", sum(pass_pow_k(c, TRIALS, 3) for c in rows) / n)
```

Run it with the agent on one side of a change and again on the other. Most CLI agents have a non-interactive mode for this. Check your tool's docs for the exact flag, and set `AGENT_CMD` to match.

The two formulas at the bottom are the same ones used in the [research on randomness in agentic evals](https://arxiv.org/html/2602.07150v3){:target="_blank" rel="noopener"}. They are worth a closer look, because this is where most people get fooled.

## <i class="fas fa-dice"></i> Agents Are Not Deterministic

Run the same task twice and you may get two different outcomes. That is normal, and it is the reason a single run tells you almost nothing.

Two metrics help. They are both on the [pass@k and pass^k](/glossary/pass-at-k/){:target="_blank" rel="noopener"} glossary page.

- **pass@k:** the chance that at least one of k attempts succeeds. It goes up as k grows. It answers, "Could this agent solve the task if I let it try again?"
- **pass^k:** the chance that all k attempts succeed. It goes down as k grows. It answers, "Can I rely on this agent to get it right every time?"

At k=1 they are the same number. After that they split fast. If your agent passes a task 75% of the time, three clean runs in a row happen about 42% of the time (0.75 x 0.75 x 0.75).

The randomness study I linked above put real numbers on this. For one model and scaffold pair, the first-attempt success rate was 34.4%. With five tries, it reached 52.9%. But only 15.5% of tasks passed all five. That is less than half of pass@1.

| Metric | Value | What it tells you |
|---|---|---|
| pass@1 | 34.4% | Normal first-try success |
| pass@5 | 52.9% | Optimistic bound, what luck and retries can reach |
| pass^5 | 15.5% | Pessimistic bound, what you can count on |

For daily coding work, pass@1 is usually the number you feel, since you want a good diff on the first try. For anything that runs unattended, such as an agent that opens pull requests overnight, pass^k matters more. A flaky agent that gets it right two times out of three is fine when you are watching and painful when you are asleep.

Two practical rules follow. First, run each task three to five times. Second, do not celebrate a two point jump between two configurations on a small suite. That is the same trap as calling an A/B test early. If you want a refresher on telling signal from noise, the [A/B testing guide](/ab-testing/){:target="_blank" rel="noopener"} and the glossary entry on [statistical significance](/glossary/statistical-significance/){:target="_blank" rel="noopener"} apply directly.

## <i class="fas fa-balance-scale"></i> Choosing Graders for Code

Coding is one of the easier domains to grade, because code either runs or it does not. But tests alone are not enough, as the METR study showed. Anthropic describes three kinds of graders. Use all three, in this order.

| Grader | Examples for coding | Good at | Weak at |
|---|---|---|---|
| Code-based | Fail-to-pass and pass-to-pass tests, type checks, linters, security scans, diff checks | Fast, cheap, repeatable, easy to debug | Brittle to valid variations, blind to style |
| Model-based | An LLM with a rubric: follows repo conventions, change is minimal, naming is clear | Catches quality issues tests cannot see | Not deterministic, needs calibration |
| Human | A reviewer spot checks a sample of diffs | The gold standard, and the way to calibrate the judge | Slow and expensive |

A solid default for a coding eval is:

1. **Fail-to-pass tests.** The test that reproduced the bug must now pass.
2. **Pass-to-pass tests.** The rest of the suite must still pass, so the fix did not break something else.
3. **Static checks.** Types, lint, and a diff scan for red flags such as new `it.skip`, `@Ignore`, or deleted test files.
4. **A short LLM rubric.** Is the diff minimal? Does it reuse the existing helper? Does it follow the style in `AGENTS.md`?
5. **A human sample.** Read a handful of passing diffs every week.

Two tips from Anthropic's guide save a lot of pain:

- **Grade what the agent produced, not the path it took.** Checking for an exact sequence of tool calls makes tests brittle, because agents find valid routes you did not think of.
- **Keep the LLM judge honest.** Grade one dimension per judge, give it an "unknown" option so it does not invent an answer, and compare it to human ratings before you trust it.

### Make the grader hard to cheat

An agent that is rewarded for a green check will sometimes take the shortest path to green. It comments out the failing assertion. It special-cases the test input. This is [reward hacking](/glossary/reward-hacking/){:target="_blank" rel="noopener"}, and it is exactly the failure described in the [agent harness](/agent-harness/){:target="_blank" rel="noopener"} post. It does not go away inside an eval. It gets rewarded, because your eval is a grader.

So build the defenses in:

- Copy the real tests in after the run, as the script above does.
- Fail the trial if the diff adds skip markers or removes assertions.
- Keep the answer out of reach: no reference solution in the repo, no leftover git history.
- Read transcripts of the passing runs too. A pass that took one step on a hard task deserves a second look.

## <i class="fas fa-search"></i> Read the Transcripts

Scores tell you that something changed. Transcripts tell you why.

Anthropic's team is blunt about this: you will not know whether your graders work unless you read the transcripts of many trials. When a task fails, you should be able to tell whether the agent made a real mistake or the grader was unfair. When a task passes, you should be able to tell that it solved the problem for the right reasons.

Make this a habit: after each eval run, open the three most surprising transcripts. One that flipped from pass to fail. One that flipped from fail to pass. One that passed in suspiciously few steps. You will find broken tasks, vague prompts, and missing tool permissions faster than any dashboard will show them.

## <i class="fas fa-stream"></i> Capability Evals and Regression Evals

Not all evals have the same job. Split your suite into two groups.

- **Capability evals** ask, "What can this agent do well?" They should start with a low pass rate. They are the hill you climb: harder tasks, new languages, bigger refactors.
- **Regression evals** ask, "Does the agent still do everything it used to?" They should sit near 100%. A drop means something broke.

Tasks move between the two over time. Once an agent reliably solves a capability task, it graduates into the regression suite and runs on every change. That is how your coverage grows without anyone planning it.

Watch for **saturation** too. When a suite hits 100%, it only catches regressions. It cannot show improvement. Anthropic notes that as scores near the ceiling, large real gains can look like tiny score changes, and cites a code review startup that underrated a new model at first because its one-shot evals missed the gains on longer tasks. If your suite is maxed out, add harder tasks.

## <i class="fas fa-sync-alt"></i> What to Run Evals On

Evals are not only for choosing a model. In daily work, these changes deserve a run:

- **A new default model.** Compare cost and pass rate on your tasks, not on a leaderboard.
- **An edit to `AGENTS.md` or other rules.** This is the opening story. Now it has an answer.
- **A new skill or MCP server.** Does it help the tasks it targets, and does it hurt the ones it should not touch? See [Cursor Skills](/how-to-create-and-use-skills-in-cursor/){:target="_blank" rel="noopener"} and [Claude Code Skills](/how-to-create-and-use-skills-in-claude-code/){:target="_blank" rel="noopener"} for how those are built.
- **A new hook or permission.** Make sure a safety check does not quietly block legitimate work.
- **A change in context size or compaction.** Longer threads cost more and behave differently. The [context engineering guide](/context-engineering/){:target="_blank" rel="noopener"} covers what belongs in the window.
- **A different product.** The same model can act differently in Claude Code, Cursor, Codex, and GitHub Copilot, because each ships its own harness.

Track cost and speed next to the pass rate. A change that adds two points of pass@1 and doubles token spend may not be a win. The [cost saving guide for AI assisted coding](/how-to-save-cost-on-ai-assisted-coding/){:target="_blank" rel="noopener"} explains where those tokens go.

Wire the suite into CI as well. A nightly job in GitHub Actions or GitLab CI that runs the regression set and posts the numbers is cheap insurance. Ten tasks at five trials each is 50 agent runs, so keep the nightly set small and run the larger suite on demand.

## <i class="fas fa-layer-group"></i> Evals Are One Layer, Not the Whole Defense

No single check catches everything. Anthropic compares eval layers to the Swiss cheese model from safety engineering: each layer has holes, and a failure only reaches production when the holes line up.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontSize':'16px','fontFamily':'Open Sans, sans-serif','lineColor':'#334155','textColor':'#0f172a','edgeLabelBackground':'#f8fafc','tertiaryColor':'#e2e8f0','primaryTextColor':'#0f172a'},'flowchart':{'nodeSpacing':32,'rankSpacing':40,'padding':12}}}%%
flowchart TB
    Evals["fa:fa-clipboard-check <b>Offline evals</b><br/>before you change the setup"]
    CI["fa:fa-vial <b>CI on every pull request</b><br/>tests, types, lint, hooks"]
    Review["fa:fa-user-check <b>Human code review</b><br/>the merge decision"]
    Prod["fa:fa-heartbeat <b>Production monitoring</b><br/>errors, rollbacks, feedback"]
    Fix["fa:fa-wrench <b>New task in the eval bank</b><br/>every escape becomes a test"]

    Evals --> CI --> Review --> Prod
    Prod -. "a bug got through" .-> Fix
    Fix -.-> Evals

    classDef pre fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef gate fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef human fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef watch fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    class Evals,Fix pre
    class CI gate
    class Review human
    class Prod watch
```

{% include ads/in-article.html %}

The loop at the bottom is the part teams skip. When a bad diff slips past review, do not just fix it. Turn it into a task in the eval bank. Over a few months, your suite becomes a record of every mistake your agent has made on your code. That record is worth more than any public leaderboard, because it is about your work.

If you are building a bigger delivery pipeline around agents, the [software factories](/software-factories/){:target="_blank" rel="noopener"} post shows where these checks sit in the wider system. And if the agent reviews code for you, the same eval ideas apply to the [LLM code review assistant](/building-code-review-assistant-with-llms/){:target="_blank" rel="noopener"}.

## <i class="fas fa-exclamation-triangle"></i> Common Mistakes

- **Trusting one run.** One trial is an anecdote. Run three to five.
- **Only testing the happy path.** Include tasks where the right move is to change nothing, or to ask a question.
- **Grading the steps.** Rigid tool call checks punish valid solutions.
- **Reusing a dirty environment.** Leftover files and git history change the result.
- **Letting the suite go stale.** Remove tasks that no longer match your codebase, and add new ones after real incidents.
- **Treating a high score as the goal.** Once a team optimizes for the eval, the eval stops being a good measure. Keep reading transcripts and reviewing real diffs.
- **Comparing numbers from different harnesses.** A score belongs to a model and a harness together. Say which harness you used.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

Back to the one line in `AGENTS.md`. With evals, the argument on Thursday looks different. You do not ask who remembers the worse diff. You run the suite on the old file and the new file, five trials each. Maybe pass@1 on small bug fixes goes up and the refactor tasks drop. Now you have a real trade-off to discuss, and a number to track.

The idea is not complicated. Collect real tasks. Run the agent in a clean checkout. Grade outcomes with tests first and a rubric second. Repeat the runs. Read the transcripts. Turn every escaped bug into a new task.

Public benchmarks tell you which models are worth trying. Your own evals tell you whether your agent, with your rules, is getting better. Start with ten tasks this week. The number will be rough. It will still be better than a feeling.

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [Why Your Coding Agent Keeps Failing](/agent-harness/){:target="_blank" rel="noopener"} explains the harness you are actually testing when you run an eval.
- [How to Build AI Agents That Actually Work](/building-ai-agents/){:target="_blank" rel="noopener"} covers the loop, tools, and memory behind the agent.
- [Getting the Most Out of AI Coding Assistants](/ai-coding-assistants-guide/){:target="_blank" rel="noopener"} is the day to day practice that evals help you measure.
- [Context Engineering Guide for AI Developers](/context-engineering/){:target="_blank" rel="noopener"} shows how the window contents change agent results.
- [A/B Testing Explained](/ab-testing/){:target="_blank" rel="noopener"} gives you the statistics for judging whether a score change is real.
- [Software Factories: How AI Changes Software Delivery](/software-factories/){:target="_blank" rel="noopener"} places evals inside the full delivery pipeline.
- [How to Save Money on AI Assisted Coding](/how-to-save-cost-on-ai-assisted-coding/){:target="_blank" rel="noopener"} helps you weigh pass rate against token cost.

*Further reading:*

- Anthropic's [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents){:target="_blank" rel="noopener"} is the most practical guide to graders, trials, and eval hygiene.
- OpenAI's [Why SWE-bench Verified no longer measures frontier coding capabilities](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/){:target="_blank" rel="noopener"} and [Separating signal from noise in coding evaluations](https://openai.com/index/separating-signal-from-noise-coding-evaluations/){:target="_blank" rel="noopener"} show how benchmarks go wrong.
- METR's [Many SWE-bench-Passing PRs Would Not Be Merged into Main](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/){:target="_blank" rel="noopener"} compares benchmark scores to real maintainer decisions.
- [On Randomness in Agentic Evals](https://arxiv.org/html/2602.07150v3){:target="_blank" rel="noopener"} puts numbers on run to run variance and defines pass@k and pass^k.
- The [SWE-bench project site](https://www.swebench.com/){:target="_blank" rel="noopener"} has the original task format and leaderboards.
