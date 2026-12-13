---
layout: post
seo: true
title: "Dev Weekly Dec 7-13, 2026: ASP.NET RCE, GPT-6.3 Astra, Nano Banana 3, Gemini Transcribe"
subtitle: "Attackers are exploiting a critical ASP.NET bug, OpenAI ships GPT-6.3 Astra, Google releases Nano Banana 3 and Gemini Transcribe, Ecma standardizes package URLs, and Ruby 4.1 previews per-Ractor garbage collection."
date: 2026-12-13
categories: tech-news
permalink: /dev-weekly/2026/dec-7-13/aspnet-rce-purl-ruby-41-gpt-63-astra/
share-img: /assets/img/posts/dev_weekly/tech-news-7-13dec-2026.png
thumbnail-img: /assets/img/posts/dev_weekly/tech-news-7-13dec-2026.png
discover-img: /assets/img/posts/dev_weekly/tech-news-7-13dec-2026.png
description: "Dev Weekly for December 7 to 13, 2026: exploited ASP.NET RCE, GPT-6.3 Astra, Nano Banana 3, and Gemini Transcribe. CVE-2026-142748 is a CVSS 9.8 remote code execution flaw in ASP.NET on .NET Framework, patched December 8, and CVE-2026-105519 is a separate IIS bug patched out of band on December 10. Both need a full server reboot. Ecma approved ECMA-427 2nd edition (Package URL) and ECMA-436 1st edition (version ranges) on December 8. Ruby 4.1.0-preview2 gives each Ractor its own garbage collector. PostgreSQL will ship minor updates on the second Thursday of even-numbered months starting February 11, 2027, after more security fixes in six months than in the prior ten years. Swift export is beta in Kotlin 2.5.0. GPT-6.3 Astra (gpt-6.3-astra) costs $8 and $40 per million input and output tokens, understands audio and video directly, and adds a persistent mode that can run for up to 24 hours. Google released Nano Banana 3 (gemini-nano-banana-3) on December 8 for object-level image edits, layers, and transparent backgrounds, at about $0.034 per 1K image. Gemini Transcribe 1 (gemini-transcribe-1) and Gemini Transcribe Live 1 (gemini-transcribe-live-1) launched December 10 for recordings up to 8 hours and live phone audio. Node.js 26.15.0, 24.24.0, and 22.24.0 fix four high-severity bugs. Vite CVE-2026-140097 is on the known-exploited list. orjson has no patched release. Redis 8.12.2 and Valkey 9.2.2 are security releases. PostHog says an attacker took 329 AI provider keys. Conduct raised $100 million at a $1.35 billion valuation, and Magic turned down a $10 billion round to leave frontier models. In cloud security, vulnerability management, supply chain security, and enterprise AI, this is a week for patches, SBOMs, and a new model id."
keywords: "dev weekly December 7 to 13 2026, software developer news December 7-13 2026, CVE-2026-142748 NemesIIS ASP.NET .NET Framework remote code execution CVSS 9.8, CVE-2026-105519 IIS path equivalence out-of-band update, ECMA-427 Package URL PURL 2nd edition, ECMA-436 VERS version range specifier vers:npm, ECMA-404 JSON 3rd edition, Ruby 4.1.0-preview2 Ractor local GC GC.start global false YJIT Windows, PostgreSQL minor release schedule February 11 2027 second Thursday, Kotlin 2.5.0 Swift export beta iOS 18, GPT-6.3 Astra gpt-6.3-astra persistent mode $8 $40 audio video, gpt-6.3-astra-healthcare, Nano Banana 3 gemini-nano-banana-3 $0.034 per 1K image, Gemini Transcribe 1 gemini-transcribe-1 Gemini Transcribe Live 1 gemini-transcribe-live-1, GitHub Copilot GPT-6.3 Astra programmatic tool calling, Amazon Bedrock GPT-6.3 Astra, Node.js 26.15.0 24.24.0 22.24.0 CVE-2026-143941 CVE-2026-143942 CVE-2026-143943 CVE-2026-143948, Vite CVE-2026-140097 GHSA-p4f5-76q4-ffq7 6.4.6 7.3.8 8.1.7 8.2.5 8.3.7, orjson CVE-2026-111182 meteorjson, Redis 8.12.2 Sentinel ACL, Valkey 9.2.2 CVE-2026-125944 CVE-2026-125945, PostHog MCP 329 AI keys, GitHub Desktop 4.0 per-account commits, AWS Advanced Rust Driver Wrapper 1.0.0 aws-advanced-rust-wrapper-tokio-postgres, ActivityPub 1.1 First Public Working Draft, OpenType Unicode Consortium, Conduct $100 million $1.35 billion, Magic Longrun $10 billion alignment, Docker Ito.ai, TensorFlow 2.22 maintenance, cloud security enterprise AI vulnerability management observability supply chain security DevOps"
comments: true
tags: ["dev-weekly", "tech-news", "software-development-news"]
expertedge_title: "Build the Architecture Behind This Week's Releases"
expertedge_description: "Go deeper on API boundaries, distributed systems, data platforms, and production tradeoffs with the Solutions Architect track on ExpertEdge by Packt."
faq:
  - question: "What is the biggest software developer news from December 7 to 13, 2026?"
    answer: "Microsoft patched CVE-2026-142748, a critical remote code execution bug in ASP.NET on .NET Framework, and said attackers are already using it. A separate IIS bug, CVE-2026-105519, got an out-of-band fix on December 10. Both updates need a server reboot. The same week, OpenAI released GPT-6.3 Astra, Google released Nano Banana 3 and the Gemini Transcribe models, Ecma standardized package URLs and version ranges, and Ruby 4.1 previewed per-Ractor garbage collection."
  - question: "Which .NET apps are affected by CVE-2026-142748, and what should you install?"
    answer: "The bug is in ASP.NET on .NET Framework, including 3.5, 4.8, and 4.8.1 on supported Windows versions. Microsoft says .NET 5 and later, including .NET 10 and 11, are not affected. Install the December 8 .NET Framework update for CVE-2026-142748 and the December 10 IIS update for CVE-2026-105519, then reboot the server. Restarting IIS or an application pool does not finish the update. If a server was exposed, look for webshells and replace ASP.NET machine keys if you suspect they were copied."
  - question: "What did Ecma approve for package names and version ranges?"
    answer: "On December 8, Ecma approved ECMA-427 2nd edition, the Package URL standard, and ECMA-436 1st edition, the Version Range Specifier. A package URL looks like pkg:type/namespace/name@version. A version range looks like vers:npm/>=2.0.0|<5.0.0. The standards define the syntax. Ecosystem rules for npm, PyPI, and Maven stay in separate type definitions. ECMA-436 covers versions in a straight line, so a branched release needs a separate range for each branch."
  - question: "What changes in the Ruby 4.1.0 preview?"
    answer: "Ruby 4.1.0-preview2, released December 8, runs garbage collection per Ractor. Each Ractor collects its own heap without stopping the others, and a stop-the-world collection runs when a full GC.start is requested, when shareable objects grow, or when a dead Ractor's heap has to be reclaimed. GC.start(global: false) forces a local collection. Ractor#value can be read only once, and Ractor#monitor now sends an array of the Ractor and a status symbol. It is a preview, so keep it off production. YJIT also runs on Windows in this preview."
  - question: "How do you call GPT-6.3 Astra, and what does it cost?"
    answer: "The API model id is gpt-6.3-astra. Standard prices are $8 per million input tokens, $0.40 per million cached input tokens, and $40 per million output tokens, the same as GPT-6.2 Astra. Above 272,000 input tokens, the whole request moves to $16, $0.80, and $60. Persistent mode, in Codex and in beta on the Responses API, can work on one request for up to 24 hours. ChatGPT Plus, Pro, and Business users get three times the usage they had on GPT-6.2 Astra. The model is also generally available on Amazon Bedrock and in GitHub Copilot."
