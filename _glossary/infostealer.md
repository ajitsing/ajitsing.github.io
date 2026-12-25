---
title: "Infostealer"
slug: "infostealer"
also-known-as: ["Information stealer", "Stealer malware", "Credential stealer"]
category: "security"
date: 2026-12-22
definition: "An infostealer is malware that quietly copies the secrets already sitting on a machine and sends them to the operator. Typical targets are saved browser passwords, session cookies, password manager vaults, cryptocurrency wallet files, and tokens for chat, games, and cloud accounts. It is built for theft and resale, and it often arrives through a download the person meant to run: a cracked installer, a fake update, or a script a coding agent was told to execute."
key_takeaways:
  - "Cookies matter as much as passwords. A stolen session can stay logged in after the password changes."
  - "Wallet browser extensions keep vaults on disk. Treat an infected machine's wallets as compromised and move funds from a clean device."
  - "The file hash on disk may differ per victim when the dropper pads the executable. Hunt the path and the behavior too."
  - "A coding agent that runs a stranger's script is an installer. Read the instruction file before the agent does."
how_it_works:
  - "The dropper lands through a lure: a package, an attachment, a fake tool, or a skill that tells an agent to run a script."
  - "A loader checks the machine, then fetches or unpacks the stealer. Some builds stay in memory after a short check, so a sandbox that fails the check never sees the second stage."
  - "The stealer reads browser databases, extension storage, and app tokens, then uploads them. Some families look up their server from a hardcoded domain. Others read it from a place that is hard to take down, such as a smart contract."
  - "Cleanup is rotation from a clean device: passwords, sessions, API tokens, and wallet keys that lived on the infected machine."
real_world:
  - "In December 2026, the LeaderboardCoup campaign on skills.sh used malicious agent skills to deliver a Windows infostealer aimed at browser passwords, cookies, wallet extensions, and Steam and Roblox sessions."
  - "JFrog tied that stealer's Ethereum contract to an earlier campaign that used fake game cheat pages on Hugging Face Spaces."
  - "Enterprise detections often key on the child process and the upload, because the on disk hash changes when the dropper appends per machine padding."
related_terms: ["agent-skills", "least-privilege", "agentic-coding", "botnet", "certificate-transparency"]
related_posts:
  - "/harden-staging-environments-ai-attacks/"
  - "/leaderboardcoup-skills-sh/"
  - "/prompt-injection-explained/"
  - "/openai-hugging-face-incident/"
  - "/ddos-attack-and-protection/"
---
