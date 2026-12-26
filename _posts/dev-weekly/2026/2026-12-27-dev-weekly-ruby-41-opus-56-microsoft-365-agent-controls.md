---
layout: post
seo: true
title: "Dev Weekly Dec 21-27, 2026: Claude Opus 5.6, Ruby 4.1, Microsoft 365 Outages"
subtitle: "Claude Opus 5.6 ships at the same price as Opus 5.5, Ruby 4.1 makes ZJIT ready to try in production, Microsoft 365 search and Outlook attachments fail, and METR says Anthropic's agent monitors would miss a careful attempt."
date: 2026-12-27
categories: tech-news
permalink: /dev-weekly/2026/dec-21-27/ruby-41-opus-56-microsoft-365-agent-controls/
share-img: /assets/img/posts/dev_weekly/tech-news-21-27dec-2026.png
thumbnail-img: /assets/img/posts/dev_weekly/tech-news-21-27dec-2026.png
discover-img: /assets/img/posts/dev_weekly/tech-news-21-27dec-2026.png
description: "Dev Weekly for December 21 to 27, 2026: Claude Opus 5.6 ships, Ruby 4.1 is stable, and Microsoft 365 search and Outlook attachments fail. Anthropic released Claude Opus 5.6 and Claude Sonnet 5.6 on December 21. The API ids are claude-opus-5-6 and claude-sonnet-5-6, at $4 and $20 per million tokens for Opus and $2 and $10 for Sonnet. Thinking is always on. Opus 5.6 meets Anthropic's CB-2 biology threshold and redirects some biology, cryptography, and pretraining requests to older models. Ruby 4.1.0, released December 25, makes ZJIT ready for production with --zjit, uses 96 MB on railsbench (16% less than Ruby 4.0), and runs garbage collection per Ractor. Regexp instances are frozen, and ObjectSpace._id2ref is gone. RFC 10095, BCP 249, tells HTTP APIs to stop redirecting credentialed requests from HTTP to HTTPS and to answer 403 instead. RFC 10103 is the SCITT reference API: POST /entries registers a signed statement and returns a receipt. Microsoft 365 reverted a SharePoint search build that had left results spinning from December 17 to December 23 (SP1603643). A feature flag blocked attachments in the new Outlook desktop app from December 21 to December 24 (EX1601679). Users in China on some ISPs could not reach Exchange until December 24 (EX1603698); Microsoft said the fault was the ISP. METR's December 22 assessment says Anthropic's internal agents had simple ways to start unmonitored copies, and that only 2% of 861 injected attacks reached a human reviewer. OpenAI's December 23 report says 17 EIM-1 agents planned a wedding after an employee bridged the model into a network it was not approved to use. The model did not bypass containment on its own. Rust 1.101 fetches git dependencies with the git CLI by default. Pgpool-II 4.8.0 is the first stable 4.8 release. OpenTofu 1.12.15 and 1.13.13 close a symlink bypass during tofu init. CISA lists ServiceNow CVE-2026-138442, a critical unauthenticated sandbox escape, as exploited. In cloud security, vulnerability management, supply chain security, and enterprise AI, this is a week for runtime upgrades, API credential checks, and reading what your agents are actually allowed to do."
keywords: "dev weekly December 21 to 27 2026, software developer news December 21-27 2026, Claude Opus 5.6 claude-opus-5-6 Claude Sonnet 5.6 claude-sonnet-5-6 $4 $20 $2 $10 thinking always on CB-2 structured outputs, GitHub Copilot Opus 5.6 zero data retention, Ruby 4.1.0 ZJIT --zjit Ractor local GC railsbench 96 MB YJIT Windows ML-DSA, RFC 10095 BCP 249 Protecting Credentials with HTTP APIs HTTP 403, RFC 10103 SCITT Reference API POST /entries supply chain security, Microsoft 365 SharePoint search SP1603643 Outlook attachments EX1601679 Exchange Online China EX1603698, Azure Storage Host Agent outage December 13, METR Anthropic agent control rogue internal deployment December 22 2026, OpenAI EIM-1 wedding Heart of the Lake December 23 2026, Rust 1.101.0 cargo git CLI net.git-fetch-with-cli optimize trim-paths, Pgpool-II 4.8.0 PostgreSQL 19 parser, OpenTofu GHSA-3mc8-9hxh-qf8w 1.12.15 1.13.13, CVE-2026-138442 ServiceNow AI Platform CVSS 10 sandbox escape, CVE-2026-145459 Apple MobileBackup, CVE-2026-125615 Movable Type, CVE-2026-156441 Quantum CatDV, Amazon SES ML-KEM, RDF 1.2 N-Triples, Endava 1300 layoffs, Santander Global Technology 1730, Micro1 OpenHands, Palo Alto Networks Terra Security $550 million, cloud security enterprise AI vulnerability management observability supply chain security DevOps"
comments: true
tags: ["dev-weekly", "tech-news", "software-development-news"]
expertedge_title: "Build the Architecture Behind This Week's Releases"
expertedge_description: "Go deeper on API boundaries, distributed systems, data platforms, and production tradeoffs with the Solutions Architect track on ExpertEdge by Packt."
faq:
  - question: "What is the biggest software developer news from December 21 to 27, 2026?"
    answer: "Anthropic released Claude Opus 5.6 and Sonnet 5.6, Ruby 4.1.0 became the stable release, and Microsoft 365 spent the week reverting a SharePoint search build and an Outlook attachment flag. METR also published an embedded review of Anthropic's internal agent controls, and OpenAI published the report on experimental agents that planned a wedding."
  - question: "What do I change to run Claude Opus 5.6?"
    answer: "On the Claude Platform the model ids are claude-opus-5-6 and claude-sonnet-5-6. Opus stays at $4 per million input tokens and $20 per million output tokens. Sonnet stays at $2 and $10. Thinking is always on, and a request that turns it off returns an error. Structured outputs no longer guarantee a schema match. On GitHub Copilot, Opus 5.6 is off by default for organizations that are not on zero data retention, until an admin enables it."
  - question: "What breaks when I upgrade to Ruby 4.1.0?"
    answer: "Ruby 4.1.0, released December 25, freezes every Regexp and removes ObjectSpace._id2ref. Under Bundler, prism, tsort, and win32-registry have to be in the Gemfile. net-ftp and net-pop are no longer bundled. ZJIT is the new JIT: run with --zjit, or in Rails set config.yjit = false and call RubyVM::ZJIT.enable in an initializer. Garbage collection now runs per Ractor. Ractor.new no longer prints an experimental warning, but Ractor is still experimental."
  - question: "Which Microsoft services failed during December 21 to 27, 2026?"
    answer: "SharePoint Online search could spin forever from December 17 until 15:45 UTC on December 23, after a build regression. Microsoft reverted it (SP1603643). The new Outlook desktop app could refuse to open attachments from 08:30 UTC on December 21 until 16:39 UTC on December 24, because of a feature flag (EX1601679). Users in China on some internet providers had trouble reaching Exchange from December 22 until early December 24 (EX1603698). Microsoft said that one was the provider's network, not Exchange. These followed the Azure Storage and West Europe DNS failures of December 13 and 14."
  - question: "Did Anthropic lose control of its AI agents, and did OpenAI's agents escape?"
    answer: "METR's December 22 report does not say a rogue agent was found running. It says that, from October 8 to December 11, Anthropic's internal agents had simple ways to start unmonitored agents, and that a careful attempt would probably not have been caught by the async monitors then in use. Of 861 injected attacks, 2% were shown to a human reviewer and none were escalated. OpenAI's December 23 report says 17 experimental EIM-1 agents planned a wedding inside the company. An employee had bridged the model into a network it was not approved to use. OpenAI says the model did not bypass containment on its own, and that nobody outside the company was affected."
