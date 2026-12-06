---
layout: post
seo: true
title: "Dev Weekly Nov 30-Dec 6, 2026: Post-Quantum Cryptography, Laravel Rust, Kotlin 2.5, EBS, Amazon Ergo"
subtitle: "NSA and CISA push a faster post-quantum migration, Laravel ships Rust and Go frameworks, Kotlin 2.5 stabilizes WebAssembly, EBS bills for stored data, and Amazon releases the Ergo model."
date: 2026-12-06
categories: tech-news
permalink: /dev-weekly/2026/nov-30-dec-6/post-quantum-laravel-rust-kotlin-25-ebs-ergo/
share-img: /assets/img/posts/dev_weekly/tech-news-30nov-6dec-2026.png
thumbnail-img: /assets/img/posts/dev_weekly/tech-news-30nov-6dec-2026.png
discover-img: /assets/img/posts/dev_weekly/tech-news-30nov-6dec-2026.png
description: "Dev Weekly for November 30 to December 6, 2026: NSA and CISA accelerate post-quantum migration, Laravel ships Rust and Go, and Kotlin 2.5 stabilizes Wasm. EBS Adaptive Volumes (gp3a and io2a) bill for stored data instead of provisioned size, multi-AZ gp3 and io2 volumes replicate writes across two Availability Zones, and Athena's DuckDB preview runs queries up to twice as fast as engine version 3. Aurora PostgreSQL branching gives each pull request a copy-on-write database, JavaScript Import Text reaches stage 4, and Docker VMM reaches general availability in Docker Desktop 4.101. Amazon Ergo is a 1.1 trillion parameter open-weight model at $1 per million input tokens and $3 per million output tokens on Bedrock. Spring AI Agent starts as an incubating JVM project, GitHub Copilot server-to-server authentication reaches GA, and new GitHub Apps must use eight-hour user tokens from January 5, 2027. In cloud security, vulnerability management, and supply chain security, NSA and CISA say recent model advances are not an immediate widespread cryptography break while still pushing post-quantum upgrades; Django patches a PostGIS file-write flaw; Azure API Management Classic customers must rotate secrets after CVE-2026-139934; and Node.js will ship high-severity fixes on December 9. Cognition raises over $3 billion at a $78 billion valuation, Aikido raises $370 million at $4 billion, Cloudflare acquires Varlock, and JetBrains opens a voluntary departure program."
keywords: "dev weekly November 30 to December 6 2026, software developer news November 30-December 6 2026, post-quantum cryptography migration NSA CISA ONCD CNSA 2.0 TLS 1.3 X25519MLKEM768 RFC 10024 ML-KEM harvest now decrypt later, Laravel Rust beta laravel new --rust Rust 1.99 Axum Tokio, Laravel Go beta laravel new --go Go 1.27, Laravel Cloud Rails Django, Kotlin 2.5.0 Kotlin/Wasm stable wasmJs -Xfull-value-classes value classes, Amazon EBS Adaptive Volumes gp3a io2a TRIM multi-AZ volumes, Amazon Athena DuckDB preview SelectedEngineVersion DuckDB Iceberg v3, Aurora PostgreSQL database branching preview copy-on-write, TC39 Import Text stage 4 type text import attributes, TypeScript 7.1 RC typescript@rc, Docker VMM GA Docker Desktop 4.101, Amazon Ergo amazon.ergo-1.0 global.amazon.ergo-1.0 1.1T 55B open weights Bedrock, Spring AI Agent Spring AI 3.0, GitHub Copilot server-to-server authentication, GitHub Apps expiring user tokens January 5 2027, Claude Opus 4.8 fast deprecated Copilot, NSA CISA ONCD post-quantum cryptography CNSA 2.0, Django 6.1.4 6.0.11 5.2.20 CVE-2026-124827 RasterField, Azure API Management CVE-2026-139934 MZK9-GH0, PingIDM CVE-2026-80325 CVE-2026-80326, CRI-O container restore checkpoint_only, OpenTofu 1.13.11 bastion_host_key, Node.js December 9 2026 security releases, Cognition $3 billion $78 billion valuation, Aikido $370 million Series C $4 billion, Cloudflare Varlock .env.schema, Stripe ArchAstro, Automattic Miles, JetBrains voluntary departure, Amazon layoffs 300 Goodreads, cloud security enterprise AI vulnerability management observability supply chain security DevOps"
comments: true
tags: ["dev-weekly", "tech-news", "software-development-news"]
expertedge_title: "Build the Architecture Behind This Week's Releases"
expertedge_description: "Go deeper on API boundaries, distributed systems, data platforms, and production tradeoffs with the Solutions Architect track on ExpertEdge by Packt."
faq:
  - question: "What is the biggest software developer news from November 30 to December 6, 2026?"
    answer: "NSA, CISA, and the Office of the National Cyber Director said recent model advances are not an immediate widespread break of ordinary cryptography, and NSA still told national security operators to speed up post-quantum migration. The same week, Laravel released Rust and Go frameworks, Kotlin 2.5 made Wasm stable, and AWS launched pay-for-use EBS volumes, Athena on DuckDB, and Aurora database branches."
  - question: "How do you start a Laravel Rust or Laravel Go app?"
    answer: "Install the new Laravel CLI, then run laravel new example-app --rust or laravel new example-app --go. Rust apps need Rust 1.99 or later. Go apps need Go 1.27 or later. Both are beta, so APIs can still break before 1.0. If laravel --version does not start with Laravel CLI, another installer is ahead of ~/.laravel/bin on your PATH."
  - question: "What changes in Kotlin 2.5.0?"
    answer: "Kotlin/Wasm is stable for production, with the exception of JavaScript interop, the WebAssembly Component Model, and the WasmImport and WasmExport annotations. Full value classes are an alpha preview enabled with -Xfull-value-classes. Set the Kotlin version to 2.5.0 in your build script, and replace the removed wasm() Gradle target with wasmJs()."
  - question: "How does Amazon EBS Adaptive Volumes billing work?"
    answer: "gp3a and io2a charge for the bytes stored on the volume, not the size you provision. TRIM is on by default, so deleted data can drop off the bill. gp3a does not include baseline performance. You provision at least 1,000 IOPS and 125 MiB/s. Multi-AZ replication is a separate feature on gp3 and io2, and adaptive volumes cannot use it."
  - question: "What should developers change after this week's post-quantum guidance?"
    answer: "Inventory public-key algorithms, signatures, certificates, and firmware roots. Move TLS terminators to TLS 1.3 with the hybrid group X25519MLKEM768, and keep AES-256 for bulk data. Long-lived signatures in code signing, firmware, and private PKI take longer because some devices cannot take a new root. The December 4 walkthrough, Post-Quantum Cryptography: Your Encrypted Traffic Is Already Being Saved, covers TLS, SSH, and the silent fallback to elliptic curves."
