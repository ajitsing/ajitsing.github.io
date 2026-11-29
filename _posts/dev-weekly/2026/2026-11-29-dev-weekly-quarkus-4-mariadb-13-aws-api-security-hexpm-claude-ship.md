---
layout: post
seo: true
title: "Dev Weekly Nov 23-29, 2026: Quarkus 4, MariaDB 13.1, AWS API Security, Hex.pm, Claude Ship"
subtitle: "Quarkus 4 moves to Java 21 and HTTP/3, MariaDB 13.1 reaches Stable, AWS protects API and AI endpoints, and 1Password, Todoist, Defang, and Hex.pm disclose breaches tied to source control, CI, or backend systems."
date: 2026-11-29
categories: tech-news
permalink: /dev-weekly/2026/nov-23-29/quarkus-4-mariadb-13-aws-api-security-hexpm-claude-ship/
share-img: /assets/img/posts/dev_weekly/tech-news-23-29nov-2026.png
thumbnail-img: /assets/img/posts/dev_weekly/tech-news-23-29nov-2026.png
discover-img: /assets/img/posts/dev_weekly/tech-news-23-29nov-2026.png
description: "Dev Weekly for November 23 to 29, 2026: Quarkus 4 moves to Java 21, Vert.x 5, Jackson 3, Hibernate 8, HTTP/3, and new OpenTelemetry defaults; MariaDB 13.1 reaches Stable with DENY privileges, JSON arrow operators, automatic range partitions, and utf8 now mapping to utf8mb4; and 1Password, Todoist, Defang, and Hex.pm disclose serious breaches tied to GitHub accounts, CI workflows, production systems, and backend services. AWS launches API Gateway API Portal plus WAF protection for APIs, LLM, MCP, and A2A endpoints; ELB for Envoy reaches GA; Elastic 9.6 brings ES|QL data federation over S3; and Anthropic launches Claude Ship with Code Review, PR Steward, and policy-based Claude Approvals. Firefox 161 adds CSS random(), Compression Dictionary Transport, custom Clipboard formats, CSS Typed OM, and WebTransport controls. Vercel Workflow 5.8 cuts step transition overhead to 7 milliseconds, AWS CloudFormation adds 206 resource types, OpenSearch adds distributed joins, Google Cloud launches Agent Gateway and Workspace MCP servers, and Neptune Graph Sessions scale agent graphs to zero. JetBrains releases the open Mellum2.1 coding model, OpenAI adds healthcare API configurations, Gemini adds server-side file slicing, and Claude Code gains MCP-hosted skills. In cloud security, vulnerability management, and supply chain security, 1Password reports stolen source code and customer account records, Todoist says about 6% of users had legacy password hashes exposed, Defang reports its main database and production credentials were copied, Hex.pm confirms command execution on six production servers, Drupal patches two exploited site-takeover flaws, and GeoServer fixes an actively exploited RCE chain. CrowdStrike agrees to buy Zscaler for $43.9 billion, Amazon buys Decart's optimization technology, Expedia agrees to acquire Kiwi.com, Marlowe raises $277 million, and proposed layoffs affect Skyscanner and SAP."
keywords: "dev weekly November 23 to 29 2026, software developer news November 23-29 2026, Quarkus 4.0 Java 21 Vert.x 5 Netty 4.2 Jackson 3 Hibernate ORM 8 Quarkus Data HTTP/3 quarkus update stream 4.0 OpenTelemetry sampling, MariaDB 13.1 Stable MariaDB 13.2 RC DENY JSON arrow operators automatic range partitions utf8 utf8mb4, AWS API Gateway API Portal AWS WAF API Security AI Security LLM MCP A2A Bedrock Guardrails shadow API zombie API, AWS ELB for Envoy GA Envoy Gateway managed load balancer, Elastic 9.6 ES|QL S3 Data Federation AlertZero Universal Alerting, Claude Ship Code Review PR Steward Claude Approvals ship command approvals.yml, Firefox 161 CSS random Compression Dictionary Transport CSS Typed OM custom Clipboard WebTransport, Pointer-driven Animations Level 1 backdrop-filter Filter Effects Level 2, Vercel Workflow 5.8 speculative execution durable workflows, AWS CloudFormation 206 resource types OpenSearch distributed joins Neptune Graph Sessions, Google Cloud Agent Gateway Workspace MCP servers agent identity Model Armor, JetBrains Mellum2.1 12B A2.5B coding model, OpenAI healthcare API gpt-6.2-astra-healthcare gpt-6.2-sol-healthcare, Gemini API file slicing Claude Code MCP skills, 1Password breach November 2026 customer data source code CI CD, Todoist breach 6 percent salted SHA1 password hashes API tokens Slack tokens, Defang breach GitHub App CI production credentials deployment state database, Hex.pm breach CVE-2026-129514, Drupal CVE-2026-132165 CVE-2026-136716, GeoServer CVE-2026-120705 CVE-2026-129243, MONAI Label CVE-2026-133968 Xen Orchestra CVE-2026-133469 Juniper CVE-2026-103406, CrowdStrike Zscaler acquisition $43.9 billion Amazon Decart Expedia Kiwi Marlowe $277 million SAP layoffs Skyscanner layoffs, cloud security enterprise AI vulnerability management observability supply chain security DevOps"
comments: true
tags: ["dev-weekly", "tech-news", "software-development-news"]
expertedge_title: "Build the Architecture Behind This Week's Releases"
expertedge_description: "Go deeper on API boundaries, distributed systems, agent infrastructure, and production tradeoffs with the Solutions Architect track on ExpertEdge by Packt."
faq:
  - question: "What is the biggest software developer news from November 23 to 29, 2026?"
    answer: "Quarkus 4 shipped with Java 21 as its minimum, MariaDB 13.1 became the stable rolling release, and AWS launched organization-wide API and AI endpoint discovery and protection. The same week, 1Password, Todoist, Defang, and Hex.pm disclosed serious breaches tied to source control, CI workflows, production credentials, or backend systems."
  - question: "What changes when upgrading to Quarkus 4?"
    answer: "Quarkus 4 requires Java 21, moves to Vert.x 5 and Netty 4.2, adopts Jackson 3 and Hibernate ORM 8, changes OpenTelemetry defaults to 10% trace sampling over HTTP/protobuf on port 4318, and adds Quarkus Data, HTTP/3, virtual-thread configuration, and an observability dashboard. Run quarkus update --stream=4.0 and review the migration guide."
  - question: "What is new in MariaDB 13.1?"
    answer: "MariaDB 13.1 adds DENY privileges, MySQL-compatible JSON arrow operators, automatic range partition creation, better vector-index visibility, and an optimizer context recorder. The important compatibility change is that utf8 now means utf8mb4 rather than utf8mb3."
  - question: "What happened in the Hex.pm security incident?"
    answer: "On November 23, an attacker exploited CVE-2026-129514 to execute commands on six Hex.pm web servers. Hex found no package modifications or database writes, but it could not rule out data reads. Users should change their Hex.pm password, reset two-factor authentication, use repo.hex.pm, and update their Hex client when the new signing release arrives."
  - question: "How does Claude Ship approve pull requests?"
    answer: "Claude Ship combines the generally available Code Review with beta PR Steward and Claude Approvals agents. PR Steward fixes CI failures, conflicts, and review feedback, while Claude Approvals evaluates a repository policy file. Anthropic recommends starting in observe mode before making its check required for merges."