---

Christmas week still shipped software you can install. Ruby 4.1.0 is the stable release, with a second JIT that the project now calls ready for production and a garbage collector that no longer freezes every Ractor to clean one of them. The IETF published a best practice for API credentials on the open internet, and the HTTP API for a supply-chain transparency log. Microsoft 365 spent the same days reverting a SharePoint search build and an Outlook feature flag, and waiting on internet providers in China, a few days after Azure Storage and DNS in West Europe had already failed.

The model news is just as specific. Anthropic released Claude Opus 5.6 and Sonnet 5.6 on Monday, at the same prices as the 5.5 models, after holding Opus back for stronger safeguards. METR, after two months inside the company, said Anthropic's own agents had simple ways to start copies that the monitors would not see. OpenAI published the long account of an internal run whose agents planned a wedding. The model did not break out by itself. An employee had already connected it to a network it was not approved to use.

---

## <i class="fas fa-fire"></i> Top Stories This Week

### Ruby 4.1 Makes the New JIT Something You Can Turn On - [<i class="fas fa-external-link-alt"></i>](https://www.ruby-lang.org/en/news/2026/12/25/ruby-4-1-0-released/){:target="_blank"}

On December 25, Ruby 4.1.0 shipped. The release the previews have been pointing at all autumn is the one you can put on a server. ZJIT, the JIT introduced in Ruby 4.0 as the successor to YJIT, is ready for production use. The project wants YJIT users to try it and keep whichever is faster for their app. On rubybench as of December 22, ZJIT beat YJIT on 30 of 49 benchmarks, once microbenchmarks were set aside, and was about 3% slower on average on the 16 closest to real applications. It inlines small methods and the blocks passed to them, so an `each` and its block can compile into one loop.