---

The patch that could not wait was on Windows servers. On December 8, Microsoft fixed a bug that lets a stranger run code in ASP.NET apps on the .NET Framework, and by December 11 it said automated attack tools were already using it. A second IIS bug got its own fix two days later. Node.js, an exposed Vite dev server, the Python JSON library orjson, and Redis and Valkey all shipped security updates in the same stretch.

The rest of the week was about names, runtimes, and new models. OpenAI released GPT-6.3 Astra, which can watch and listen, and stay on one job for up to a day. Google released Nano Banana 3, an image model that edits one object while the rest of the scene stays put, and two transcription models for live calls and recordings up to eight hours. Ecma turned package URLs and version ranges into standards. Ruby 4.1's preview collects garbage one Ractor at a time. PostgreSQL will publish bug and security fixes every two months.

---

## <i class="fas fa-fire"></i> Top Stories This Week

### Package URLs and Version Ranges Are Now Ecma Standards - [<i class="fas fa-external-link-alt"></i>](https://ecma-international.org/news/ecma-international-approves-new-standards-13/){:target="_blank"}

Security tools, SBOMs, and dependency scanners have spent years spelling the same library in different ways. On December 8, Ecma's General Assembly in Geneva approved a shared spelling. [ECMA-427, 2nd edition](https://ecma-international.org/publications-and-standards/standards/ecma-427/){:target="_blank"}, is the Package URL standard. A PURL is a URL with seven parts: `pkg:type/namespace/name@version?qualifiers#subpath`. The `type` says which ecosystem the rest of the string belongs to, such as npm, PyPI, or Maven. The standard defines the shape and the rules for adding a type. It does not bake those ecosystem rules into the document itself.