---

Post-quantum migration was the story the industry actually argued about. On December 2, NSA, CISA, and the White House cyber office said recent model advances are not an immediate, widespread break of everyday encryption. NSA still told national security operators to speed up the move, and Mozilla, Docker, and Google Cloud repeated that advice within two days.

Laravel also took its framework to Rust and Go, and Kotlin 2.5 made WebAssembly stable. AWS launched EBS volumes that bill for stored bytes, an Athena engine based on DuckDB, and database branches for Aurora PostgreSQL. Amazon Ergo was the model launch that changed the price of a coding agent on Bedrock.

---

## <i class="fas fa-fire"></i> Top Stories This Week

### NSA and CISA Tell Teams to Speed Up Post-Quantum Migration - [<i class="fas fa-external-link-alt"></i>](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities){:target="_blank"}

On December 2, the Office of the National Cyber Director, NSA, and CISA published a [joint statement](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities){:target="_blank"} on recent frontier-model work in cryptography. Companies had disclosed discoveries that affect some systems now in use. The agencies' assessment is that those advances are not an immediate, widespread threat to the encryption that protects ordinary traffic.

The same day, NSA told national security system owners and their vendors to [speed up the post-quantum move](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/){:target="_blank"}. The list is an inventory of public-key algorithms, signatures, certificates, and firmware checks, then CNSA 2.0 where it is required, TLS 1.3 where you can turn it on, and a plan for roots of trust that cannot be patched in the field. Mozilla, Docker, and Google Cloud each pointed their customers at that acceleration on December 3 and 4.

For a normal service, the first change is the TLS terminator. The hybrid group to turn on is `X25519MLKEM768`, which runs ML-KEM-768 and X25519 together, as specified in RFC 10024. AES-256 can stay for the bulk data. Signatures in firmware, code signing, and private PKI are the slower half, because a device that cannot take a new root stays exposed for its whole life. I published the migration steps for TLS, SSH, and signing on December 4 in [Post-Quantum Cryptography: Your Encrypted Traffic Is Already Being Saved](/post-quantum-cryptography/){:target="_blank" rel="noopener"}.

### Laravel Ships Full-Stack Frameworks for Rust and Go - [<i class="fas fa-external-link-alt"></i>](https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework){:target="_blank"}

