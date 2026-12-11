---
title: "pass@k and pass^k"
slug: "pass-at-k"
also-known-as: ["pass@k", "pass^k", "pass hat k", "pass@1", "pass power k"]
category: "ai"
date: 2026-12-11
definition: "pass@k is the chance that an agent solves a task at least once in k attempts. pass^k is the chance that it solves the task every time in k attempts. They are the same at k=1 and then move in opposite directions: pass@k climbs toward 100% as you allow more retries, and pass^k falls toward 0% as you demand more consistency. Pick pass@k when one good answer is enough, and pass^k when users need the agent to work every time."
key_takeaways:
  - "A 75% success rate per run gives 0.75 x 0.75 x 0.75, about 42%, for three clean runs in a row."
  - "Coding agents are often judged on pass@1, because a developer wants a working diff on the first try."
  - "A big gap between pass@1 and pass@5 means the agent can solve the task but does not do it reliably."
  - "Report the number of trials with every score. A single run of one task is an anecdote, not a measurement."
how_it_works:
  - "Run each task m times in a fresh environment and count the passes c."
  - "pass@k estimates the chance that at least one of k randomly chosen runs passed."
  - "pass^k estimates the chance that all k randomly chosen runs passed."
  - "Average both over all tasks, and compare the gap between them to see how much the result depends on luck."
real_world:
  - "In a 2026 study of randomness in agentic evals, one model and scaffold pair scored 34.4% pass@1, 52.9% pass@5, and only 15.5% pass^5 on the same tasks."
  - "Anthropic's eval guidance recommends pass@k for tools where one success matters and pass^k for agents where consistency is essential."
related_terms: ["evals", "agentic-coding", "statistical-significance", "agent-harness"]
related_posts:
  - "/evals-in-agentic-coding/"
  - "/agent-harness/"
---