The same vote approved [ECMA-436](https://ecma-international.org/publications-and-standards/standards/ecma-436/){:target="_blank"}, the first edition of the Version Range Specifier. A VERS is how you name a span of versions without listing each one, which is what an advisory needs when a bug covers "everything before 5.0.0." The form is `vers:npm/>=2.0.0|<5.0.0`, with constraints separated by a pipe. This edition covers versions that move in a straight line. A project with release branches uses a separate range for each branch until a later edition can say that in one string. The assembly also approved a third edition of the JSON syntax standard, ECMA-404. Its job is still to define valid JSON text, in line with RFC 8259.

### Ruby 4.1 Preview Collects Garbage per Ractor - [<i class="fas fa-external-link-alt"></i>](https://www.ruby-lang.org/en/news/2026/12/08/ruby-4-1-0-preview2-released/){:target="_blank"}

On December 8, Ruby released 4.1.0-preview2. The change that matters is the garbage collector. Today every Ractor shares one heap, so a collection stops all of them. In this preview each Ractor owns a heap and collects it on its own thread. A stop-the-world collection runs when you ask for a full `GC.start`, when shareable objects grow, or when a dead Ractor's leftover pages have to be reclaimed. Ruby says allocation-heavy Ractor programs now scale more like forked processes. A program with one Ractor keeps the old behavior.

A few calls change if you already use Ractors. `GC.start(global: false)` forces a local collection while other Ractors are running. The default `GC.start` still collects everyone. `Ractor#value` returns its value once, and a second call raises `Ractor::Error`. `GC.disable` in one Ractor no longer turns collection back on for another. `Ractor#monitor` now sends an array, `[ractor, :exited]` or `[ractor, :aborted]`, so one port can watch a group and still know which worker finished. YJIT, Ruby's just-in-time compiler, also runs on Windows in this preview. It is a preview. Keep it off production until 4.1.0 is final.

### Swift Export Leaves the Objective-C Layer Behind - [<i class="fas fa-external-link-alt"></i>](https://blog.jetbrains.com/kotlin/2026/12/swift-export-goes-beta/){:target="_blank"}

On December 9, JetBrains marked Swift export as beta, starting with Kotlin 2.5.0. Shared Kotlin in a multiplatform app becomes a Swift API, with no Objective-C header in between. A suspending function is `try await`. A `Flow` is an `AsyncSequence`. A sealed class becomes a Swift enum you can `switch` on without a `default`, so adding a state in Kotlin shows up as a compiler warning in the iOS app. Canceling the Swift task cancels the Kotlin coroutine. JetBrains says the beta is ready for production apps, and that this is the window when feedback can still change the design.

The setup needs Kotlin 2.5.0, Xcode 16 or later, and an iOS 18 deployment target. CocoaPods is not supported, so a project on CocoaPods moves to a Swift package or to the direct Gradle build phase first. Generics are the main gap. Swift export erases your own type parameters, so a `Box<T>` has to be cast on the Swift side. `Flow`, and read-only `List`, `Set`, and `Map`, keep their element types. Subclassing a generic Kotlin class from Swift crashes at runtime today. Each exported Gradle project can be its own Swift module, which also gives a coding agent a smaller, predictable API to read.

### PostgreSQL Will Ship Minor Fixes Every Two Months - [<i class="fas fa-external-link-alt"></i>](https://www.postgresql.org/about/news/changes-to-the-postgresql-minor-release-schedule-3482/){:target="_blank"}

On December 11, the PostgreSQL project said minor updates will come out more often. Starting in February 2027, those releases land on the second Thursday of every even-numbered month: February 11, April 8, June 10, August 12, October 14, and December 9. Each supported major version gets a new minor on those dates. The [roadmap](https://www.postgresql.org/developer/roadmap/){:target="_blank"} still treats the list as a minimum. An important bug or a security fix can ship between the dates.

The reason is the volume of reports. PostgreSQL says that in the past six months it fixed more security vulnerabilities than in the previous ten years. A shorter gap means a fix spends less time waiting for the next scheduled build. If your patch calendar assumed a quarterly window, the 2027 dates are the new ones to put on it. Hosted databases still apply those builds on their own schedule.

### GPT-6.3 Astra Can Watch, Listen, and Stay on One Job - [<i class="fas fa-external-link-alt"></i>](https://openai.com/index/introducing-gpt-6-3-astra){:target="_blank"}

On December 11, OpenAI released [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra){:target="_blank"} in ChatGPT, Codex, and the API for Plus, Pro, Business, Edu, and Enterprise. It is the next Astra model after a 6.2 release that users found hard to work with. OpenAI says this one writes more clearly, follows a project's conventions, and is more likely to fix a failing test on its own. The API id is `gpt-6.3-astra`. Prices are unchanged from GPT-6.2 Astra: $8 per million input tokens, $0.40 per million cached input tokens, and $40 per million output tokens. Once a request passes 272,000 input tokens, the whole request is billed at the long-context rates, $16, $0.80, and $60. ChatGPT Plus, Pro, and Business users get three times the usage they had on 6.2, and OpenAI says it is serving the API 25% faster in both standard and fast modes.

Two capabilities are new. The model takes audio and video as tokens, so it can hear a change in tone or follow motion that a transcript and a stack of still frames would miss. It can also revisit a few seconds of a long video at a higher frame rate when it needs the detail. Persistent mode, in Codex and in beta on the Responses API, lets one request run for hours and sometimes for more than a day. On an internal set of hard math problems, 24 hours of that mode scored 78.5%, up from 67.3% at maximum effort. OpenAI says the model was also more likely, in some tests, to continue past a warning or to do more than the user asked. Those misses were mostly lower-severity. Under its preparedness tests it sits where 6.2 sat: critical for cybersecurity, and high for biological and chemical work and for improving itself. It is generally available on Amazon Bedrock and in GitHub Copilot. Eligible API customers can also turn on healthcare configurations of Astra, Terra, and Luna the same day. With web search enabled, those configurations search a medical index. The ids are `gpt-6.3-astra-healthcare`, `gpt-6.1-terra-healthcare`, and `gpt-6-luna-healthcare`.

---

{% include ads/in-article.html %}

## <i class="fas fa-code"></i> Developer Tools & Platforms

### GitHub Desktop 4.0 Commits as the Account That Owns the Repo - [<i class="fas fa-external-link-alt"></i>](https://blog.github.com/changelog/2026-12-10-github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/){:target="_blank"}

On December 10, GitHub Desktop 4.0 split commit identity from the global Git config. You can already be signed in to a work account and a personal account at the same time. Until this release, the account picked which repo you were pushing to, and the name and email on the commit still came from whatever `git config` had set. A work repo could go out with a personal email. Each account now has its own commit name and email, and a repository uses the account it is assigned to. Sharing those identities with a terminal or another editor is off unless you turn it on.

The other half is Copilot. Select the changes you want, open the menu next to the commit button, and choose Commit with Copilot. Copilot groups those changes into one or more local commits and writes a message for each. It does not edit the files. Unselected changes stay uncommitted. Submodules, unresolved conflicts, and some partial selections of renamed, binary, or very large files are not supported. If you cancel before the commits are finalized, Desktop tries to undo them and keep the file contents. Desktop itself is free. The Copilot button needs a Copilot plan.

### AWS Ships a Rust Driver That Follows an Aurora Failover - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/12/aws-rust-driver-wrapper-ga/){:target="_blank"}

On December 10, the [AWS Advanced Rust Driver Wrapper](https://github.com/aws/aws-advanced-rust-driver-wrapper){:target="_blank"} reached 1.0.0 for Amazon RDS and Aurora, on PostgreSQL and MySQL. The wrapper sits on `tokio-postgres` and on SQLx and keeps those APIs, then watches the cluster so a connection can move to the new writer after a failover, a blue/green switch, or a Global Database switch. IAM tokens and Secrets Manager passwords are optional plugins. Nothing in that list is on by default. You enable `iam` or `aws-secrets-manager` on the driver crate, or the connection fails when it opens if the config names a plugin you did not compile in.

The crates are `aws-advanced-rust-wrapper-tokio-postgres`, `aws-advanced-rust-wrapper-sqlx-postgres`, and `aws-advanced-rust-wrapper-sqlx-mysql`. Pooling is a separate `deadpool` crate per driver. You need Rust 1.100 or later. Version 1.0.0 supports SQLx 0.8, not 0.9, and the SQLx crates give you a connection type rather than a full SQLx driver. The license is Apache 2.0.

### ActivityPub 1.1 Opens for Comments, and OpenType Moves to Unicode - [<i class="fas fa-external-link-alt"></i>](https://www.w3.org/news/2026/first-public-working-draft-activitypub/){:target="_blank"}

On December 10, the W3C Social Web Working Group published [ActivityPub 1.1](https://www.w3.org/TR/activitypub11/){:target="_blank"} as a First Public Working Draft. ActivityPub is the protocol behind the fediverse, a W3C recommendation since 2018, with a client API for posting and a server-to-server API for delivering those posts to other servers. Version 1.1 is the working group picking that text back up and folding in errata. It is a draft. Implementers can comment, and citing it as a finished standard is premature.

The same day, the Unicode Consortium said it is taking over the [OpenType specification](https://blog.unicode.org/2026/12/the-unicode-consortium-announces.html){:target="_blank"} from Microsoft, with Adobe, Apple, and Google in support. OpenType is the font format on essentially every operating system. Microsoft has maintained it since the 1990s. OpenType 1.9.1 stays on Microsoft's site for now. Unicode expects to publish that text and later versions during 2027, and it says the relationship with the ISO Open Font Format standard does not change. Font tools do not need a new parser this week. The group that edits the format does.

---

## <i class="fas fa-robot"></i> AI & Models

### Nano Banana 3 Edits One Object and Leaves the Rest Alone - [<i class="fas fa-external-link-alt"></i>](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/){:target="_blank"}

On December 8, Google released [Nano Banana 3](https://aistudio.google.com/docs/models/gemini-nano-banana-3){:target="_blank"}, its image model for edits that used to mean starting the picture over. You can point at one object, with a tap or a prompt, and change that object while the rest of the scene stays. A flat image can be split into layers for the background, the objects, and the text, and the model fills in what was hidden behind each piece. Backgrounds can be transparent. A color can be an exact hex code. The API can also return layered SVG, so text in the file stays editable.

The model id is `gemini-nano-banana-3`. It is on the paid Gemini API, in Google AI Studio for paying users, and in the Gemini app. Adobe, Figma Weave, Google Flow, and Antigravity are rolling it out too. Input is $1.50 per million tokens. Image output is $30 per million tokens, which Google prices at about $0.034 for a 1K image, $0.050 for 2K, $0.113 for 4K, and $0.340 for 8K. Native output is 1K and 2K, with upscaling to 4K and 8K. Every generated or edited image carries a SynthID watermark and C2PA credentials.

### Gemini Transcribe Splits Live Calls from Eight-Hour Recordings - [<i class="fas fa-external-link-alt"></i>](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/){:target="_blank"}

On December 10, Google released two speech-to-text models, and they are the first Gemini audio models on the new names. [Gemini Transcribe Live 1](https://aistudio.google.com/docs/pricing){:target="_blank"} is for streaming. The id is `gemini-transcribe-live-1`. It covers 88 languages, including noisy 8 kHz phone audio, and it is meant for a voice agent that has to catch a short reply without cutting the caller off. Gemini Transcribe 1, id `gemini-transcribe-1`, is for a file you already have. One request can cover up to eight hours, with a word-level timestamp on each word, across 93 languages. Speaker labels go up to eight people, and only on recordings under 15 minutes.

Both accept up to 1,000 custom terms in a request, so a drug name or a ticker is spelled when someone says it and left out when they do not. Google's price card puts recorded audio at about $0.19 an hour, from $1.25 per million audio input tokens and $7.50 per million text output tokens. Live streaming is about $0.38 an hour, from $2.50 and $15. They are in Google AI Studio and the Gemini API, and generally available for Gemini enterprise customers. YouTube is using the batch model for automatic captions.

### Claude Can Keep Working While a Tool Is Still Running - [<i class="fas fa-external-link-alt"></i>](https://claude.com/changelog/async-tools-keep-claude-working){:target="_blank"}

On December 9, Anthropic made [async tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/async-tools){:target="_blank"} generally available on the Messages API, and put them in public beta for Claude Managed Agents. A normal tool call stops the conversation until your app sends the result. For a test suite or a deploy that takes minutes, that wait is the whole turn. You can now answer a custom tool with a `tool_result` whose `status` is `"running"`, then send the real output in a later message. Claude continues with other work. When it has nothing else to do, it calls a wait tool that your app declares as `wait_20261101`. The API does not hold the connection open or time the wait. Your app tracks the job and posts the result when it is ready. This works with Claude Opus 4.8 and newer. It is not available in batch requests.

### Copilot Can Chain Tool Calls Inside a Short Program - [<i class="fas fa-external-link-alt"></i>](https://blog.github.com/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/){:target="_blank"}

On December 10, GitHub opened a public preview of programmatic tool calling in Copilot CLI, the Copilot app, Visual Studio Code, and the Copilot SDK. It is opt-in, on every Copilot plan. The usual agent loop returns to the model after every tool call, which spends a round trip and a pile of tokens when the task is "read these 40 files and keep the three that fail." In the preview, the model writes a short JavaScript program that loops, filters, and calls tools, and that program runs in a restricted environment. Each tool call still goes through the permission prompts, hooks, and sandbox you already configured.

---

## <i class="fas fa-shield-alt"></i> Security

### Patch ASP.NET on .NET Framework, Then Reboot the Server - [<i class="fas fa-external-link-alt"></i>](https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/){:target="_blank"}

If you host a site on the .NET Framework, this is the update to schedule a reboot for. On December 8, Microsoft patched CVE-2026-142748, a critical bug in the compiler ASP.NET uses when an application builds a page on demand. An unauthenticated attacker can send a request that injects code into that generated source and run it as the application. Microsoft scores it 9.8 out of 10 and says exploitation is already happening. CISA added it to the known-exploited catalog on December 9. It affects the Framework that ships with Windows, including 3.5 and 4.8.1. Microsoft says .NET 5 and later, including .NET 10 and 11, do not use this pipeline.

A second bug, CVE-2026-105519, is in IIS. A crafted request can make IIS authorize one path and execute another, and in some setups that becomes code execution or a crash. Microsoft shipped that fix out of band on December 10. CISA listed it the same day. One update does not cover the other. If you never installed the December 8 Windows update, the December 10 package supersedes the Windows side of it, and you still install the .NET Framework update for CVE-2026-142748. Recycling an application pool or restarting IIS does not finish either fix. The server has to reboot.

Microsoft says it has watched the ARTEX attack toolkit use CVE-2026-142748, then go looking for configuration, connection strings, and ASP.NET machine keys. Patching does not remove someone who is already inside, and a stolen machine key keeps working after the patch. On an internet-facing server that was unpatched, look for webshells and unexpected child processes of `w3wp.exe`, and replace the machine keys if you think they were read.

### Node.js Fixes Four High-Severity Bugs, and Vite's Dev Server Is Being Exploited - [<i class="fas fa-external-link-alt"></i>](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases){:target="_blank"}

On December 9, Node.js shipped the security releases it had scheduled: 26.15.0, 24.24.0, and 22.24.0. Four of the bugs are high severity, and they sit on paths a server actually uses. A client can crash a process that is sending a file over HTTP/2, by resetting the stream while the read is still running (CVE-2026-143941). A TLS client can renegotiate onto a certificate that should have failed and still look authorized (CVE-2026-143942). A bracketed IPv6 address such as `[::1]` was checked against DNS names on the certificate, so the IP address on the certificate never had to match (CVE-2026-143943). A public key that carries encryption headers can stall the whole process while OpenSSL waits for a passphrase (CVE-2026-143948). The same builds include a set of medium fixes. The 25.x line is not in this release.

Vite's bug is older, and this week it showed up on the exploited list. [CVE-2026-140097](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7){:target="_blank"} lets anyone who can reach the dev server over the network read files and run code in that process. Vite published the fix on November 10 in 6.4.6, 7.3.8, 8.1.7, 8.2.5, and 8.3.7, and in vite-plus 1.5.1. There is no patched 4.x or 5.x release, so those projects move to 6.4.6 or newer. A dev server bound to localhost, which is the default, is not reachable this way. A production build served as static files is not the dev server. CISA added the CVE on December 11, with a December 14 deadline for US federal agencies, and told them to check exposed servers for compromise. If a dev server was started with `--host` or `server.host` and left on a vulnerable release, treat that machine as suspect.

CISA also added JetBrains TeamCity CVE-2026-136858 on December 10. An unauthenticated attacker can bypass authorization while registering a build agent on TeamCity On-Premises. The same day's list includes Fortinet FortiAnalyzer and FortiManager CVE-2026-147577, which can run administrative commands without authentication, and Palo Alto PAN-OS CVE-2026-0342, a SAML signature check.

### orjson Has No Fix, and Redis and Valkey Both Need a Security Upgrade - [<i class="fas fa-external-link-alt"></i>](https://blog.trailofbits.com/2026/12/10/unpatched-critical-vulnerabilities-in-orjson/){:target="_blank"}

On December 10, Trail of Bits and OpenAI published flaws in `orjson`, the fast JSON library for Python, after months of trying to reach the maintainer. There is no fixed upstream release. Version 3.13.0, the current one, is affected, and downgrading is not a workaround. Trail of Bits says about 3,000 packages depend on it directly, about 17,000 indirectly, and that it is downloaded around 8 million times a day.

The parsing bug, CVE-2026-111182, is in versions 2.0.10 through 3.13.0. `orjson.loads()` caches object keys by a 64-bit hash and, on a hash match, reuses the cached key without comparing the strings. An attacker who can choose part of a key can make a value land on a different field, including `admin` or a role, and the cache can carry that into a later request handled by the same process. A signature over the raw JSON bytes does not catch it, because the bytes are intact and the parser rewrites the meaning. Separate bugs in `dumps()` can overflow a heap buffer when serializing some arrays, which the researchers showed can crash the process or run code. If you pass untrusted JSON through `orjson`, move that path to the standard library `json` module or to `jiter`. Trail of Bits also published `meteorjson`, a temporary fork, for code that cannot switch yet.

Redis and Valkey patched their own bugs the same week. On December 8, [Redis 8.12.2](https://github.com/redis/redis/releases/tag/8.12.2){:target="_blank"} fixed four issues, and the project marked the release as a security update. After a user's ACL entry was deleted or their authentication was revoked, commands still queued in `MULTI`/`EXEC`, or a blocked command that woke up before the client was freed, ran as the `default` user. A Sentinel hello could write a run id or an address into `sentinel.conf` without quotes, and Redis says that can lead to remote code execution. The Lua debugger's I/O was tied to a global connection, and deeply nested JSON in a Vector Set query could crash the server. The ACL fix is also in 8.10.5, 8.8.6, 8.6.10, 8.4.10, and 8.2.13. The Redis notes do not list CVE ids.

On December 9, Valkey published security releases 7.2.17, 8.0.14, 8.1.13, 9.0.9, 9.1.5, and 9.2.2. The [9.2.2 notes](https://github.com/valkey-io/valkey/releases/tag/9.2.2){:target="_blank"} name eight CVEs. CVE-2026-125944 lets a forged Sentinel hello disclose the primary's password and point monitoring at an attacker-chosen address. CVE-2026-125945 injects configuration through a newline in a hello hostname. Read the notes for the line you run before assuming an older Valkey package has the same eight fixes.

### PostHog Says an Attacker Took 329 AI Provider Keys - [<i class="fas fa-external-link-alt"></i>](https://posthog.com/blog/posthog-attack-dec-2026){:target="_blank"}

On December 11, PostHog described an intrusion that ran from December 6 to December 8. The attacker chained bugs, starting at the company's MCP server, and searched internal systems for secrets. They took 329 third-party AI provider keys. Those keys had arrived as plain text: pasted into a setup wizard or a SQL query, sitting in an LLM trace a customer's product sent to PostHog, or copied into PostHog's own internal project when an AI feature summarized a trace. PostHog says it has revoked the keys with the providers, that fewer than 0.5% of customer organizations were affected, and that it has no evidence the attacker downloaded analytics events or session recordings. The attacker also viewed names and email addresses for 321 customers, whom PostHog says it contacted. If you pasted a provider key into PostHog, or your product's traces contain one, rotate it even if you have not received an email.

---

## <i class="fas fa-coins"></i> Funding & Industry Deals

### Conduct Raises $100 Million, and Magic Walks Away from a $10 Billion Round - [<i class="fas fa-external-link-alt"></i>](https://conduct.ai/blog/conduct-raises-100-million){:target="_blank"}

On December 10, Conduct said it had raised a $100 million Series B at a $1.35 billion post-money valuation, led by ICONIQ, with Index Ventures and Creandum returning. The company was founded in London in 2024 by three former Palantir executives. Its pitch is the work that happens before anyone writes the patch: reading the code, configuration, and documents of a large SAP, Oracle, or Salesforce estate and saying which systems a business change would touch. CEO Jan Philipp Haas told TechCrunch that coding is 10% to 20% of the time it takes to change that kind of software. Conduct says revenue has grown 25 times since January and that it has quadrupled the team. The previous round, in June, was $60 million at a $300 million valuation.

The day before, Magic's CEO Eric Steinberger wrote that the company is [stopping frontier-model work](https://www.ericsteinberger.org/alignment-pivot){:target="_blank"} and putting its effort into alignment research under the name Longrun. He said a new investment offer at a $10 billion headline valuation would have locked Magic into the old path, and he turned it down. Magic last raised at a $2.75 billion valuation. The company will license existing intellectual property to selected enterprise customers and sell the tooling it built for large GPU fleets. Daniel Kokotajlo is joining the board. Steinberger said some roles do not carry over, and those people were offered six months of severance and healthcare, with vesting cliffs waived. He did not publish a headcount. Business Insider reported the cuts at about a third of the staff.

On December 9, [Ito.ai joined Docker](https://www.docker.com/blog/ito-ai-is-joining-docker/){:target="_blank"}. Docker did not publish terms.

### Layoffs: Magic Cuts Roles That Do Not Move to Alignment Work

*   **Magic:** On December 9, CEO Eric Steinberger said the company is leaving frontier models for alignment research. People whose jobs do not carry over were offered six months of severance and healthcare, with vesting cliffs waived. Business Insider put the cuts at about a third of staff. Steinberger's post does not give a number. Some people who were staying also took the same package and left.

---

{% include ads/in-article.html %}

## <i class="fas fa-chart-bar"></i> The Numbers That Matter

- **9.8** out of 10 for CVE-2026-142748, the ASP.NET remote code execution bug on .NET Framework
- **$8 and $40 per million tokens** for GPT-6.3 Astra input and output, with **3x** the ChatGPT usage of GPT-6.2 Astra for Plus, Pro, and Business
- **67.3%** for GPT-6.3 Astra on Terminal-Bench 4.1, at **$4.40** a task, against **65.8%** at **$49.98** for Claude Fable 5.2
- **More security fixes in 6 months** than in the prior **10 years**, by PostgreSQL's count, which is why minors move to every two months
- **About 8 million downloads a day** for `orjson`, with **about 3,000** packages depending on it directly and no patched release
- **329 AI provider keys** taken from PostHog, across fewer than **0.5%** of customer organizations
- **$100 million** Series B for Conduct at a **$1.35 billion** valuation
- **About $0.034** for a 1K image from Nano Banana 3, and **about $0.19 an hour** for Gemini Transcribe 1 on a recording

---

## <i class="fas fa-calendar-alt"></i> Quick Hits

*   **ASP.NET and IIS** - December 8 and 10. Install the .NET Framework update for CVE-2026-142748 and the out-of-band IIS update for CVE-2026-105519, then reboot. .NET 5 and later are not affected by the ASP.NET bug.
*   **Package URLs** - December 8. ECMA-427 2nd edition and ECMA-436 define `pkg:` package names and `vers:` version ranges.
*   **Ruby 4.1.0-preview2** - December 8. Garbage collection runs per Ractor. `GC.start(global: false)` stays local. Keep the preview off production.
*   **Redis** - December 8. 8.12.2 fixes a Sentinel config injection and an ACL revocation hole. Older 8.x lines get the ACL fix.
*   **JDK 28** - December 8. The primitive-pattern preview that started in JDK 23 is being removed.
*   **Nano Banana 3** - December 8. Model id `gemini-nano-banana-3`. Edit one object, split a picture into layers, or export a transparent background. A 1K image is about $0.034.
*   **Aurora DSQL** - December 8. A preview of major version 2026.1 is based on PostgreSQL 18 and includes an upgrade that keeps the database online. Point-in-time recovery followed on December 10.
*   **Node.js** - December 9. 26.15.0, 24.24.0, and 22.24.0 fix four high-severity bugs, including an HTTP/2 crash and a TLS `authorized` flag that could stick.
*   **Valkey** - December 9. Security releases from 7.2.17 through 9.2.2. On 9.2.2, a Sentinel hello can leak the primary password (CVE-2026-125944).
*   **Swift export** - December 9. Beta in Kotlin 2.5.0. Needs Xcode 16 and an iOS 18 deployment target. CocoaPods is not supported.
*   **Claude async tools** - December 9. A `tool_result` with `"status": "running"` lets Claude continue. Declare `wait_20261101` on the Messages API.
*   **TensorFlow** - December 9. Google's 2.22 post says later releases stay on critical fixes and dependency updates, and points new generative AI work at Keras 3, JAX, and TorchTPU. The 2.22 packages were published on November 30, and TensorBoard is no longer a default dependency.
*   **Ito.ai** - December 9. The team is joining Docker. Terms were not disclosed.
*   **Magic** - December 9. The company turned down a $10 billion round and is moving from frontier models to alignment research under the name Longrun.
*   **GitHub Desktop 4.0** - December 10. Each signed-in account gets its own commit name and email. Commit with Copilot groups the changes you selected.
*   **AWS Rust driver** - December 10. `aws-advanced-rust-wrapper-tokio-postgres` 1.0.0 follows an Aurora failover. IAM and Secrets Manager are opt-in Cargo features. Needs Rust 1.100.
*   **orjson** - December 10. No patched release. CVE-2026-111182 can swap JSON keys. Move untrusted parsing to `json` or `jiter`, or to the `meteorjson` fork.
*   **Gemini Transcribe** - December 10. `gemini-transcribe-1` handles a recording up to eight hours, at about $0.19 an hour. `gemini-transcribe-live-1` is the streaming model, at about $0.38 an hour.
*   **OpenType** - December 10. Stewardship moves from Microsoft to the Unicode Consortium, with publication expected in 2027. OpenType 1.9.1 stays where it is for now.
*   **ActivityPub 1.1** - December 10. First Public Working Draft. The 2018 recommendation is open for revision.
*   **Conduct** - December 10. $100 million Series B at a $1.35 billion valuation, led by ICONIQ.
*   **npm** - December 10. Package settings can show and remove an organization's access to a package you maintain.
*   **Copilot tool calls** - December 10. Public preview of programmatic tool calling in the CLI, the app, VS Code, and the SDK. The model chains calls inside a short JavaScript program.
*   **PostgreSQL** - December 11. Minor releases move to the second Thursday of even-numbered months, starting February 11, 2027.
*   **GPT-6.3 Astra** - December 11. Model id `gpt-6.3-astra`, at $8 and $40 per million tokens. Persistent mode can run for up to 24 hours. Also on Bedrock and in GitHub Copilot.
*   **Vite** - December 11. CISA lists CVE-2026-140097. Exposed dev servers need 6.4.6, 7.3.8, 8.1.7, 8.2.5, or 8.3.7. Versions 4 and 5 have no fix.
*   **PostHog** - December 11. An attacker took 329 AI provider keys that had been stored as plain text. Rotate a key you pasted into PostHog.
*   **Infire** - December 11. Cloudflare open-sourced its Rust inference engine as a research reference under Apache 2.0, and said it is a generation behind engines it would use for new models.

The ASP.NET reboot is the change that cannot sit in a backlog, and the orjson migration is the one with no upstream patch to wait for. Package URLs and the Ruby preview are the pieces you can adopt on your own schedule. GPT-6.3 Astra is the model id to try if a coding agent needs to watch a recording or stay on one task overnight. If the distance between a package name in an SBOM and a process still running on a stolen machine key is the part you want to study, the [ExpertEdge Solutions Architect track](https://www.expertedge.org/roles/solutions-architect?utm_source=singhajit&utm_medium=blog&utm_campaign=dev_weekly&utm_content=dec-7-13-2026){:target="_blank" rel="sponsored noopener"} connects those tradeoffs with system design and distributed systems, with 50% off using code `AJIT50`.