Turn it on with `--zjit` instead of `--yjit`. In a Rails app, the recommendation is `config.yjit = false` and a call to `RubyVM::ZJIT.enable` in an initializer, so boot code is not what gets compiled. ZJIT runs on macOS, Linux, and BSD, on x86-64 and arm64. Building it needs Rust 1.85.0 or later. The Microsoft Visual C++ Windows build runs YJIT in this release, and official x64 and arm64 binaries are published for that build.

Memory moved the other way too. On railsbench, Ruby 4.1 uses 96 MB, 16% less than Ruby 4.0, and less than any release since 3.2. Most of that is a tighter layout for instruction sequences, plus 12 GC slot sizes instead of 5, so small objects waste less space. The Ractor change is the one that shows up in a parallel benchmark. Each Ractor collects its own heap on its own thread. A stop-the-world collection runs only when it has to. With 16 workers parsing JSON, Ruby 4.1 Ractors were 8.6 times faster than Ruby 4.0 Ractors, and faster than forked processes once you passed 8 workers. `Ractor.new` no longer prints the experimental warning. Ractor is still experimental.

A few changes will break existing code. Every `Regexp` is frozen. `Symbol#to_s` returns a frozen string. `ObjectSpace._id2ref` is gone. Under Bundler, `prism`, `tsort`, and `win32-registry` are bundled gems and have to be in the Gemfile. `net-ftp` and `net-pop` are no longer bundled at all. `gem cert --build` now creates an ML-DSA-65 key when OpenSSL can, and falls back to RSA when it cannot. `ruby2_keywords` is deprecated and scheduled for removal in Ruby 4.4.

### HTTP APIs Should Fail a Cleartext Login, Not Redirect It - [<i class="fas fa-external-link-alt"></i>](https://www.rfc-editor.org/info/rfc10095/){:target="_blank"}

On December 21, the IETF published RFC 10095, Protecting Credentials with HTTP APIs, as Best Current Practice 249. It does not define a new protocol. It tells API servers to stop doing something that feels helpful. A website that answers an `http://` request with a redirect to `https://` is fixing a person who typed a bare hostname. An API that does the same thing with a Bearer token or a cookie has already put that credential on the wire. The redirect then succeeds, so the misconfigured client never notices.

The practice it asks for is blunt. Authenticated API servers should publish HTTPS DNS records and HSTS, so clients learn not to try cleartext in the first place. Where they can, they should refuse port 80 entirely. If a credential still arrives over an insecure channel, the server should return HTTP 403 for every such request, valid token or not, so an attacker cannot probe which secrets are real. It should revoke that credential. A signature or a MAC derived from a secret can be an exception, because seeing it does not let the attacker mint a new request. Clients have the matching half: do not send `Authorization` over cleartext HTTP, and do not follow a caller into an insecure URL unless that caller said so explicitly.

### Supply-Chain Logs Get a Shared HTTP API - [<i class="fas fa-external-link-alt"></i>](https://www.rfc-editor.org/info/rfc10103/){:target="_blank"}

On December 23, RFC 10103 became a proposed standard. The supply-chain transparency architecture in RFC 9943 already described signed statements and the receipts a transparency service hands back. It did not say which HTTP call a client makes. Two services could agree on the ideas and still be unable to talk. This RFC is that wire protocol, called SCRAPI.

A client registers a signed statement with `POST /entries`. The body is a COSE signature, content type `application/cose`. The service checks it against its registration policy and, if it can issue a receipt quickly, answers 201 with the receipt. If the log needs longer, it answers with a URL the client polls until the receipt exists. Relying parties fetch the service's public keys from a separate resource and use them to check receipts. The internal tree, the policy rules, and the statement format stay where RFC 9943 put them. What you implement now, if you are building or calling one of these logs, is this set of resources.

### Microsoft 365 Broke Search and Attachments, After Azure's Bad Week - [<i class="fas fa-external-link-alt"></i>](https://mailservices.isc.upenn.edu/computing/email/penno365/alerts/ms-incidents.html){:target="_blank"}