---

Quarkus 4 was the core-stack release of the week, moving the Java framework to Java 21, Vert.x 5, Jackson 3, and Hibernate 8. MariaDB 13.1 also became the project's stable rolling release, while Elastic 9.6 let Serverless users query S3 data with ES\|QL without ingesting it first.

Security teams got the week's other theme. 1Password, Todoist, Defang, and Hex.pm all disclosed breaches tied to source control, CI workflows, or backend systems. Meanwhile, AWS launched organization-wide discovery and protection for ordinary APIs and AI endpoints, then made its managed Envoy load balancer generally available. Anthropic pushed managed control into code review with Claude Ship, where agents can review a pull request, repair it, and apply a team's approval policy.

---

## <i class="fas fa-fire"></i> Top Stories This Week

### Quarkus 4 Moves to Java 21, HTTP/3, Jackson 3, and Hibernate 8 - [<i class="fas fa-external-link-alt"></i>](https://quarkus.io/blog/quarkus-4-0-released/){:target="_blank"}

On November 25, [Quarkus 4.0 shipped](https://quarkus.io/blog/quarkus-4-0-released/){:target="_blank"} after two years of preparation. Java 21 is now the minimum runtime and Java 25 is recommended. The framework's networking layer moves to Vert.x 5 and Netty 4.2, JSON processing moves to Jackson 3, and the persistence stack moves to Hibernate ORM 8, Hibernate Reactive 5.1, and Hibernate Search 9. Those are major dependency changes, so applications that use Vert.x directly, reactive SQL clients, custom Jackson modules, or Quarkus extensions should expect migration work.

The release also adds features that change what an application can do without extra infrastructure. Installing the `quarkus-http3` extension enables HTTP/3 beside the existing HTTPS listener. A new Quarkus Data layer combines Panache-style convenience with Jakarta Data repositories and type-safe queries. Setting `quarkus.rest.blocking.signatures.execution.mode=virtual-thread` moves blocking REST methods onto virtual threads without annotating every endpoint, and the new `quarkus-observation` extension can produce both metrics and traces from `@Observed`.

There are operational defaults to check before upgrading. OpenTelemetry now exports over `http/protobuf` on port `4318`, and trace sampling falls from 100% to 10% through `parentbased_traceidratio`. WebSockets Next limits pending messages to 256 per connection, which prevents unbounded buffering but may affect bursty workloads. Upgrade with `quarkus update --stream=4.0`, or use the Maven and Gradle migration commands in the release guide. Quarkus 3.40 LTS remains supported through September 2027 for teams that need more time.

### MariaDB 13.1 Reaches Stable and Changes What utf8 Means - [<i class="fas fa-external-link-alt"></i>](https://mariadb.org/mariadb-server-13-1-is-now-stable-and-13-2-reaches-release-candidate/){:target="_blank"}

MariaDB Server `13.1.2` binaries shipped on November 23, and the project [announced the Stable milestone](https://mariadb.org/mariadb-server-13-1-is-now-stable-and-13-2-reaches-release-candidate/){:target="_blank"} on November 24. The new `DENY` statement adds negative privileges, so an administrator can grant broad access to a role and carve out a sensitive table without rebuilding the role hierarchy. MySQL-compatible `->` and `->>` operators shorten JSON access, range partitions can be created as data arrives, and `INFORMATION_SCHEMA.VECTOR_INDEXES` exposes vector-index state.

The compatibility change worth testing first is the `utf8` alias. In MariaDB 13.1, `utf8` now means the full four-byte `utf8mb4` character set rather than three-byte `utf8mb3`. Applications with old schema assumptions, index-width calculations, or connector settings should audit them before upgrading. `OLD_MODE=UTF8_IS_UTF8MB3` offers temporary compatibility, but MariaDB has already deprecated that escape hatch.

MariaDB `13.2.1` reached Release Candidate at the same time. It adds the SQL-standard `FILTER` clause for aggregates, atomic `CREATE OR REPLACE TABLE`, pluggable aggregate functions, BLOB support in the MEMORY engine, and semi-synchronous replication for the InnoDB-based binary log. It is for testing rather than production; MariaDB 13.1 is the current rolling Stable release, while 12.3 remains the long-term support choice.

### AWS Finds and Protects Shadow APIs, MCP Servers, and Agent Endpoints - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-api-gateway-announces-api-portal/){:target="_blank"}

On November 23, AWS launched [API Gateway API Portal](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-api-gateway-announces-api-portal/){:target="_blank"}, an organization-wide inventory for APIs behind API Gateway, Application Load Balancers, and CloudFront. It builds the catalog from service configuration and traffic records without an agent or separate log pipeline, then flags undocumented shadow APIs, abandoned zombie APIs, and endpoints that have no WAF protection.

The matching [AWS WAF API Security managed rule group](https://aws.amazon.com/about-aws/whats-new/2026/11/api-security-with-waf/){:target="_blank"} targets broken object authorization, stolen credentials, route enumeration, and other common API attacks. A separate AI Security group recognizes LLM, MCP, and A2A traffic, rejects malformed protocol messages, and can call Amazon Bedrock Guardrails to inspect requests for prompt injection or harmful content and responses for sensitive data. Bedrock inspection is optional and billed separately, so teams should scope it to the routes that actually carry model traffic.

Both protections are generally available. Start `AWSManagedRulesAPISecurityRuleSet-V1-0` in count mode while it learns normal traffic, and use `AWSManagedRulesAISecurityRuleSet-V1-0` for AI endpoints. The AI group accepts `Disable`, `ProtectRequestOnly`, or `ProtectRequestAndResponse` for Bedrock Guardrails inspection. AWS also announced that WAF billing will move in February 2027 from per-rule charges to protected resources and inspected traffic, with 2,500 Web ACL capacity units included.

### AWS Makes Envoy a Managed Load Balancer - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/11/elastic-load-balancing-for-envoy-generally-available/){:target="_blank"}

On November 25, [Elastic Load Balancing for Envoy reached general availability](https://aws.amazon.com/about-aws/whats-new/2026/11/elastic-load-balancing-for-envoy-generally-available/){:target="_blank"} in 14 regions. Teams can keep Envoy configurations, extensions, control planes, WebAssembly filters, Lua scripts, and external processing while AWS takes over proxy capacity, operating-system updates, Envoy patches, and vulnerability response.

Each load balancer runs open-source Envoy on dedicated EC2 instances isolated by the Nitro System. It lives inside the customer's VPC, works with security groups, ACM certificates, and supported WAF rules, and can handle custom authentication, request transformation, and advanced routing that do not fit a conventional Application Load Balancer.

For Kubernetes, the ELB for Envoy remote infrastructure provider moves Envoy Gateway data-plane proxies into the managed service without rewriting Gateway API resources. Teams should still validate rule compatibility before migrating: the new WAF API Security and AI Security groups are not supported on ELB for Envoy at launch.

### Elastic 9.6 Queries S3 Data Without Ingesting It First - [<i class="fas fa-external-link-alt"></i>](https://www.elastic.co/blog/whats-new-elastic-9-6-0){:target="_blank"}

On November 23, Elastic made [Elastic 9.6 capabilities available in Elastic Cloud Serverless](https://www.elastic.co/blog/whats-new-elastic-9-6-0){:target="_blank"}. The headline feature is ES\|QL Data Federation, which can run queries against Parquet, NDJSON, CSV, and TSV files in Amazon S3 without copying them into an Elasticsearch index. Security teams can search archived logs, and observability teams can join current indexed signals with older object-store data while keeping their existing ES\|QL, dashboards, rules, and agent workflows.

Elastic 9.6 also introduces Universal Alerting and AlertZero, plus improvements to columnar execution for analytical queries. The release is not yet universal: Serverless users can try it now, while Elastic Cloud Hosted and self-managed packages are expected in early December. Teams running their own clusters should not treat the November 23 announcement as a self-managed upgrade.

### Claude Ship Lets Agents Review, Repair, and Approve Pull Requests - [<i class="fas fa-external-link-alt"></i>](https://claude.com/resources/articles/introducing-claude-ship){:target="_blank"}

On November 23, Anthropic launched [Claude Ship](https://claude.com/resources/articles/introducing-claude-ship){:target="_blank"} for GitHub repositories on Claude Team and Enterprise plans. It combines the generally available Code Review with two beta agents. PR Steward responds to failed CI, merge conflicts, and review feedback by pushing fixes and explaining each change. Claude Approvals reads a policy stored in the repository and decides whether a pull request still needs human review or can receive an automated approval.

The approval policy acts like a more expressive `CODEOWNERS` file. Rules can require extra people for sensitive paths, consider Code Review results or custom classifiers, and allow Claude to approve routine changes. That authority makes branch protection important: PR Steward should stay off bypass lists, new pushes should dismiss stale approvals, and a Claude Approvals check only blocks merging when the repository marks it as required.

Anthropic recommends starting with `mode: observe` in `.claude/approvals.yml`, where the check reports what it would decide without enforcing the result. Developers can also run `/ship` in Claude Code to push a change, open its pull request, review it, and work through failed checks. Usage is token-billed, and administrators can set repository review depth and spending limits.

---

{% include ads/in-article.html %}

## <i class="fas fa-code"></i> Developer Tools & Platforms

### Firefox 161 Adds CSS random(), Typed OM, and Compression Dictionaries - [<i class="fas fa-external-link-alt"></i>](https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Releases/161){:target="_blank"}

Firefox 161 shipped on November 24 with several web APIs that reduce custom JavaScript and repeated downloads. CSS `random()` can generate a value within a range, nested functions now work in the first argument of `var()`, `attr()`, and `env()`, and CSS Typed OM exposes styles as structured values through `computedStyleMap()` and `attributeStyleMap()` instead of forcing applications to parse strings.

Compression Dictionary Transport lets a site reuse previously downloaded content as a dictionary for later responses. Servers advertise a candidate with `Use-As-Dictionary`, clients identify it through `Available-Dictionary`, and responses use `Content-Encoding: dcb` or `dcz`. This is useful for bundles or documents where each deployment changes only a fraction of the bytes. Custom Clipboard formats are also available with the `web ` prefix, and WebTransport gains controls for incoming stream capacity.

The same day, the W3C published First Public Working Drafts for [Pointer-driven Animations Level 1](https://www.w3.org/TR/2026/WD-pointer-animations-1-20261124/){:target="_blank"} and Filter Effects Level 2. Pointer timelines propose `animation-timeline: pointer()` and a `PointerTimeline` Web Animations object, while Filter Effects Level 2 starts standardizing `backdrop-filter` behavior. Both are early drafts, not production portability promises.

### Vercel Workflow 5.8 Cuts Durable Step Transitions to 7 Milliseconds - [<i class="fas fa-external-link-alt"></i>](https://vercel.com/changelog/workflows-speculative-execution){:target="_blank"}

On November 25, Vercel released Workflow SDK `5.8.0` with a new speculative execution engine. Vercel says p75 transition overhead between durable steps fell from 85 milliseconds to 7 milliseconds, while a 256-step fan-out used 14 times less non-step function time. That matters for agent loops and parallel workflows where orchestration overhead can dominate the useful work.

Upgrade with `npm install workflow@latest`. Speculation means a retryable step may start before the engine knows whether a prior attempt finished, so side effects must be idempotent and keyed by `stepId`. A step that cannot safely repeat should set `maxRetries = 0`. `WORKFLOW_SPEC_VERSION=8` temporarily keeps the previous engine during migration.

### CloudFormation Adds 206 Resource Types, and OpenSearch Adds Distributed Joins - [<i class="fas fa-external-link-alt"></i>](https://aws.amazon.com/about-aws/whats-new/2026/11/cloudformation-coverage-expansion/){:target="_blank"}

On November 24, [AWS CloudFormation added 206 resource types](https://aws.amazon.com/about-aws/whats-new/2026/11/cloudformation-coverage-expansion/){:target="_blank"} across 88 services, including SageMaker Hub, Bedrock AgentCore PolicyEngine, and EC2 Snapshot. The Cloud Control API receives the same writable types plus 224 read-only types. Platform teams can revisit custom resources and CLI deployment steps that existed only because CloudFormation could not represent a service object.

Amazon OpenSearch Service also gave its optimized engine [distributed joins and high-cardinality aggregations](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-opensearch-service-distributed-joins/){:target="_blank"} on OpenSearch 3.9. PPL and SQL queries can now correlate logs, traces, deployments, and ownership data across nodes instead of denormalizing every relationship into one index. Routing keys such as `trace_id`, tenant, or service keep commonly joined documents together.

### Google Agent Gateway Governs LLM, MCP, and A2A Traffic - [<i class="fas fa-external-link-alt"></i>](https://cloud.google.com/blog/products/identity-security/deploying-agents-safely-in-your-enterprise/){:target="_blank"}

On November 24, Google Cloud introduced Agent Gateway as a control point for LLM, MCP, and Agent2Agent traffic. Each agent can receive its own identity in Agent Registry, while IAM policy, default-deny egress, Model Armor inspection, audit logs, and optional human approval govern what it may call. The design replaces a shared bearer token with a distinct machine identity and a policy boundary around agent actions.

Google also made Workspace MCP servers and its Workspace CLI generally available. Existing Workspace agents need to move from direct REST integrations to the MCP servers or CLI before enforcement begins on February 1, 2027. Teams should give each agent a dedicated OAuth client and the smallest useful set of scopes rather than copying a user's broad credentials.

On November 27, [Amazon Neptune Graph Sessions reached GA](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-neptune-graph-sessions-generally-available){:target="_blank"}. A task or agent can get a small graph that starts at 4 or 8 session NCUs, stops after 15 idle minutes, retains its data, and resumes in seconds. That makes temporary GraphRAG memory practical without keeping a full Neptune Analytics graph running.

---

## <i class="fas fa-robot"></i> AI & Models

### JetBrains Opens Mellum2.1 for Local Coding Agents - [<i class="fas fa-external-link-alt"></i>](https://blog.jetbrains.com/ai/2026/11/mellum2-1-instruct-is-out-bringing-faster-answers-for-coding-agents/){:target="_blank"}

On November 26, JetBrains released Mellum2.1 Instruct under Apache 2.0. The mixture-of-experts coding model has 12 billion total parameters, activates 2.5 billion per token, and supports a 131,072-token context. JetBrains tuned it for subagents, tool loops, and focused repository fixes rather than broad chat.

The model id is `JetBrains/Mellum2.1-12B-A2.5B-Instruct`. A quantized build can run through llama.cpp with `llama serve -hf JetBrains/Mellum2.1-12B-A2.5B-Instruct-GGUF:Q6_K`; vLLM users can enable tool calls with `--enable-auto-tool-choice --tool-call-parser hermes`.

### OpenAI Adds Healthcare Models, and Gemini Adds Server-Side File Slicing - [<i class="fas fa-external-link-alt"></i>](https://developers.openai.com/api/docs/changelog?mw_entry=2026-11-24-7f84a3e4449b141a){:target="_blank"}

On November 24, OpenAI added healthcare configurations for four Responses API models: `gpt-6.2-astra-healthcare`, `gpt-6.2-sol-healthcare`, `gpt-6-astra-healthcare`, and `gpt-6.1-sol-healthcare`. Their web-search tool uses a medical-source index. API organizations can access them, but applications that send protected health information need an eligible organization, an accepted business associate agreement, and HIPAA support enabled.

The 6.2 models keep their base short-context prices: Astra costs $8 per million input tokens and $40 per million output tokens, while Sol costs $2 and $10. These are specialized configurations, not a substitute for clinical validation or the application's own safety controls.

One day earlier, Google added [server-side file slicing](https://blog.google/innovation-and-ai/technology/developers-tools/file-slicing-controls/){:target="_blank"} across Gemini 4 models. Requests can select PDF or slide page ranges, spreadsheet tabs and visible cells, or audio and video offsets. Developers can reuse an uploaded file URI across turns and pay only for the selected content instead of running their own PDF, Office, or `ffmpeg` preprocessing pipeline.

### Claude Code Loads Skills From MCP Servers - [<i class="fas fa-external-link-alt"></i>](https://github.com/anthropics/claude-code/releases/tag/v2.1.332){:target="_blank"}

Claude Code `2.1.332` shipped on November 25 with MCP-hosted skills exposed as `server:skill` entries in the slash menu. Organizations can distribute reusable instructions through an existing MCP server instead of copying skill directories to every workstation. A new `PreSkillShellCommand` hook can reject inline shell commands while a skill loads, giving security policy a point to inspect generated setup actions.

---

## <i class="fas fa-shield-alt"></i> Security

### 1Password, Todoist, and Defang Trace Breaches Back to Source Control and CI - [<i class="fas fa-external-link-alt"></i>](https://1password.com/blog/update-on-nov-2026-security-incident){:target="_blank"}

Three companies disclosed separate breaches this week with the same dangerous pattern: access to a development identity or workflow became a path into production. On November 25, [1Password said](https://1password.com/blog/update-on-nov-2026-security-incident){:target="_blank"} an attacker had compromised an employee's corporate GitHub account on November 19, copied private source code, and pushed malicious code to backend services. The code extracted names, email addresses, account identifiers, timestamps, public keys, and some invitation, provisioning, and recovery tokens from a subset of customers. The attacker also reached CI/CD systems containing infrastructure credentials.

1Password says vault contents, account passwords, secret keys, recovery keys, applications, and browser extensions were not affected. It revoked the stolen GitHub token, restored clean services, and rotated potentially exposed internal credentials. Customers do not need to rotate secrets stored inside their vaults based on the current disclosure, but the exposed sign-in addresses raise the risk of convincing phishing, recovery, and invitation emails.

[Todoist disclosed on November 26](https://www.todoist.com/help/todoist/get-started/security-incident-in-november-2026-cG0EIACNU){:target="_blank"} that an attacker used a stolen version-control credential between November 22 and 23 to change automated workflows in three repositories, obtain more credentials, take over an employee account, and reach cloud infrastructure. About 6% of users had email addresses, account creation dates, and old salted SHA-1 password hashes copied. Much smaller groups had Todoist API or Slack integration tokens exposed, customer content searched for credentials, or data accessed through connected Outlook accounts. Todoist reset affected passwords and tokens and directly notified affected users. Anyone who reused an old Todoist password elsewhere should change it there too.

Defang's incident began earlier, on November 12, but the company confirmed it on November 23 and [published its disclosure on November 24](https://defang.io/blog/post/security-incident-november-2026/){:target="_blank"}. An over-permissioned development GitHub App could change deployment environments. The attacker used it to push a commit and trusted release tag, causing CI to run attacker code with production credentials. They copied Defang's main database, GitHub App key, encrypted GitHub sign-in tokens and their encryption key, and deployment state that could contain database passwords or environment variables.

Defang replaced the credentials on November 23. Customers should audit repositories for unexpected commits, workflow files, secrets, branch rules, deploy keys, and collaborators; review cloud deploy-role activity; and rotate credentials present in Compose files, `defang config`, or deployment state. Of the three incidents, Defang carries the broadest downstream risk because the stolen app and deployment credentials could reach customer repositories and cloud accounts.

### Hex.pm Confirms Command Execution on Six Production Servers - [<i class="fas fa-external-link-alt"></i>](https://hex.pm/blog/security-incident-on-hexpm){:target="_blank"}

On November 23, an attacker exploited `CVE-2026-129514` against Hex.pm, the package registry for Elixir and Erlang. A crafted Erlang-term request reached a body parser before routing and authentication, abused Elixir protocol dispatch through a fake `__struct__`, and ultimately executed operating-system commands. The CVSS 4.0 score is 10.0.

Hex recorded 69 malicious requests against six web servers over 13 minutes. It blocked the traffic and replaced the servers with a patched build within roughly 20 minutes, then rotated storage, CDN, email, database, session, and access-token credentials. The investigation found no package modifications, database writes, or persistence, but database reads were not logged, so access to email addresses, password and API-key hashes, two-factor secrets, sessions, or private package data cannot be ruled out.

Hex users should change their password, reset two-factor authentication to receive a new secret and recovery codes, fetch packages only from `repo.hex.pm`, and run `mix local.hex --force` when the signing-system client update is available. The project is replacing its registry signing design so keys can rotate after an incident.

### Two Exploited Drupal Fixes Patch the Same Site-Takeover Path - [<i class="fas fa-external-link-alt"></i>](https://www.drupal.org/sa-core-2026-019){:target="_blank"}

CISA added `CVE-2026-132165` to its Known Exploited Vulnerabilities catalog on November 24 after attackers used Drupal's installer to take over existing sites. Drupal then published a follow-up, `CVE-2026-136716`, for unusual or incomplete installation states that remained exposed, and CISA added that flaw on November 27.

Update Drupal 10 to `10.6.23`, Drupal 11.3 to `11.3.23`, or Drupal 11.4 to `11.4.14`, then run `update.php`. Restrict or remove remote installer access and inspect user 1 changes, account email and password changes, and requests to the installer. Both flaws are highly critical and actively exploited.

### GeoServer Patches an Actively Exploited RCE Chain - [<i class="fas fa-external-link-alt"></i>](https://geoserver.org/vulnerability/2026/11/23/cve-update.html){:target="_blank"}

On November 27, CISA added two GeoServer flaws to its exploited catalog. `CVE-2026-120705` lets an unauthenticated WFS request read local files or make server-side requests through XML injection. `CVE-2026-129243` bypasses service-level authorization through inconsistent parsing of the service name. CISA says attackers can chain them with related bugs into unauthenticated remote code execution.

Upgrade GeoServer to `2.27.7`, `2.28.6`, or `3.0.2`. GeoTools users need `33.7`, `34.6`, or `35.2` for the XML issue. Until upgrading, restrict anonymous WFS, block service parameters containing `/`, and inspect stored-query directories for files an attacker may have written.

### MONAI Label, Xen Orchestra, Juniper, and MiCollab Join CISA's Exploited List - [<i class="fas fa-external-link-alt"></i>](https://www.cisa.gov/news-events/alerts/2026/11/25/cisa-adds-10-known-exploited-vulnerabilities-catalog){:target="_blank"}

Four critical products rounded out the week's exploited list. MONAI Label `0.8.5` and earlier has an unauthenticated path traversal that can write files and reach code execution; update to `0.8.6` and enable authentication. Xen Orchestra's empty-object authentication cookie can return another user's token and lead to host takeover; update to Xen Orchestra `6.9.2` or `6.10.1` and the matching `xo-server` build.

Juniper Session Smart Conductor has a root command-injection flaw in automated provisioning with no workaround, so operators need the fixed `7.0.5-14-lts`, `7.1.7-15-sts`, or `7.2.3-8r2` build. Mitel also published patches for five chained MiCollab flaws affecting `10.3.0.18` and earlier, including command injection, authentication bypass, and arbitrary upload in the audio, web, and video conferencing component.

---

## <i class="fas fa-coins"></i> Funding & Industry Deals

### CrowdStrike Agrees to Buy Zscaler for $43.9 Billion - [<i class="fas fa-external-link-alt"></i>](https://www.sec.gov/Archives/edgar/data/1535527/000110465926130785/tm2630454d1_ex99-1.htm){:target="_blank"}

On November 23, CrowdStrike agreed to acquire Zscaler in an all-stock deal valued at about $43.9 billion. Each Zscaler share receives 1.135 CrowdStrike shares, an implied $260.41 per share and a 34% premium before the announcement. The combination would put endpoint security, network access, SASE, zero trust, and controls for AI-agent connections under one vendor. Closing is expected in the second half of CrowdStrike's 2028 fiscal year, subject to shareholder and regulatory approval.

### Amazon Buys Decart Technology, and Expedia Agrees to Acquire Kiwi.com - [<i class="fas fa-external-link-alt"></i>](https://www.aboutamazon.com/news/company-news/amazon-decart-ai-optimization){:target="_blank"}

On November 23, Amazon agreed to buy the technology behind the Decart Optimization Stack and hire the startup's three founders and engineering team. Decart tunes models across chips and has worked with Amazon on Trainium since 2025. Amazon did not disclose the price, though news reports put it at $7.5 billion, so that figure remains unconfirmed.

On November 25, Expedia Group [agreed to acquire Kiwi.com](https://ir.expediagroup.com/news-and-events/news/news-details/2026/Expedia-Group-Announces-Agreement-to-Acquire-Kiwi-com-to-Augment-Flights-Capabilities/default.aspx){:target="_blank"} for an undisclosed amount. Kiwi.com's European flight inventory and virtual-interlining software will join Expedia's consumer and business platforms after an expected first-half 2027 close.

### Marlowe Raises $277 Million for Multi-Silicon AI Inference - [<i class="fas fa-external-link-alt"></i>](https://www.marlowe.ai/introducing-marlowe.html){:target="_blank"}

Marlowe announced a $277 million seed round led by Accel on November 23. The company is building an inference platform that coordinates chips, kernels, routing, and data-center design instead of tying a workload to one accelerator family. It claims workload-specific co-design can produce two to three times more tokens for the same power and cost, with its first site scheduled to open in December.

In the public markets, Malaysian cloud tax and AI-agent software company Algobizz [filed for a Nasdaq IPO](https://www.sec.gov/Archives/edgar/data/2136084/000121390026124049/ea0311447-f1_algobizz.htm){:target="_blank"} on November 25. The proposed offering covers four million Class A shares at $4 to $6 under the ticker `ALZZ`; it is a filing, not a completed listing.

### Layoffs: Skyscanner and SAP Consider Cuts to Software Teams

*   **Skyscanner:** On November 23, [Skyscanner proposed cutting up to 150 roles](https://news.stv.tv/east-central/skyscanner-to-cut-around-150-jobs-as-more-holidaymakers-turn-to-ai-for-inspiration){:target="_blank"}, about 10% of staff, with the largest change in its software organization. The consultation was still open, and the company did not explicitly attribute the proposal to AI.
*   **SAP:** On November 26, [Reuters reported](https://www.reuters.com/5f374b32b07b/technology/sap-considers-least-10000-job-cuts-ai-restructuring-bloomberg-reports-2026-11-26/){:target="_blank"} that SAP was considering at least 10,000 cuts, roughly 9% of staff, with product and engineering among the likely targets. SAP had not confirmed or finalized the figure.

---

{% include ads/in-article.html %}

## <i class="fas fa-chart-bar"></i> The Numbers That Matter

- **$43.9 billion** all-stock value of CrowdStrike's proposed Zscaler acquisition, at an implied **$260.41** per share
- **7 milliseconds** p75 transition overhead in Vercel Workflow 5.8, down from **85 milliseconds**
- **206** new writable CloudFormation resource types across **88** AWS services, plus **224** read-only Cloud Control API types
- **69** malicious requests that reached **six** Hex.pm production servers during a **13-minute** exploit window
- **6% of Todoist users** had email addresses, account creation dates, and legacy salted SHA-1 password hashes copied
- **12 billion** total parameters and **2.5 billion** active parameters in JetBrains Mellum2.1 Instruct
- **$277 million** in seed funding for Marlowe's multi-silicon inference platform
- **4 session NCUs** as the smallest Neptune Graph Session, with scale-to-zero after **15 idle minutes**

---

## <i class="fas fa-calendar-alt"></i> Quick Hits

*   **MariaDB 13.1** - November 23. `13.1.2` became the stable rolling release with `DENY`, JSON arrow operators, automatic range partitions, and `utf8` mapped to `utf8mb4`.
*   **Elastic 9.6** - November 23. Serverless users gained ES\|QL federation over S3 data, Universal Alerting, and AlertZero; hosted and self-managed packages follow in December.
*   **AWS API Portal and WAF** - November 23. Organization-wide API, LLM, MCP, and A2A discovery paired with managed rules for API attacks and prompt injection.
*   **Gemini file slicing** - November 23. Gemini 4 requests can select document pages, spreadsheet tabs and cells, and media time ranges on the server.
*   **Hex.pm** - November 23. `CVE-2026-129514` executed commands on six registry servers; rotate credentials and use only `repo.hex.pm`.
*   **Marlowe and CrowdStrike** - November 23. Marlowe raised $277M, while CrowdStrike agreed to buy Zscaler for $43.9B in stock.
*   **Defang breach** - November 24. Defang disclosed that a development GitHub App and trusted release tag exposed production credentials, its main database, and deployment state that could contain customer secrets.
*   **Firefox 161** - November 24. CSS `random()`, Typed OM, Compression Dictionary Transport, custom Clipboard formats, and new WebTransport controls.
*   **W3C CSS drafts** - November 24. First drafts for pointer-driven animations and Filter Effects Level 2 put `PointerTimeline` and `backdrop-filter` behavior on the standards track.
*   **OpenAI healthcare models** - November 24. Four healthcare API configurations paired GPT-6 and 6.2 models with a medical web-search index.
*   **CloudFormation and OpenSearch** - November 24. CloudFormation added 206 types, and OpenSearch 3.9 gained distributed joins and high-cardinality analytics.
*   **Google Agent Gateway** - November 24. Agent identities, IAM, Model Armor, audit logs, and approval gates for LLM, MCP, and A2A traffic.
*   **Drupal** - November 24 and 27. CISA added two related, actively exploited installer flaws; update to Drupal `10.6.23`, `11.3.23`, or `11.4.14`.
*   **Quarkus 4** - November 25. Java 21 minimum, Vert.x 5, Jackson 3, Hibernate 8, Quarkus Data, HTTP/3, and 10% default trace sampling.
*   **ELB for Envoy** - November 25. AWS-managed Envoy proxies reached GA with dedicated Nitro-isolated instances and automatic patching.
*   **Vercel Workflow 5.8** - November 25. Speculative execution cut p75 durable step transitions to 7 milliseconds.
*   **1Password breach** - November 25. An attacker copied private source code and customer account metadata through a compromised GitHub account and malicious backend deployment; vault data stayed protected.
*   **Claude Code skills** - November 25. MCP servers can expose reusable skills as `server:skill`, with a hook to inspect inline shell commands.
*   **AWS Device Farm** - November 25. Android emulators and iOS simulators joined physical devices behind the same testing APIs.
*   **JetBrains Mellum2.1** - November 26. Apache-2.0 coding model with 12B total and 2.5B active parameters across a 131K context.
*   **Todoist breach** - November 26. Stolen version-control credentials led to cloud access; about 6% of users had legacy salted SHA-1 password hashes and email addresses exposed.
*   **Neptune Graph Sessions** - November 27. Per-agent graphs start at 4 session NCUs, scale to zero, retain data, and resume in seconds.
*   **GeoServer** - November 27. CISA added an XML injection and authorization bypass used in an unauthenticated RCE chain.

Quarkus 4, managed Envoy, API discovery, and agent gateways all move complexity to a better boundary rather than making it disappear. The hard part is still deciding where state, trust, and failure belong. If that is the part of this week's news you want to study further, the [ExpertEdge Solutions Architect track](https://www.expertedge.org/roles/solutions-architect?utm_source=singhajit&utm_medium=blog&utm_campaign=dev_weekly&utm_content=nov-23-29-2026){:target="_blank" rel="sponsored noopener"} connects those production tradeoffs with system design and distributed systems, with 50% off using code `AJIT50`.