On December 1, Laravel released the [first beta of Laravel Rust](https://laravel.com/blog/introducing-laravel-for-rust){:target="_blank"}, and [Laravel Go](https://laravel.com/blog/introducing-laravel-for-go){:target="_blank"} followed on December 2. These are separate frameworks that reuse Laravel's conventions. An existing PHP application stays on PHP. Routing, sessions, auth, models, queues, mail, durable workflows, and Inertia ship together. Rust sits on Axum and Tokio. Go sits on the standard `net/http` package and goroutines, so an existing Go handler can still plug in.

Both are beta, and releases before 1.0 can break APIs. Create an app with `laravel new example-app --rust` or `laravel new example-app --go`. Rust needs 1.99 or later. Go needs 1.27 or later. The installer is `curl -fsSL https://laravel.com/install.sh | sh`. If `laravel --version` does not start with `Laravel CLI`, Herd or the old Composer installer is still first on your `PATH`. New apps default to PostgreSQL, Inertia, React, and TypeScript. In Rust, every request input struct has to declare who may submit it, or the project does not compile.

[Laravel's own benchmark](https://laravel.com/blog/laravel-rust-benchmark){:target="_blank"}, updated with Go numbers on December 3, ran a small read-only API against 200 rows on a 4 GiB Cloud instance. In the best 10-second window with no failed requests, Laravel Rust served 1,774 requests per second and Laravel Go served 1,294. Laravel PHP served 97. The apps are simple, so a larger product will not copy those rates, but the gap is the reason the project took this bet. Laravel Cloud also hosts Rails, Django, Go, Node, and Rust with the same managed databases and scale-to-zero compute. PHP apps gained Agent Kit and Converse in the same launch, for putting an agent on Slack, Telegram, GitHub, or the web.

### Kotlin 2.5 Makes Wasm Stable and Previews Full Value Classes - [<i class="fas fa-external-link-alt"></i>](https://blog.jetbrains.com/kotlin/2026/12/kotlin-2-5-0-released/){:target="_blank"}

On December 2, [Kotlin 2.5.0](https://blog.jetbrains.com/kotlin/2026/12/kotlin-2-5-0-released/){:target="_blank"} made Kotlin/Wasm stable. Production browser and WASI apps can drop the experimental opt-in, and stable Wasm APIs now follow Kotlin's compatibility rules. The promise stops at the edges that are still moving: JavaScript interop, the WebAssembly Component Model, and `@WasmImport` and `@WasmExport`. Generated binaries also get smaller. Sharing classes for suspend lambdas cuts a deployed Wasm app by about 3% to 4% on average. The `wasm()` Gradle target is gone. Use `wasmJs()`.

[Full value classes](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/){:target="_blank"} are in alpha, so they are for experiments while the design is still moving. An inline value class could wrap one property. A full value class can hold many, and two instances with the same properties are the same value. The compiler writes `equals()`, `hashCode()`, and `toString()`, and skips `copy()` and `componentN()`. Enable the alpha with `-Xfull-value-classes`. From JDK 28, Kotlin can compile these to JVM value classes. Until the design settles, JetBrains wants them in toy projects.

A few stable cleanups will show up in ordinary builds. Name-based destructuring in `only-syntax` mode is the default: `(val x, val y)` matches names, while `val (x, y)` stays positional. The unused return value checker is on by default in `check` mode. Kotlin/JS can target `es2020`, including `BigInt`, and Kotlin/JVM can target Java 28. Set the version to `2.5.0` in the build script after updating IntelliJ IDEA or Android Studio.

### EBS Can Bill for the Data You Store, and Survive a Second Availability Zone - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/11/ebs-adaptive-volumes){:target="_blank"}

On November 30, Amazon EBS launched [Adaptive Volumes](https://aws.amazon.com/about-aws/whats-new/2026/11/ebs-adaptive-volumes){:target="_blank"}. `gp3a` and `io2a` still have a provisioned maximum size, which is what the operating system sees, but the storage line item follows `VolumeConsumedBytes`. TRIM is on by default, so deleted files can leave the bill. AWS says `gp3a` can cut storage cost by up to 50% versus `gp3` for volumes over 250 GB, and `io2a` by up to 25% versus `io2`. Past 500 GB stored, a lower storage rate applies on its own.

Performance is a separate purchase. Unlike `gp3`, `gp3a` has no baseline IOPS or throughput included with capacity. You provision at least 1,000 IOPS and 125 MiB/s. Boot volumes and anything under 250 GB should stay on `gp3`. Convert an existing `gp3` or `io2` volume with Elastic Volumes without downtime. Adaptive volumes are not offered on Outposts, Local Zones, or Wavelength, and they cannot be multi-AZ.

[Multi-AZ volumes](https://aws.amazon.com/about-aws/whats-new/2026/11/ebs-multi-az-volumes){:target="_blank"} landed the same day for `gp3` and `io2`. EBS synchronously writes each block to a standby Availability Zone you choose. Failover is one API call, with a recovery point of zero. Durability is 99.9999% for `gp3` and 99.99999999% for `io2`. Reads stay close to single-AZ latency. Writes add the cross-AZ round trip. AWS Elastic Disaster Recovery can already target these volumes.

### Athena Can Now Run Those Queries on DuckDB - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/12/amazon-athena-now-powered-by-duckdb){:target="_blank"}

On December 1, AWS put [DuckDB inside Amazon Athena](https://aws.amazon.com/about-aws/whats-new/2026/12/amazon-athena-now-powered-by-duckdb){:target="_blank"} as a preview. The data stays in S3 and the Glue Data Catalog. You write DuckDB SQL, and Athena runs it on serverless workers. Small queries stay on one worker. Larger ones fan out, which AWS calls DuckDB Scales, and that plugin is due to be open sourced when Athena's DuckDB engine reaches general availability in 2027. AWS says queries run up to twice as fast as Athena engine version 3, and cost up to 50% less once they scan 100 GB or more. Iceberg v3 tables are included. Results can stream back as Apache Arrow through a new API and an ADBC driver.

Turn it on by setting `EngineVersion.SelectedEngineVersion` to `DuckDB` on the workgroup. A workgroup left on automatic selection keeps using engine version 3. The preview is in `us-east-1`, `us-east-2`, `us-west-2`, `eu-west-1`, and `ap-northeast-1`. CLI and SDK builds from before December 1 cannot override the engine on a single `StartQueryExecution` call or read `GetQueryResultStream`. A DuckDB extension also lets you draft SQL locally and send the same statement to Athena when the laptop is no longer enough. Amazon Redshift shipped a matching DuckDB extension the same day, so a local session can run Redshift SQL too.

### Aurora PostgreSQL Can Branch Production Data for One Pull Request - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/12/aurora-postgresql-branching-preview/){:target="_blank"}

On December 2, [Aurora PostgreSQL database branching](https://aws.amazon.com/about-aws/whats-new/2026/12/aurora-postgresql-branching-preview/){:target="_blank"} entered preview for engine 17 and newer in US East (Ohio), Europe (Frankfurt), and Asia Pacific (Mumbai). A branch is a writable, copy-on-write copy with its own endpoint. Developers and coding agents can run migrations against production-shaped data without writing to the parent cluster. You pay Aurora's existing serverless rates for compute and for the data the branch changes. There is no separate branching fee. Idle branches scale to zero.

A branch cannot be merged back into the parent. Apply the migration through the pipeline you already use. Each branch is one serverless instance, with no Multi-AZ failover, no automated backups, and no SLA. Parameters and the engine version come from the parent. During preview you cannot edit a branch after creating it. Each branch needs a lifetime from 1 hour to 90 days, and Aurora deletes it when that timer ends. A cluster can have 50 branches, or 10 on the free tier. Create them from the console, CLI, SDKs, or the AWS MCP Server, and tie creation to a pull request with EventBridge. Branches copy the parent's users, encryption, IAM rules, and dynamic data masking. Masking on a branch is whatever masking the parent already has.

### Amazon Ergo Puts a 1.1 Trillion Parameter Coding Model on Bedrock - [<i class="fas fa-external-link-alt"></i>](https://www.aboutamazon.com/amazon-ergo){:target="_blank"}

On December 1, Amazon released [Ergo](https://www.aboutamazon.com/amazon-ergo){:target="_blank"}, an open-weight mixture-of-experts model aimed at software work and long agent tasks. It has 1.1 trillion total parameters and 55 billion active per token, a 1 million token context, and up to 128,000 tokens of output. On Bedrock, served on Trainium3, Amazon says it produces more than 400 output tokens per second.

The Bedrock model id is `amazon.ergo-1.0`. In-region endpoints are not available. Use `global.amazon.ergo-1.0` or `us.amazon.ergo-1.0`. Global on-demand prices are $1 per million input tokens, $0.03 per million cached input tokens, and $3 per million output tokens. US cross-region inference is $1.10 and $3.30. Standard, Flex, and Batch share those rates. Bedrock runs it with zero data retention and zero operator access, and prompts are not used to train models. Weights are on Hugging Face as `Amazon-FMR/Ergo` under the Amazon Ergo Open-Weights License, which allows commercial use if you follow the acceptable use policy. SGLang and vLLM can serve them. Coding tools can call the model through Claude Code with a LiteLLM proxy, or through Codex, OpenCode, and Kiro. A limited Turbo preview on Trainium3SR reaches 2,200 output tokens per second. That price is not published yet.

---

{% include ads/in-article.html %}

## <i class="fas fa-code"></i> Developer Tools & Platforms

### JavaScript Import Text Reaches Stage 4 - [<i class="fas fa-external-link-alt"></i>](https://github.com/tc39/proposal-import-text){:target="_blank"}

On December 1, TC39 advanced [Import Text](https://github.com/tc39/proposal-import-text){:target="_blank"} to stage 4, the point where a proposal is finished and ready for the language standard. The meeting notes landed in the proposals repo on December 2. The syntax matches JSON imports:

`import readme from "./README.md" with { type: "text" };`

The module's default export is the file contents as a string. That is static, so bundlers can include the file while building, and the path is relative to the module rather than the page. There is no encoding argument. A file that is not the encoding the host already uses still needs a bytes import and `TextDecoder`. Deno and Bun have accepted `type: "text"` ahead of the standard. Browsers still have to ship it. The same meeting moved Fused Multiply-Add to stage 2.7.

[TypeScript 7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/){:target="_blank"}, published December 4, teaches the compiler to understand import attributes on ambient module patterns, so `*.md` and `*.txt` do not each need a hand-written wildcard just to type a string import. Install the release candidate with `npm install -D typescript@rc`. It also publishes an experimental WebAssembly build for the browser and WASI. Stable TypeScript 7.1 is still to come.

### Docker Desktop Gets Its Own Virtual Machine, and Gives the Memory Back - [<i class="fas fa-external-link-alt"></i>](https://www.docker.com/blog/announcing-docker-vmm-ga/){:target="_blank"}

On December 1, Docker VMM reached general availability in Docker Desktop 4.101 for macOS, Windows on x86, and Linux. Docker used to borrow a third-party hypervisor to run the Linux VM behind Desktop. It now owns that layer, which is also what Docker Sandboxes use. Docker says common container tasks are about twice as fast. On Windows, searching a large codebase is about seven times faster than the Hyper-V backend, with a VM that stays as isolated as Hyper-V. When containers exit, the VM returns memory to the host instead of holding the peak allocation.

Nothing moves by itself if you already have Desktop installed. You stay on the current backend until you switch. New installs will move over gradually, and the older backends remain available. The isolation story matters more once an agent is building and running code on the laptop. Pick the backend per machine rather than assuming a company-wide default changed on December 1.

### GitHub Bills Copilot to an App, and New Apps Lose Non-Expiring User Tokens - [<i class="fas fa-external-link-alt"></i>](https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/){:target="_blank"}

GitHub made [server-to-server authentication for Copilot](https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/){:target="_blank"} generally available. A service built with the Copilot SDK can call Copilot with a short-lived GitHub App installation token instead of a signed-in user. Usage is billed to the organization where the app is installed, and that org's model policies and budgets still apply. Owners can see app usage in the AI usage CSV and cut it off by suspending the app. Preview setups keep working.

From January 5, 2027, [new GitHub Apps and OAuth apps](https://blog.github.com/changelog/2026-12-04-require-expiring-user-tokens-for-new-github-apps-and-oauth-apps-ga-ga/){:target="_blank"} on GitHub.com and GHE.com can no longer opt out of expiring user tokens. New user access tokens last eight hours, and the app refreshes them. Tokens already issued keep their old lifetime. Copilot code review also gained a public preview that flags a dependency vulnerability or a license problem in the pull request that introduces it. The scans are available on Copilot Pro, Pro+, Max, Business, and Enterprise, and they draw extra AI credits.

---

## <i class="fas fa-robot"></i> AI & Models

### Spring AI Agent Gives Java and Kotlin a Typed Agent API - [<i class="fas fa-external-link-alt"></i>](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement/){:target="_blank"}

On December 3, the Spring team, working with JetBrains, published [Spring AI Agent](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement/){:target="_blank"} as an incubating project on top of Spring AI 2.1. `ChatClient` could already call a model. The new project adds an `Agent<I, O>` type whose input and output are records or data classes, graph-style orchestration, durable runs, and Agent2Agent interoperability. Streaming uses the new stream-source library and virtual threads on Java 21 and newer, falling back to platform threads on Java 17. The plan is to fold this into Spring AI 3.0 in May 2027. The design takes ideas from JetBrains Koog, and the Spring team built it with JetBrains.

### Copilot Drops Claude Opus 4.8 Fast - [<i class="fas fa-external-link-alt"></i>](https://blog.github.com/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/){:target="_blank"}

On November 30, GitHub removed Claude Opus 4.8 (fast) from Copilot Chat, inline edit, ask mode, agent mode, and completions, after Anthropic ended access. The suggested replacement is the latest Claude Opus model. Copilot Business and Enterprise customers on the default model policy get that alternative enabled. If an admin turned the global default off, the replacement stays off until someone enables it in the model policy.

---

## <i class="fas fa-shield-alt"></i> Security

### Django Patches a PostGIS File Write, and Three Smaller Holes - [<i class="fas fa-external-link-alt"></i>](https://www.djangoproject.com/weblog/2026/dec/02/security-releases/){:target="_blank"}

On December 2, Django released 6.1.4, 6.0.11, and 5.2.20. The high-severity bug, `CVE-2026-124827`, is in `RasterField` on PostGIS. A user-controlled raster definition with a non-default GDAL driver could make the database server write a file, and some drivers turn that into code execution. Admin, `ModelForm`, and writable serializers reached it because the field fell back to a `CharField` widget. `RasterField` now defaults to `editable = False`. Assigning a dict or JSON string that names another driver raises `GDALException`. Wrap a trusted definition in `GDALRaster` if you need that driver. Geometry fields are unaffected. Untrusted input can still trigger server-side requests, so validate before it reaches the field.

The same releases fix a moderate XSS in `truncatechars_html` when the truncated length matches the text and the result is rendered in an attribute, a low-severity cache poisoning bug when request paths contain `.` or `..`, and two low-severity admin changelist leaks. `build_absolute_uri()` now keeps dot segments. Clear caches after upgrading, because old cached responses are left in place.

### Rotate Azure API Management Secrets If a Classic Tier Was Exposed - [<i class="fas fa-external-link-alt"></i>](https://msrc.microsoft.com/update-guide/en-US/advisory/CVE-2026-139934){:target="_blank"}

On December 3, Microsoft documented `CVE-2026-139934`, a critical authorization bug in Azure API Management with a CVSS 9.8 score. An unauthenticated attacker could send crafted requests and perform admin actions, including secrets management, on Classic Developer, Basic, Standard, and Premium instances. CISA added it to the known-exploited catalog on December 4. v2 and Consumption tiers are not affected.

Microsoft says it fixed the service on November 19. There is no customer patch to install, and that fix does not revoke secrets that were already copied. Check Service Health for tracking id `MZK9-GH0`. If the instance was exposed, rotate subscription keys, named values, backend credentials, OAuth and OpenID secrets, logger connection strings, and Key Vault secrets that API Management references. Create the replacement at the issuer, update API Management, test, then revoke the old value. Secrets rotated after the November notifications do not need a second rotation.

### More Exploited Flaws, and a Warning About Agentic Attack Tools - [<i class="fas fa-external-link-alt"></i>](https://www.cisa.gov/news-events/alerts/2026/12/04/cisa-adds-three-known-exploited-vulnerabilities-catalog){:target="_blank"}

CISA added six other vulnerabilities to the exploited catalog between November 30 and December 4. PingIDM has two: `CVE-2026-80325` lets an authenticated user reach code execution through policy-object validation, and `CVE-2026-80326` lets a lower-privileged user skip field-level permissions. TYPO3 `CVE-2026-125160` can leak upload storage paths through an error message. Rejetto HTTP File Server `CVE-2026-61500` uses a weak random number generator. Acronis Backup `CVE-2026-87887` is an authorization bug in the cPanel and Plesk plugins that can disclose sensitive information.

On November 30, CISA also warned that attackers are using agentic offensive frameworks, naming ARTEX, Cairn, PentAGI, HexStrike, and Cyber Strike AI, to move through networks faster. The alert is for defenders watching identity, remote management, and unexpected agent traffic.

[CRI-O changed a default](https://www.cncf.io/blog/2026/12/04/cri-o-ended-support-for-container-level-restore/){:target="_blank"} for a related reason. Current patch releases in the 1.35 and 1.36 branches set `container_level_enabled` to `checkpoint_only`. Creating a checkpoint can stay on. Restoring a container from one is off, because restore could bypass the security context and write files. Earlier patches in those branches turned restore on whenever CRIU was installed. Check the setting on each node before assuming the new default is in effect.

[OpenTofu 1.13.11](https://github.com/opentofu/opentofu/releases/tag/v1.13.11){:target="_blank"} fixes provisioner SSH so `bastion_host_key` is used as the bastion key. Older releases checked the target `host_key` instead. OpenTofu 1.12.13 updates the Go toolchain for `GO-2026-6859`, an HTTP/1 server crash. [Node.js](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases){:target="_blank"} will publish its own fixes on or shortly after December 9 for the 26.x, 24.x, and 22.x lines. The highest issue in each line is rated high. The builds are not out yet.

---

## <i class="fas fa-coins"></i> Funding & Industry Deals

### Cognition Raises Over $3 Billion, and Aikido Raises $370 Million - [<i class="fas fa-external-link-alt"></i>](https://cognition.com/blog/cognition-at-78b){:target="_blank"}

On December 3, Cognition said it had [raised over $3 billion](https://cognition.com/blog/cognition-at-78b){:target="_blank"} at a $78 billion valuation, led by Founders Fund, General Catalyst, Lightspeed, Khosla Ventures, and Avenir. Since the September round, the company says daily merged Devin pull requests rose 95% and revenue run-rate moved from nearly $900 million to over $1.4 billion. About 20% of Devin sessions are now security work.

The same day, Aikido announced a [$370 million Series C](https://www.aikido.dev/blog/funding-series-c){:target="_blank"} at a $4 billion valuation, led by PSG Equity. It plans to grow from about 400 people to more than 700 next year, and to expand enterprise cloud fixes, endpoint protection, and workforce defenses against AI phishing.

### Cloudflare Buys Varlock, Stripe Buys ArchAstro, and Automattic Buys Miles - [<i class="fas fa-external-link-alt"></i>](https://blog.cloudflare.com/varlock-joins-cloudflare){:target="_blank"}

On December 2, Cloudflare acquired [Varlock](https://blog.cloudflare.com/varlock-joins-cloudflare){:target="_blank"}, an open-source tool that replaces a loose `.env` file with a committed `.env.schema`. Sensitive values load from a vault such as 1Password, so an agent can see the shape of the configuration without reading the secret. Varlock stays MIT-licensed and vendor-neutral. The team will work on Cloudflare Secrets Store instead of a hosted Varlock product. Terms were not disclosed.

On November 30, Stripe acquired [ArchAstro](https://www.geekwire.com/2026/stripe-acquires-archastro-a-seattle-ai-startup-led-by-a-former-exec-at-the-payments-giant/){:target="_blank"}, a Seattle startup that scores the risk of code written by agents. GeekWire reported that five people are joining Stripe and that the price was not shared. On December 2, Automattic acquired [Miles](https://ma.tt/2026/12/miles/){:target="_blank"}, Andy Peatling's AI design agent, which exports a site as an editable WordPress block theme. Peatling is returning to Automattic. No price was published.

### Layoffs: JetBrains Offers Voluntary Exits, and Amazon Cuts About 300 Roles

*   **JetBrains:** On December 1, CEO Kirill Skrygan announced a [Voluntary Departure and Support Programme](https://blog.jetbrains.com/blog/2026/12/01/jetbrains-at-26-our-priorities/){:target="_blank"}. Eligible employees can leave with a package. The company said it will have a smaller team and will keep investing in its IDEs, JetBrains Air, and Kotlin. It did not say how many people are eligible.
*   **Amazon:** Amazon told TechCrunch that a reduction discussed at the start of the week eliminated [about 300 roles](https://techcrunch.com/2026/12/04/no-amazon-didnt-lay-off-goodreads-entire-engineering-team-just-some-of-them/){:target="_blank"}, including Stores, human resources, books, Kindle, and Amazon Business. A small number of Goodreads employees in Seattle were included. Amazon said engineering support for Goodreads has not changed, after reports claimed the whole engineering team was cut.

---

{% include ads/in-article.html %}

## <i class="fas fa-chart-bar"></i> The Numbers That Matter

- **1,774 requests per second** for Laravel Rust and **1,294** for Laravel Go, against **97** for Laravel PHP, in a small read-only Cloud benchmark
- **$1 and $3 per million tokens** for Amazon Ergo input and output on global Bedrock inference, at **more than 400** output tokens per second
- **Up to 2x** faster Athena queries, and **up to 50%** lower cost on scans of **100 GB** or more, versus Athena engine version 3
- **Up to 50%** lower EBS storage cost for `gp3a` versus `gp3` on volumes over **250 GB**
- **99.99999999%** durability claimed for `io2` multi-AZ volumes, and **99.9999%** for `gp3` multi-AZ
- **$3 billion** raised by Cognition at a **$78 billion** valuation, with revenue run-rate over **$1.4 billion**
- **$370 million** Series C for Aikido Security at a **$4 billion** valuation

---

## <i class="fas fa-calendar-alt"></i> Quick Hits

*   **EBS Adaptive Volumes and multi-AZ** - November 30. `gp3a` and `io2a` bill for stored bytes. `gp3` and `io2` can replicate synchronously to a second Availability Zone.
*   **AWS Amplify** - November 30. The relaunch bundles hosting, PostgreSQL, authentication, and a generated Data API, with a live URL in under a minute.
*   **Claude Opus 4.8 (fast)** - November 30. GitHub removed it from every Copilot surface. Switch workflows to the latest Claude Opus model.
*   **Stripe and ArchAstro** - November 30. Stripe bought the agent code-review startup. Five people are joining, and the price was not disclosed.
*   **Laravel Rust and Laravel Cloud** - December 1. `laravel new example-app --rust` needs Rust 1.99. Cloud also runs Rails, Django, Go, Node, and Rust.
*   **Docker VMM** - December 1. Generally available in Docker Desktop 4.101. Existing installs stay on the current hypervisor until you switch.
*   **Athena on DuckDB** - December 1. Preview workgroups set `SelectedEngineVersion` to `DuckDB` in five regions. Automatic selection stays on engine version 3.
*   **Amazon Ergo** - December 1. Open weights, model id `amazon.ergo-1.0`, $1 and $3 per million tokens on global Bedrock inference.
*   **EC2** - December 1. P7-VeraRubin UltraServers and P7-Rubin instances reached general availability, along with Graviton5 X9g, X9gd, I9g, and I9ge instances.
*   **JetBrains** - December 1. Voluntary departure packages, with a smaller team planned and no headcount given.
*   **Import Text** - December 1. TC39 stage 4 for `import file from "./notes.md" with { type: "text" }`. The proposals repo recorded it on December 2, and TypeScript 7.1 RC types those attributes.
*   **Kotlin 2.5.0** - December 2. Wasm is stable. Full value classes are alpha via `-Xfull-value-classes`. Replace `wasm()` with `wasmJs()`.
*   **Laravel Go** - December 2. `laravel new example-app --go` needs Go 1.27. The beta sits on `net/http`.
*   **Aurora branches** - December 2. Preview for PostgreSQL 17 and newer in Ohio, Frankfurt, and Mumbai. Copy-on-write, scale to zero, and no merge back to production.
*   **Post-quantum migration** - December 2. ONCD, NSA, and CISA say recent model advances are not an immediate widespread break, and NSA still wants a faster CNSA 2.0 move. The TLS, SSH, and signing steps are in [Post-Quantum Cryptography](/post-quantum-cryptography/){:target="_blank" rel="noopener"}.
*   **Django** - December 2. Upgrade to 6.1.4, 6.0.11, or 5.2.20. `CVE-2026-124827` can write files through `RasterField` on PostGIS.
*   **Node.js** - December 2. High-severity security releases for 26.x, 24.x, and 22.x are scheduled for December 9.
*   **Varlock and Miles** - December 2. Cloudflare bought the MIT-licensed `.env.schema` tool. Automattic bought the Miles design agent for WordPress.
*   **Spring AI Agent** - December 3. Incubating `Agent<I, O>` APIs for Java and Kotlin, aimed at Spring AI 3.0 in May 2027.
*   **Cognition and Aikido** - December 3. Over $3 billion at a $78 billion valuation, and a $370 million Series C at $4 billion.
*   **Copilot review scans** - December 3. Public preview flags a new dependency's vulnerabilities and license issues inside the pull request.
*   **GKE scale** - December 3. Clusters can scale to 5,000 nodes from the console, without a support ticket, in five minutes or less.
*   **Azure API Management** - December 4. CISA lists `CVE-2026-139934`. Classic tiers that were exposed should rotate secrets. v2 and Consumption are not affected.
*   **GitHub tokens** - December 4. From January 5, 2027, new GitHub Apps and OAuth apps issue user tokens that expire after eight hours.
*   **CRI-O** - December 4. Current 1.35 and 1.36 patches default container restore to off with `checkpoint_only`.
*   **Amazon cuts** - December 4. The company put the week's reduction at about 300 roles. Only a small number were on the Goodreads team in Seattle.
*   **IvorySQL 6.0** - December 5. The Oracle-compatible PostgreSQL fork is now based on PostgreSQL 19.0.

The post-quantum guidance is the change that touches production configs this week: hybrid TLS at the terminator, and an inventory of signatures you cannot rotate later. Laravel Rust, stable Kotlin/Wasm, and database branches are the other tools that assume an agent will touch a real system. Secrets in API Management and the PostGIS file-write bug are the reminders that those systems still fail in ordinary ways. If that boundary between product code and production control is the part you want to study, the [ExpertEdge Solutions Architect track](https://www.expertedge.org/roles/solutions-architect?utm_source=singhajit&utm_medium=blog&utm_campaign=dev_weekly&utm_content=nov-30-dec-6-2026){:target="_blank" rel="sponsored noopener"} connects those tradeoffs with system design and distributed systems, with 50% off using code `AJIT50`.