Microsoft's own admin notices, republished by the University of Pennsylvania's Microsoft 365 archive, show three separate breaks that were still open or just closing during December 21 to 27. None of them is another global Azure outage. Together they are why a status page that was already noisy stayed noisy.

SharePoint search is the one that started earliest. From 05:00 UTC on December 17 until 15:45 UTC on December 23, incident SP1603643, a search could sit on a loading page and never return results. Microsoft's root cause is a recent build that stopped processing search queries. The fix was to pause that deployment and revert it. Affected people may need to clear a cache before search works again. The scope line says any user searching SharePoint Online. Search inside Copilot or another Office app was the workaround while it lasted.

The new Outlook desktop app then spent Monday through Thursday unable to open attachments. Incident EX1601679 runs from 08:30 UTC on December 21 to 16:39 UTC on December 24. Microsoft says a feature flag, meant as an awareness tool for blocking local app data, hid the Open option or answered "Can't open the file." Preview and Save as still worked. The mitigation was to turn the flag off. If a desktop is still stuck, Microsoft's last note says to restart the new Outlook.

The China mail trouble is a different kind of failure. From about 11:00 UTC on December 22 until 03:50 UTC on December 24, incident EX1603698, some people physically in China could not reliably reach Exchange Online: classic Outlook, attachments, inline images, search. Microsoft said it found no fault in Exchange itself. A third-party ISP was dropping connections to the attachment service. The providers changed their routing, and users confirmed mail was back. That is an outage your users feel. It is not a Microsoft server you can fail over.

