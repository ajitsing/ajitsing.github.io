---
title: "Evals"
slug: "evals"
also-known-as: ["Evals", "AI evals", "Agent evals", "Evaluations", "Eval suite"]
category: "ai"
date: 2026-12-11
definition: "Evals are automated tests for AI behavior. You give an agent a fixed set of tasks, run it in a clean environment, and score the result with graders such as unit tests, static analysis, or a rubric. In agentic coding, evals tell you whether a change to the model, the prompt, the AGENTS.md file, or the harness made the agent better or worse. Without them, every change is judged by feel, and a regression is found by a customer or a reviewer."
key_takeaways:
  - "An eval is a task, a clean environment, and a grader. Run it many times, because the same agent gives different results on the same task."
  - "Grade the outcome (tests pass, the right files changed, no test was deleted), not the exact path the agent took."
  - "Public benchmarks such as SWE-bench measure a model on someone else's tasks. Your own evals measure your repo, your rules, and your harness."
  - "Read the transcripts. A failing score is often a broken task or grader, not a weak agent."
how_it_works:
  - "Pick real tasks from your own bug tracker and git history, each with a known good solution."
  - "Run the agent on each task in a fresh checkout so one trial cannot leak into the next."
  - "Score the outcome with code-based graders first, a model-based rubric for quality, and a human spot check to calibrate."
  - "Repeat each task several times and track pass@1 and pass^k, then compare before and after every change to the setup."
real_world:
  - "Anthropic's guide to agent evals splits them into capability evals (low pass rate, a hill to climb) and regression evals (near 100%, a guard against backsliding)."
  - "OpenAI stopped reporting SWE-bench Verified in February 2026 after an audit found flawed tests and training contamination, which is a reminder that a benchmark is also software with bugs."
  - "METR had open source maintainers review 296 agent pull requests that passed SWE-bench Verified. Maintainer merge decisions came out about 24 percentage points below the automated grader."
related_terms: ["pass-at-k", "agentic-coding", "agent-harness", "reward-hacking", "statistical-significance", "ab-testing"]
related_posts:
  - "/evals-in-agentic-coding/"
  - "/agent-harness/"
  - "/building-ai-agents/"
  - "/building-code-review-assistant-with-llms/"
  - "/ab-testing/"
---
