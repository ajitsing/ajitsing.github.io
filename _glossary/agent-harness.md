---
title: "Agent Harness"
slug: "agent-harness"
also-known-as: ["Agent harness", "Harness engineering", "Coding agent harness", "Agentic harness"]
category: "ai"
date: 2026-12-09
definition: "An agent harness is the software around a language model that lets it act on a repository. The model predicts the next step. The harness builds the prompt, runs tools, checks permissions, manages the context window, and decides when the run stops. The short form is agent = model + harness. Claude Code, Cursor, Codex, and GitHub Copilot each ship a harness. The part you edit is the outer layer: instructions, skills, hooks, and tests."
key_takeaways:
  - "A raw model is a text predictor. The harness is what turns tool calls into file edits, test runs, and a stop."
  - "The same model can behave differently in two products because the tools, search, context policy, and permissions differ."
  - "An evaluation harness (SWE-bench) wraps an agent to score it. An agent harness wraps a model so it can work. Opposite direction."
  - "When the agent repeats a mistake, change the harness: a shorter map, a skill, a hook, or a check whose error text says how to fix it."
how_it_works:
  - "The harness sends the task, the rules, the tool list, and the history to the model."
  - "If the model requests a tool, the harness runs it inside the permission and sandbox rules, then appends the output."
  - "The loop repeats until the model stops requesting tools, a hook blocks the stop, or a budget runs out."
  - "Guides such as AGENTS.md steer the next edit. Sensors such as tests and linters report after it. Failures go back into the loop as text."
real_world:
  - "Coding products (Claude Code, Cursor, Codex, GitHub Copilot) are harnesses with a model attached. Switching products changes the harness even when the model name stays the same."
  - "A July 2026 source study of eleven coding harnesses found hand-rolled loops and search via ripgrep, tree-sitter, and glob, not a vector index over the repo."
  - "OpenAI's Codex team keeps AGENTS.md to about 100 lines and points at deeper docs, so the always-on prompt stays a map."
related_terms: ["agentic-coding", "agent-skills", "progressive-disclosure", "prompt-caching", "reward-hacking", "least-privilege", "evals", "infostealer"]
related_posts:
  - "/leaderboardcoup-skills-sh/"
  - "/agent-harness/"
  - "/evals-in-agentic-coding/"
  - "/building-ai-agents/"
  - "/context-engineering/"
  - "/how-to-save-cost-on-ai-assisted-coding/"
  - "/software-factories/"
  - "/sde-role-in-the-age-of-ai/"
  - "/how-to-create-and-use-skills-in-cursor/"
  - "/prompt-injection-explained/"
---