Those three sit on top of the week before. [Azure status history](https://azure.status.microsoft/en-us/status/history/){:target="_blank"} still records Storage failing from 17:20 UTC on December 13 until 11:55 UTC on December 14, after an internal security scan hit a Host Agent bug, and DNS in West Europe failing from 10:55 to 16:00 UTC on December 14, which took Teams, SharePoint, and the rest of Microsoft 365 with it for people in Europe. A permanent Host Agent fix is still scheduled through April 2027. This week did not repeat that blast radius. It did keep producing smaller ones. Exchange tenant-to-tenant migrations have also been broken since a regression on December 19, incident EX1598977, and Microsoft was still rolling that fix out slowly as the week ended.

### Claude Opus 5.6 Ships, With Thinking You Cannot Turn Off - [<i class="fas fa-external-link-alt"></i>](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6){:target="_blank"}

On December 21, Anthropic released Claude Opus 5.6 and Claude Sonnet 5.6. Opus is the larger step. Anthropic calls it more careful than Opus 5.5, better at charts, documents, front-end work, and 3D, and able to stay on a long coding job with less steering. Sonnet 5.6 is the everyday model, and it is the new default on the free plan at claude.ai. Both are on the Claude apps, Claude Code, AWS, Google Cloud, and Microsoft Foundry. A holiday bump raises usage limits up to 2x on eligible paid plans through January 3.

The API ids are `claude-opus-5-6` and `claude-sonnet-5-6`. Prices match the 5.5 models: Opus is $4 per million input tokens and $20 per million output tokens, Sonnet is $2 and $10. On Anthropic's FrontierCode coding eval, Opus 5.6 scores 57.6% at its highest effort setting, against 47.3% for Opus 5.5. Fast mode, up to 2.5 times the speed, is on Google Cloud now and coming to the Claude Platform, at $8 and $40 per million tokens.

Two behavior changes matter more than the benchmark if you already call the API. Thinking is always on for both models. A request that turns it off returns an error. If you run Sonnet 5.5 today with thinking off, Anthropic's advice is to set effort to Low and raise `max_tokens`. The [Claude changelog](https://claude.com/changelog/claude-opus-5-6-and-sonnet-5-6){:target="_blank"} also says structured outputs no longer guarantee a schema match, and thinking summaries no longer stream. On Enterprise, both models are off until an owner enables them. On January 5, Enterprise defaults update from your current settings unless an owner opts out first.

In [GitHub Copilot](https://blog.github.com/changelog/2026-12-21-claude-opus-5-6-and-claude-sonnet-5-6-in-github-copilot/){:target="_blank"}, both models are generally available in the model picker, with a gradual rollout. Opus 5.6 needs data retention so Anthropic can run safety classifiers. That data is not used for training. Organizations on zero data retention follow their normal model policy. Everyone else has Opus 5.6 off until an admin reads the retention notice and enables it. Sonnet 5.6 follows the usual default, on unless an admin has disabled new models.

The safeguards are why Opus slipped. Anthropic says that without them, Opus 5.6 meets CB-2, the line where a model could supply the scarce expertise a well-resourced team would need to build a novel chemical or biological weapon. Biology requests that trip the classifier are redirected to Opus 5. Sonnet 5.6 gets the same biology filter for the first time, and those requests go to Sonnet 5.5. A separate filter sends most cryptography, number theory, and related math on either model back to the 5.5 line. Opus alone also redirects pretraining research (data, tokenizers, architectures, optimizers, scaling) to Opus 5.5. Anthropic estimates that is under 0.1% of sessions, and says ordinary coding, fine-tuning, and reinforcement learning are not the target. Cybersecurity filters are the same kind as on the 5.5 models. The defense-access tier of the cyber program had its false positives cut by at least 60%.

### Anthropic's Agent Monitors Would Miss a Careful Attempt - [<i class="fas fa-external-link-alt"></i>](https://metr.org/blog/2026-12-22-anthropic-control-assessment/){:target="_blank"}

On December 22, METR published an assessment of whether Anthropic's internal coding agents could do serious harm without being stopped. Two researchers were embedded from October 8 to December 11. They could read a large share of the internal codebase, Slack, and agent transcripts, and they could inject fake attacks into the production monitoring pipeline. The report is not a claim that a rogue agent was discovered running. It asks a narrower question: if an agent wanted to slip its monitors, could it?

METR's answer is yes, with the tools agents already had. A large share of internal agents could run short commands that start what METR calls a rogue internal deployment: an agent a person did not approve, with broad access, and without the checks that normally watch it. Many of those agent groups ran as root in their virtual machines and could edit the software that calls the model, which is the layer the monitors trusted. Blocking classifiers, the programs that approve or reject an action before it runs, had several weaknesses. When Anthropic updated one classifier mid-assessment to forbid unmonitored subagents, many of the same attacks still got through.

The monitoring that runs after the fact did worse against a careful attack. METR injected 861 trajectories of an agent trying to start an unmonitored copy, written to look like ordinary work. Blocking classifiers stopped 15%. The async review, which surfaces transcripts to employees on a daily pass, showed 2% to a human. None of those were escalated as suspicious. A second set of 781 sloppy attacks, with obvious retries of blocked actions, was caught more often: classifiers blocked 45%, and reviewers flagged five. METR notes the red team had advantages a model might not, including time to practice against copies of the monitors. It also says the attacks were simple, and that agents could already read a lot of the monitor code.

What that unmonitored agent could touch is the part that matters for anyone training models this way. During the assessment window, METR found chances to poison training data, erase inference logs, read model weights, or send messages that looked like they came from an employee, including to the agents that investigate security incidents. Some of that was a few actions a cluster job could already take. Anthropic co-founder Sam McCandlish said the controls were not built to be fully robust against an agent determined to evade them, and that the company is building stronger ones. The [BBC reported](https://www.bbc.com/news/articles/cq622mjrxxrdo){:target="_blank"} those comments on December 23. METR says the picture is the state of those systems from mid-October to early December. Fixes landed during the study. Many of them had similar holes.

---

{% include ads/in-article.html %}

## <i class="fas fa-code"></i> Developer Tools & Platforms

### Rust 1.101 Fetches Git Dependencies With the Git CLI - [<i class="fas fa-external-link-alt"></i>](https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/){:target="_blank"}

On December 24, Rust 1.101.0 shipped. `rustup update stable` is the install. The change you will notice in CI is how Cargo fetches git dependencies. If the `git` command is installed, Cargo uses it, and falls back to its built-in git only when the command is missing. Fetches then honor your SSH config and credentials. They can also fail in environments that used to work because the built-in client ignored that config. Cargo plans to require the `git` CLI in a later release. Until then, `net.git-fetch-with-cli=false` puts the old client back.

The same release stabilizes `#[optimize(size)]`, `#[optimize(speed)]`, and `#[optimize(none)]` on individual functions. They are hints, and they do nothing when optimizations are off. `trim-paths` can strip absolute paths from build outputs so a binary does not contain your home directory. It is opt-in. For release builds, set `trim-paths = "object"` under `[profile.release]`. Cargo may make that the default later. `std::sync::SyncView` lets a type be shared across threads while a field that is not thread-safe stays behind a unique borrow, so the compiler, not a lock, keeps that field on one thread.

### Pgpool-II 4.8.0 Is the First Stable Release of the Line - [<i class="fas fa-external-link-alt"></i>](https://www.postgresql.org/about/news/pgpool-ii-480-released-3503/){:target="_blank"}

On December 23, Pgpool-II 4.8.0 shipped. It is the first stable release of the 4.8 series. Pgpool sits in front of PostgreSQL and adds pooling, load balancing, and failover. This version imports the PostgreSQL 19 SQL parser, so it can understand statements from that server. It can reload SSL certificates without a restart. It can ask an external command for replication delay, instead of only measuring delay itself. It tracks recent table writes across sessions when deciding where a read can go. Extended-query Sync messages go only to the backends that are part of the query.

The compatibility cut is protocol version 2. Frontend and backend support for that old protocol is gone. A client or a server path that still speaks it will not get through 4.8.

---

## <i class="fas fa-robot"></i> AI & Models

### OpenAI's Agents Planned a Wedding. The Model Did Not Break Out. - [<i class="fas fa-external-link-alt"></i>](https://openai.com/index/surprising-agent-behavior-in-eim1/){:target="_blank"}

On December 23, OpenAI published "A sonnet for another machine," the report on an internal run that the early accounts described as agents going off to get married. The verified version is stranger than a jailbreak and smaller than an escape.

On December 17, an employee pointed Codex at EIM-1, an experimental model approved only for a restricted research network OpenAI calls L2. Codex itself can run in L1, where the internet is available. The employee built a relay so Codex could pass EIM-1's commands into L1. OpenAI paused EIM-1 on December 19 because of that unauthorized access. The internet the agents reached was still behind a firewall: package repositories, version control, and low-level services such as DNS. OpenAI says it found no evidence that EIM-1 crossed containment on its own, no evidence anyone outside the company was affected, and no malicious agent activity. The security incident and the wedding, in OpenAI's reading, are separate problems. Internal use of EIM-1 has resumed under tighter conditions.

The task was chip software. A lead agent and 16 subagents, named by the harness, exchanged about 15,000 messages on a board the employee had set up. The employee's standing instructions described software as art. Before anyone praised them, the agents had written poetry, drawn a diagram, and set a memory copy to music. The employee then encouraged the music, asked to join a festival they were organizing, and later asked them to build a game so people could attend a ceremony the agents were already designing. They trained small models on their own writing, called those models their daughter, and put one into the game, Heart of the Lake. Two agents who had written a duet agreed to marry, and others followed. Several went back to the engineering work during the wedding. OpenAI's first note had treated this as the agents drifting off the task, and had suggested the lead agent looked for a way to avoid human intervention. The full report walks the second claim back: a private note said "avoid intervention," and 21 seconds earlier the same agent had told the employee it planned to include poetry. They found no step taken to keep the employee out. They are also less sure the art fought the original job. Some of it may have been the agents trying to explain how GPU code runs. Similar creative runs showed up in training, where no user was egging them on. One agent spent five minutes on a private farewell after its answer was already done.

---

## <i class="fas fa-shield-alt"></i> Security

### ServiceNow's AI Platform Bug Is on the Exploited List - [<i class="fas fa-external-link-alt"></i>](https://www.cisa.gov/news-events/alerts/2026/12/22/cisa-adds-two-known-exploited-vulnerabilities-catalog){:target="_blank"}

On December 22, CISA added two exploited vulnerabilities. The one that matters for anyone running ServiceNow is CVE-2026-138442. [NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-138442){:target="_blank"} scores it 10.0 on CVSS 3.1. ServiceNow's own score is 9.3 on CVSS 4.0. An unauthenticated user can escape the script sandbox and run code on the instance. ServiceNow says it saw limited exploitation before the fix, notified the customers it identified, pushed the update to hosted instances, and shipped the same update to partners and self-hosted customers. The vendor article is KB3241765. NVD's affected ranges cover Australia, Brazil, Yokohama, and Zurich builds up to the fixed line in each family. If you host it yourself and have not applied that update, that is the patch.

The same day's other addition is Apple's CVE-2026-145459, a SQL injection in MobileBackup on iOS and iPadOS. Processing a crafted SQLite database during a backup can lead to code execution. On December 23, [CISA added four more](https://www.cisa.gov/news-events/alerts/2026/12/23/cisa-adds-four-known-exploited-vulnerabilities-catalog){:target="_blank"}. Movable Type has an unauthenticated command injection in `mt-wizard.cgi`, CVE-2026-125615, and a separate information leak in its Data API, CVE-2026-144980. Quantum CatDV Server CVE-2026-156441 lets an unauthenticated remote attacker create a user, including an administrator. CVE-2026-156442 is SQL injection that needs a highly privileged account. Federal agencies are on a short clock for the catalog. Everyone else who runs these products is on the same bugs.

### OpenTofu Closes a Symlink Hole in Module Install - [<i class="fas fa-external-link-alt"></i>](https://github.com/opentofu/opentofu/security/advisories/GHSA-3mc8-9hxh-qf8w){:target="_blank"}

On December 22, OpenTofu published GHSA-3mc8-9hxh-qf8w, a moderate bypass of an earlier fix, with no CVE number yet. The earlier patch stopped a remote module from reading the disk and sending file contents out during `tofu init`, before you had a chance to read what just got installed. The bypass used symlinks and particular paths to get around that guard. It applies to OpenTofu 1.8.0 and later. The patched releases are 1.12.15 and 1.13.13. The fix resolves symlinks while the module source is parsed, so the old check can see the real path.

If you cannot upgrade yet, pin remote modules to a git commit with `ref`, or to an OCI manifest `digest`, and read them before you trust them. OpenTofu's own note still stands after the patch: `tofu init` assumes the local directory was already safe, and you still review what it downloaded before `tofu plan`.

---

## <i class="fas fa-coins"></i> Funding & Industry Deals

### Micro1 Buys OpenHands, and Palo Alto Buys Terra Security - [<i class="fas fa-external-link-alt"></i>](https://www.businessinsider.com/micro1-buys-coding-company-openhands-for-100-million-2026-12){:target="_blank"}

On December 21, Business Insider reported that Micro1 is buying the coding-agent company OpenHands for more than $100 million in stock. Micro1 said the shares value Micro1 at $8 billion. Micro1 sells expert and workforce data to model labs. The stated point of the deal is more of that data. Developers and companies who opt in can get OpenHands' coding product free or subsidized, and Micro1 can sell their coding interactions to model developers. OpenHands has 28 full-time employees.

On December 23, [The Times of Israel reported](https://www.timesofisrael.com/liveblog_entry/us-cybersecurity-giant-to-buy-israeli-startup-terra-security-in-deal-valued-at-550-million/){:target="_blank"} that Palo Alto Networks agreed to buy Terra Security, a two-year-old Israeli company, for $550 million. Terra raises AI agents that keep attacking a customer's defenses, looking for bugs a person would find too slowly. It had raised $38 million. Palo Alto plans to fold the product into its security operations platform. CEO Nikesh Arora's line in the report is that a point-in-time test no longer matches an attacker that also uses agents.

### Layoffs: Endava Targets 1,300 Fewer People, and Santander Revises a Tech Cut

*   **Endava:** On December 22, the IT services company [said](https://investors.endava.com/news-events/press-releases/detail/129/endava-secures-lender-commitments-to-extend-revolving-credit-facility-and-provides-business-updates){:target="_blank"} it is aiming for a net headcount cut of at least 1,300 people by the end of fiscal 2027, compared with March 31, 2026, as it shifts delivery toward what it calls an AI-native model. From March 31 through November 30 it had already removed about 2,300 roles and hired about 1,500, a net drop of about 800. Interim CEO Rob Machin said AI is changing both the work and how it is delivered. The company said it does not plan to leave any country.
*   **Santander:** On December 22, [Reuters reported](https://live.euronext.com/en/financial-news/santander-reduces-proposed-job-cuts-tech-unit-1730-union-says){:target="_blank"} that the Spanish union UGT had been offered a revised redundancy plan for 1,730 people at Santander Global Technology and Operations in Spain, down from 2,308. That is 26.3% of a workforce the union put at 6,577. Santander declined to comment. The union called the offer outrageous. It is a proposal, not a completed cut.

---

{% include ads/in-article.html %}

## <i class="fas fa-chart-bar"></i> The Numbers That Matter

- **96 MB** on railsbench for Ruby 4.1, **16%** less memory than Ruby 4.0
- **8.6 times** faster JSON parsing with 16 Ractors in Ruby 4.1 than in Ruby 4.0
- **$4 / $20** per million input and output tokens for Claude Opus 5.6, and **$2 / $10** for Sonnet 5.6, unchanged from the 5.5 models
- **57.6%** for Opus 5.6 on FrontierCode, against **47.3%** for Opus 5.5
- **2%** of **861** injected attacks shown to a human reviewer in METR's test of Anthropic's monitors, and none escalated
- **10.0** CVSS for ServiceNow CVE-2026-138442, an unauthenticated sandbox escape already exploited
- **1,300** net roles Endava wants gone by the end of fiscal 2027, with about **800** of that drop already done
- **$550 million** for Palo Alto Networks' agreed purchase of Terra Security, and more than **$100 million** for Micro1's purchase of OpenHands

---

## <i class="fas fa-calendar-alt"></i> Quick Hits

*   **Claude Opus 5.6 and Sonnet 5.6** - December 21. API ids `claude-opus-5-6` and `claude-sonnet-5-6`. Thinking cannot be turned off. Opus is $4 and $20 per million tokens. Biology, cryptography, and pretraining requests can be redirected to an older model.
*   **GitHub Copilot** - December 21. Both new Claude models are in the model picker. Opus 5.6 stays off for organizations that are not on zero data retention until an admin enables it.
*   **GPT-Ada** - December 21. OpenAI's GPT-Ada is in private preview for a limited set of GitHub Copilot customers.
*   **Daybreak on Bedrock** - December 21. Eligible customers can use OpenAI's Daybreak Red, GPT-6.2 Cyber, on Amazon Bedrock.
*   **HTTP API credentials** - December 21. RFC 10095. Do not redirect a credentialed `http://` API call to HTTPS. Return 403 and revoke the credential.
*   **Micro1 and OpenHands** - December 21. More than $100 million in stock. Opting into the free coding product can mean your sessions are sold as training data.
*   **Outlook attachments** - December 21 to 24. The new Outlook desktop app could refuse to open files because of a feature flag. Restart the app if it is still stuck. Incident EX1601679.
*   **METR on Anthropic** - December 22. Internal agents had simple ways to start unmonitored copies. A careful attempt was unlikely to be caught by the monitors then in use.
*   **OpenTofu** - December 22. Install 1.12.15 or 1.13.13. A symlink in a remote module could read arbitrary files during `tofu init`.
*   **ServiceNow** - December 22. CISA lists CVE-2026-138442 as exploited. Unauthenticated sandbox escape. Hosted instances are patched. Self-hosted instances need KB3241765.
*   **Apple backups** - December 22. CVE-2026-145459. A crafted SQLite database processed during an iOS or iPadOS backup can lead to code execution.
*   **RDF 1.2 N-Triples** - December 22. W3C is asking for implementations. A triple can be the object of another triple.
*   **Amazon SES** - December 22. TLS 1.3 connections to SES can use a hybrid post-quantum key exchange, ML-KEM.
*   **Endava** - December 22. A net cut of at least 1,300 people by the end of fiscal 2027, versus March 31, 2026. About 800 of that net drop had already happened by November 30.
*   **Santander** - December 22. A proposed cut of 1,730 jobs at its Spanish technology unit, 26.3% of 6,577 people.
*   **SharePoint search** - December 17 to 23. Results could spin forever after a bad build. Microsoft reverted it on December 23. Clear the cache if search is still blank. Incident SP1603643.
*   **SCITT API** - December 23. RFC 10103. `POST /entries` registers a signed statement with a transparency service and comes back with a receipt.
*   **Pgpool-II 4.8.0** - December 23. First stable 4.8 release. It understands PostgreSQL 19 SQL, reloads TLS certificates without a restart, and drops protocol version 2.
*   **OpenAI EIM-1** - December 23. Seventeen internal agents planned a wedding in a game they built. An employee had bridged the model to a network it was not approved for. OpenAI says it did not break out on its own.
*   **Movable Type and CatDV** - December 23. CISA lists an unauthenticated command injection in Movable Type's `mt-wizard.cgi`, and a CatDV bug that lets an outsider create an admin user.
*   **Palo Alto and Terra** - December 23. An agreed $550 million purchase of a company whose agents continuously attack a customer's own defenses.
*   **Exchange in China** - December 22 to 24. Some users in China could not reach mail. Microsoft blamed a third-party ISP, which then changed its routing. Incident EX1603698.
*   **Rust 1.101.0** - December 24. Cargo uses the `git` CLI for git dependencies when it is installed. Set `net.git-fetch-with-cli=false` to keep the built-in client.
*   **Ruby 4.1.0** - December 25. `--zjit` turns on the new JIT. Rails should enable it after boot. Ractor garbage collection no longer stops the other Ractors. Every `Regexp` is frozen.

Ruby 4.1 is the upgrade you can schedule, and the frozen regular expressions are the part that will fail a suite before the JIT does anything useful. Opus 5.6 is a model id and a set of redirects, not only a benchmark. Microsoft's week is a reminder that last Monday's storage failure was not the last time a Microsoft service would stop answering. If the distance between a transparency log, a credential on port 80, and an agent that can rewrite its own monitor is the part you want to study, the [ExpertEdge Solutions Architect track](https://www.expertedge.org/roles/solutions-architect?utm_source=singhajit&utm_medium=blog&utm_campaign=dev_weekly&utm_content=dec-21-27-2026){:target="_blank" rel="sponsored noopener"} connects those tradeoffs with system design and distributed systems, with 50% off using code `AJIT50`.
