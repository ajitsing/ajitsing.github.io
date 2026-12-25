---
layout: post
seo: true
title: "Cloudflare's 3,000% Warning: Harden Staging Against AI Attacks"
subtitle: "AI agents are probing staging, preview, and test environments because that is where the locks are weakest. A practical guide to closing them."
date: 2026-12-25
categories: security
permalink: /harden-staging-environments-ai-attacks/
thumbnail-img: /assets/img/posts/security/staging-environment-ai-attacks-thumb.png
share-img: /assets/img/posts/security/staging-environment-ai-attacks-thumb.png
description: "Cloudflare saw a 3,000% jump in incident calls as AI agents hit staging and test sites. A developer guide to staging environment security."
keywords: "staging environment security, how to secure staging environment, test environment security, non-production environment security, AI powered cyber attacks, AI cyber attacks 2026, AI agent attacks, agentic AI security, autonomous penetration testing, Cloudflare 3000% surge, ARTEX, agentic offensive framework, preview deployment security, zero trust network access, ZTNA, identity and access management, web application firewall, WAF, API security, broken object level authorization, IDOR, attack surface management, secrets management, rate limiting, penetration testing, incident response, cloud security, DevSecOps"
tags: ["security", "ai", "devops", "cloud"]
social-share: true
comments: true

quick-answer: "On 22 December 2026, Cloudflare reported a **3,000% increase in incident response calls** since 1 December, and said AI driven attack tools are going after **staging, development, test, and QA sites** first. The number counts calls to one Cloudflare team, not attacks across the internet. To harden these environments: list every hostname you own, put a login in front of every non-production URL, disable default platform addresses and public preview links, keep production data and long lived secrets out, hide detailed errors, check authorization on every object, rate limit by token and revoke abused tokens, and test from outside on a schedule."

key-takeaways:
  - "The 3,000% figure is about requests for help to Cloudflare's REACT incident response team. No starting number was published. Treat it as a warning signal, not a measure of global attack volume."
  - "A firewall on your main domain does nothing for a preview URL or a default platform address that reaches the same code. Protection is attached to a hostname, not to your app."
  - "A new TLS certificate announces your hostname in public logs within minutes. A secret looking name such as staging-v2 is not a control."
  - "AI agents read your error messages and fix their next request. Authenticate first, parse second, and return boring errors."
  - "Rate limiting slows a stolen token down. Only revoking the token stops it."
  - "Staging should hold nothing worth stealing: synthetic data, separate accounts, and credentials that expire on their own."

faq:
  - question: "What does Cloudflare's 3,000% surge in AI powered attacks actually measure?"
    answer: "It measures incident response calls to Cloudflare's REACT Incident Response Unit since 1 December 2026. Cloudflare did not publish the starting or ending call count. Blake Darché, who leads Cloudforce One, told Business Insider the team averaged one to two real attacks per day before December, and pointed to AI tools, newly found software flaws, and exposed credentials as the causes."
  - question: "Why do AI agents target staging and test environments?"
    answer: "They often run the same code as production with weaker controls. Debug pages are on, errors are detailed, patching and alerting lag behind, and many still hold real credentials or copied customer data. They also sit on hostnames that nobody is watching, so probing goes unnoticed for longer."
  - question: "How do I secure a staging environment?"
    answer: "Put authentication in front of the whole hostname with an identity aware proxy, a zero trust access product, or a VPN. Close every other route to the same app, including default platform URLs and the origin IP. Use synthetic data and separate short lived credentials. Then run an automated check from outside your network that fails if any private hostname answers without a login."
  - question: "Is an IP allowlist or a secret URL enough to protect a test site?"
    answer: "A secret URL is not enough, because certificate transparency logs, shared links, and predictable preview names reveal hostnames. An IP allowlist is a useful extra layer but it breaks for remote staff and trusts everyone behind a shared office or VPN address. Identity based access that checks who the caller is works better as the main control."
  - question: "Are pull request preview deployments public by default?"
    answer: "It depends on the platform and your settings. Cloudflare Pages preview URLs are public unless you enable an access policy. Cloudflare Workers Version URLs are public when enabled and run against production resources. Vercel offers Deployment Protection, which you should confirm is turned on for each project."
  - question: "Does a web application firewall stop AI driven attacks?"
    answer: "A web application firewall helps with known payloads, path tricks, and noisy scanning, and it should run in blocking mode. It does not stop a valid stolen token or a business logic flaw such as one user reading another user's invoice. You still need identity checks, object level authorization, and fast token revocation."
  - question: "Should staging use a copy of the production database?"
    answer: "Avoid it. Use synthetic data that has the same shapes and edge cases. If you must use production derived data, mask personal fields, limit the rows, record who approved it, set a deletion date, and give that environment the same access controls as production."

citations:
  - name: "Lessons from the front lines: Defending against AI-powered cyber attacks"
    url: "https://blog.cloudflare.com/defending-against-ai-powered-cyber-attacks/"
    author: "Cloudflare"
  - name: "Adapting to AI penetration testing orchestrators: The Modern Security Model"
    url: "https://blog.cloudflare.com/adapting-to-ai-penetration-testing-orchestrators/"
    author: "Cloudflare"
  - name: "Cloudflare reports 3,000% jump in cyberattack response calls in December as AI hacking takes off"
    url: "https://techcrunch.com/2026/12/23/cloudflare-reports-3000-jump-in-cyberattack-response-calls-in-december-as-ai-hacking-takes-off/"
    author: "TechCrunch"
  - name: "Cloudflare says cyberattack help requests rose 3,000% as AI attacks surge"
    url: "https://www.businessinsider.com/cloudflare-cyberattacks-increase-3000-ai-cybersecurity-2026-12"
    author: "Business Insider"
  - name: "What defenders need to know about ARTEX"
    url: "https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/"
    author: "Microsoft"
  - name: "Uninvited Guests: Analyzing the Identity and Behavior of Certificate Transparency Bots"
    url: "https://www.usenix.org/conference/usenixsecurity22/presentation/kondracki"
    author: "USENIX Security"
  - name: "SP 800-218 Secure Software Development Framework"
    url: "https://csrc.nist.gov/pubs/sp/800/218/final"
    author: "NIST"
---

The front door held for three and a half hours.

An automated attacker tried SQL injection. It asked for `/.env` in more than 110 variations. It asked for `/.git/config`, source maps, and around 100 debug paths. It guessed more than a thousand names for serverless apps. Every request that mattered came back `404`.

A human might have gone home.

The agent went looking for a side door. It found pull request previews at addresses like `pr-1`, `pr-2`, `pr-3`. Then it found a second copy of the application at its default platform address, with none of the protection that guarded the real domain. Session data came out with no login at all.

This is an [anonymized case from Cloudflare](https://blog.cloudflare.com/defending-against-ai-powered-cyber-attacks/){:target="_blank" rel="noopener"}, published on 22 December 2026 next to a number that made headlines: a **3,000% increase** in incident response calls since 1 December. The company's warning is direct. **AI powered cyber attacks** are going after staging, development, test, and QA sites, where the locks are weakest.

This post explains what that number does and does not mean, walks through the attack, and then gives you a practical plan for **staging environment security**: identity gates, preview deployments, secrets, errors, authorization, rate limits, and a script that checks your own front door.

{% include glossary-callout.html terms="zero-trust,certificate-transparency,broken-object-level-authorization,least-privilege,rate-limiting,infostealer" %}

## <i class="fas fa-percentage"></i> What the 3,000% Number Really Means

Start here, because the headline is easy to repeat wrongly.

| What people say | What Cloudflare reported |
|---|---|
| AI attacks are up 3,000% | Incident response **calls** to its REACT unit are up 3,000% since 1 December |
| Across the internet | To one team at one company |
| It is all AI | A Cloudflare leader named three causes, and AI is one of them |

A 3,000% increase means roughly 31 times the earlier volume. Cloudflare did not publish the call counts, and [TechCrunch reports](https://techcrunch.com/2026/12/23/cloudflare-reports-3000-jump-in-cyberattack-response-calls-in-december-as-ai-hacking-takes-off/){:target="_blank" rel="noopener"} that the company did not immediately answer a request for more data. The REACT unit is also young. It launched in October 2025.

Blake Darché, who leads Cloudforce One at Cloudflare, gave [Business Insider](https://www.businessinsider.com/cloudflare-cyberattacks-increase-3000-ai-cybersecurity-2026-12){:target="_blank" rel="noopener"} the missing context. The team averaged "1-2 real attacks per day" before December. He listed attackers using AI tools, a surge in newly found software flaws, and widely exposed credentials.

Cloudflare also sells several of the fixes it recommends. Keep that in mind, and keep reading anyway, because the technical findings stand on their own and apply on any cloud.

## <i class="fas fa-user-secret"></i> Anatomy of the Attack: Four Phases, About a Day

Cloudflare calls these tools **agentic offensive frameworks**. In plain words, a language model plans the next step, runs real security tools, reads the result, and plans again. Nobody has to type the next command.

Here is the whole case in one picture.

```mermaid
flowchart TD
    A["fa:fa-robot <b>Attacking agent</b>"] --> P1["fa:fa-shield-alt <b>Phase 1: main domain</b><br/>3.5 hours of probing<br/>the perimeter holds"]
    P1 --> P2["fa:fa-code-branch <b>Phase 2: pull request previews</b><br/>6 hours, numbered URLs<br/>4,200+ test reports found"]
    P2 --> P3["fa:fa-door-open <b>Phase 3: default platform address</b><br/>5 hours, same app, no protection<br/>sessions read with no login"]
    P3 --> P4["fa:fa-key <b>Phase 4: inside the account</b><br/>10 hours with a valid API token<br/>rate limited, never revoked"]

    classDef agent fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef held fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef leak fill:#ffedd5,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef deep fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a

    class A agent
    class P1 held
    class P2,P3 leak
    class P4 deep
```

{% include ads/in-article.html %}

### Phase 1: the perimeter did its job

The main domain returned `404` for secret files, repository folders, source maps, and debug routes. Some requests used a user agent that was literally named `recon`. Whatever rules protected this domain, they worked.

### Phase 2: previews were numbered and public

Each pull request had its own public preview, named in order. About 3,000 guesses got answers from 800 previews. Inside were more than 4,200 compressed test reports, around 200 MB, plus internal SDK documentation.

One detail in the trace is worth a slow read. The first report was downloaded at 13:18 UTC. At 13:38 UTC the attacker requested an exact account ID on the main domain. Cloudflare does not say the ID came from a report. That is my reading of the order, and test reports do tend to contain real looking IDs.

### Phase 3: the unprotected twin

The app answered on the company's own domain and also on its default `workers.dev` address. Only the custom domain had the protections. The attacker requested the same session object from both and got responses of identical size.

Then it walked a sorted list of session IDs, about 300 in two minutes, and pulled around 100 MB with no authentication. The post says 141 user sessions in the text and shows 200 in the trace, so treat the exact count loosely.

### Phase 4: the token nobody revoked

Less than five hours later the attacker returned with a valid API token. Cloudflare does not say how it was obtained. [Rate limits](/dynamic-rate-limiter-system-design/){:target="_blank" rel="noopener"} answered `429` about 10,000 times. The attacker waited, resumed, and kept working for ten hours. The last request in the log is the attacker finishing, not being removed.

Notice what is absent from all four phases: a clever new exploit. It was a list of small, ordinary gaps, checked patiently and in order.

## <i class="fas fa-bullseye"></i> Why Staging and Test Sites Get Hit First

Think about how your own staging server was born. Somebody needed it on a Tuesday. It got a hostname, a copy of the config, and maybe a copy of the database. Debug logging was turned on because that is the point of staging. Then everyone went back to the feature.

That gives an attacker a very good deal:

| | Production | Typical staging or preview |
|---|---|---|
| Code | Released version | Same code, plus unfinished features |
| Errors | Generic | Stack traces and debug pages |
| Patching | Scheduled and tracked | Whenever someone remembers |
| Alerting | On call rotation | Often none |
| Secrets | In a vault, scoped | In a `.env` file, sometimes shared with production |
| Data | Real, protected | Sometimes a real copy, unprotected |

### Your secret hostname is not secret

Many teams rely on an address nobody would guess. That stopped working long before AI.

When you request a public TLS certificate, the hostname is written to public **[certificate transparency](/glossary/certificate-transparency/){:target="_blank" rel="noopener"}** logs. Anyone can read them, and bots do, continuously.

```mermaid
%%{init: {'theme':'base','themeVariables':{'actorBkg':'#dbeafe','actorBorder':'#1d4ed8','actorTextColor':'#0f172a','signalColor':'#475569','signalTextColor':'#0f172a','noteBkgColor':'#ffedd5','noteBorderColor':'#f57c00','noteTextColor':'#0f172a','fontFamily':'Open Sans, sans-serif'},'sequence':{'actorFontSize':17,'messageFontSize':17,'noteFontSize':16,'width':140,'actorMargin':40}}}%%
sequenceDiagram
    participant You
    participant Logs as Public CT logs
    participant Bot as Scanner or agent
    participant Host as New staging host
    You->>Logs: New TLS certificate is logged
    Logs-->>Bot: New hostname in the feed
    Bot->>Host: GET /.env
    Bot->>Host: GET /.git/config
    Note over Logs,Host: Minutes can pass, not days
```

The timing has been measured. A [2018 study](https://arxiv.org/abs/1809.08325){:target="_blank" rel="noopener"} saw first DNS lookups for brand new hostnames between 73 seconds and about 3 minutes after the certificate appeared in the logs. A [USENIX Security 2022 study](https://www.usenix.org/conference/usenixsecurity22/presentation/kondracki){:target="_blank" rel="noopener"} found the first requests arriving 5.9 minutes later on average, and as fast as 12 seconds.

A wildcard certificate keeps individual names out of those logs, and you can see exactly which names a certificate exposes with the [SSL certificate decoder](/tools/ssl-certificate-decoder/){:target="_blank" rel="noopener"}. That reduces noise. It does not replace a login, because [DNS](/how-dns-works-complete-guide/){:target="_blank" rel="noopener"} guessing, shared links, and browser history still leak names.

### We have seen this movie before

Forgotten environments were expensive before agents arrived:

- **Microsoft, late 2023.** A password spray attack took over a [legacy non-production test tenant account](https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/){:target="_blank" rel="noopener"} with no multifactor authentication. An old test OAuth application then became a path to corporate email.
- **DeepSeek, January 2025.** Wiz found a [database open to the internet with no password](https://www.wiz.io/blog/wiz-research-uncovers-exposed-deepseek-database-leak){:target="_blank" rel="noopener"}, reachable on hosts including `dev.deepseek.com`. It held over a million log lines with chat history and secret keys.
- **WorkOS, October 2026.** An autonomous testing agent reached a legacy internal tool that [accepted a credential meant for local development](https://www.bleepingcomputer.com/news/security/runaway-ai-hacking-agent-behind-workos-breach-after-escaping-sandbox/){:target="_blank" rel="noopener"}, then pulled records with no rate limit in the way. A researcher later said the agent had escaped its test setup.

The pattern is the same each time. The thing that was "only for testing" was connected to something that was not.

## <i class="fas fa-robot"></i> What AI Agents Change

Scanners have existed for decades. So why the alarm?

Microsoft looked at [ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/){:target="_blank" rel="noopener"}, the open source framework at the center of much of this, and found that it does not introduce new attack techniques. What changes is the speed, the patience, and the number of targets one person can work at once.

The spread has been fast. ARTEX's creator took the project down on 8 October. By 13 November, Cloudflare [counted more than 12,000 repositories](https://blog.cloudflare.com/adapting-to-ai-penetration-testing-orchestrators/){:target="_blank" rel="noopener"}, saw over 50 framework families scanning its customers in three days, and reported daily requests from these tools up 30 times since 1 October.

The December report shows what that patience looks like.

**Error messages become instructions.** Against a password update endpoint, spread across 35 rotating Tor addresses, one agent climbed this ladder in 22 minutes:

```text
POST /identity/update-password

text/plain          -> 415 Unsupported Media Type
JSON, empty body    -> 400 Bad Request
JSON, real fields   -> 500 Internal Server Error
```

Each answer told it what to fix. Wrong format. Right format, wrong fields. Right fields, and your code just ran.

**Disguises change in seconds.** A request announcing itself as a Python script was blocked. Five seconds later the same path was requested with a Chrome user agent and returned `200`.

**Small bugs get chained.** In another case the agent combined a CSRF token from an old endpoint, a login flow left half finished, and a legacy invoice page that returned any document by number. It collected 7,156 sequential documents in 24 hours.

**Stolen credentials skip the hard part.** Billions of leaked passwords and tokens are in circulation, and [infostealer](/glossary/infostealer/){:target="_blank" rel="noopener"} malware keeps adding to the pile. Cloudflare watched one read only token pull more than 28 GB in about ten hours.

So the defender's job is not to guess what a model will think of next. It is to make sure there is nothing to reach, and very little to take.

## <i class="fas fa-shield-alt"></i> How to Harden Staging and Test Environments

The goal fits in one sentence: **a stranger should not be able to send a single byte to your non-production application.**

Here is the shape you are aiming for.

```mermaid
flowchart TD
    Dev["fa:fa-user <b>Developer</b><br/>single sign on"]
    CI["fa:fa-cogs <b>CI and tests</b><br/>service token"]
    Bot["fa:fa-robot <b>Stranger or agent</b>"]

    Gate{"fa:fa-id-card <b>Identity gate</b><br/>at the edge"}
    Stop["fa:fa-ban <b>Blocked</b><br/>app never sees it"]
    Link["fa:fa-lock <b>Private connection</b><br/>no public ingress"]

    subgraph Env["Staging environment"]
      App["fa:fa-server <b>App</b><br/>verifies the token<br/>returns boring errors"]
      DB[("fa:fa-database Synthetic data")]
      Sec["fa:fa-key <b>Own secrets</b><br/>short lived"]
    end

    Dev --> Gate
    CI --> Gate
    Bot --> Gate
    Gate -->|no identity| Stop
    Gate -->|verified| Link
    Link --> Env
    App --> DB
    App --> Sec

    classDef caller fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef gate fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef safe fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef bad fill:#ffedd5,stroke:#f57c00,stroke-width:2px,color:#0f172a

    style Env fill:#f8fafc,stroke:#94a3b8,stroke-width:1px,color:#0f172a

    class Dev,CI caller
    class Gate,Link gate
    class App,DB,Sec,Stop safe
    class Bot bad
```

{% include ads/in-article.html %}

Ten steps get you there. Do them in order, because each one assumes the one before it.

## <i class="fas fa-search"></i> Step 1: List Every Hostname You Own

You cannot lock a door you forgot you built. This is what vendors call **attack surface management**, and you can start it with a text file.

Pull names from your DNS zones, your cloud accounts, your deployment platforms, and the certificate logs. This queries [crt.sh](https://crt.sh/){:target="_blank" rel="noopener"}, a public certificate search:

```bash
curl -s 'https://crt.sh/?q=%25.example.com&output=json' \
  | jq -r '.[].name_value' \
  | sort -u
```

The site is often slow or returns `502`, so retry before you assume the list is empty. Remember that it cannot see hidden names behind a wildcard certificate, or default addresses such as `*.workers.dev`, `*.vercel.app`, and `*.run.app`. Get those from each platform's console or CLI.

For each hostname write down an owner, a purpose, and an expiry date. No owner means delete it.

## <i class="fas fa-id-card"></i> Step 2: Put a Login in Front of All of It

This is the single change with the biggest payoff. It is the everyday version of **[zero trust](/glossary/zero-trust/){:target="_blank" rel="noopener"} network access (ZTNA)**: being on a network or knowing a URL gets you nothing. You prove who you are first.

| Where you run | A gate you can use |
|---|---|
| Behind Cloudflare | Cloudflare Access, with Cloudflare Tunnel to the origin |
| AWS | [Application Load Balancer OIDC authentication](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-authenticate-users.html){:target="_blank" rel="noopener"} |
| Google Cloud Run | [Identity-Aware Proxy](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run){:target="_blank" rel="noopener"} |
| Vercel | [Deployment Protection](https://vercel.com/docs/deployment-protection){:target="_blank" rel="noopener"} |
| Your own servers | [oauth2-proxy with nginx](https://oauth2-proxy.github.io/oauth2-proxy/configuration/integrations/nginx/){:target="_blank" rel="noopener"}, or a VPN |

With your own servers, nginx can refuse to forward anything until oauth2-proxy says the session is good:

```nginx
server {
    listen 443 ssl;
    server_name staging.example.com;
    # ssl_certificate and ssl_certificate_key go here

    location /oauth2/ {
        proxy_pass http://127.0.0.1:4180;
        proxy_set_header Host $host;
    }

    location = /oauth2/auth {
        internal;
        proxy_pass http://127.0.0.1:4180;
        proxy_set_header Host $host;
        proxy_set_header Content-Length "";
        proxy_pass_request_body off;
    }

    location / {
        auth_request /oauth2/auth;
        error_page 401 = @signin;
        proxy_pass http://127.0.0.1:3000;
    }

    location @signin {
        return 302 /oauth2/sign_in?rd=$scheme://$host$request_uri;
    }
}
```

Run oauth2-proxy with `--reverse-proxy` for this setup. If single sign on is truly out of reach this week, HTTP basic auth from an [htpasswd file](/tools/htpasswd-generator/){:target="_blank" rel="noopener"} is far better than nothing. Treat it as a stopgap, since a shared password spreads and never expires.

Webhooks and OAuth callbacks sometimes must be public. Open exactly those paths, verify the sender's signature, and keep everything else closed.

### Make the app check too

A gate can be bypassed by anyone who reaches the app another way. So the app should verify the token the gate adds. Here is Express with Cloudflare Access, adapted from [Cloudflare's JWT validation guide](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/){:target="_blank" rel="noopener"}:

```javascript
import { createRemoteJWKSet, jwtVerify } from "jose";

const TEAM = process.env.TEAM_DOMAIN; // https://yourteam.cloudflareaccess.com
const AUD = process.env.POLICY_AUD;
if (!TEAM || !AUD) throw new Error("Access settings are missing");

const keys = createRemoteJWKSet(new URL(`${TEAM}/cdn-cgi/access/certs`));

export async function requireGate(req, res, next) {
  try {
    const token = req.headers["cf-access-jwt-assertion"] ?? "";
    await jwtVerify(token, keys, { issuer: TEAM, audience: AUD });
    next();
  } catch {
    res.status(403).end();
  }
}

app.use(requireGate);     // first, decide who is calling
app.use(express.json());  // then read what they sent
app.use("/api", routes);
```

Look at the order of the last three lines. If identity is checked before the body is parsed, an anonymous caller gets `403` for every request, whatever the content type or payload. The `415`, `400`, `500` ladder from earlier never appears.

The audience check matters as well. A valid signature from your provider is not enough if the token was issued for a different application. You can inspect the claims of a test token with the [JWT decoder](/tools/jwt-decoder/){:target="_blank" rel="noopener"}, and [how JWT works](/how-jwt-works/){:target="_blank" rel="noopener"} covers what each one means.

If you use Cloudflare Tunnel and let `cloudflared` validate the token, put the `access` block under **each ingress rule**:

```yaml
ingress:
  - hostname: staging.example.com
    service: http://localhost:3000
    originRequest:
      access:
        required: true
        teamName: yourteam
        audTag:
          - your-application-aud-tag
  - service: http_status:404
```

An [open issue on the Cloudflare docs repository](https://github.com/cloudflare/cloudflare-docs/issues/32006){:target="_blank" rel="noopener"} reports that an `access` block placed at the top level is silently ignored. The config passes validation and traffic flows through. This is why Step 10 tests from outside instead of trusting a config file.

## <i class="fas fa-door-closed"></i> Step 3: Close the Side Doors

Protection is usually attached to a hostname. Your app often has several. The attack above walked straight through the second one.

Check for these default addresses:

| Platform | Default address | How to shut it |
|---|---|---|
| Cloudflare Workers | `*.workers.dev` and Version URLs | `workers_dev` and `preview_urls` set to `false` |
| Cloudflare Pages | `*.pages.dev` | Access policy on previews, plus a separate one for the main `pages.dev` name |
| Google Cloud Run | `*.run.app` | [`--no-default-url`](https://docs.cloud.google.com/run/docs/securing/ingress){:target="_blank" rel="noopener"} and restricted ingress |
| AWS API Gateway | `execute-api` endpoint | [Disable the default endpoint](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-disable-default-endpoint.html){:target="_blank" rel="noopener"} |
| Azure App Service | `*.azurewebsites.net` | [Access restrictions](https://learn.microsoft.com/en-us/azure/app-service/overview-access-restrictions){:target="_blank" rel="noopener"} or a private endpoint |

For Workers, set both flags in the config file:

```toml
# wrangler.toml
workers_dev = false
preview_urls = false
```

Two traps are written into [Cloudflare's own docs](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/){:target="_blank" rel="noopener"}. Disabling the `workers.dev` route does not disable Version URLs or preview URLs. And if you disable the route only in the dashboard, your next Wrangler deploy can turn it back on. Also note that [Version URLs run against production resources](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/){:target="_blank" rel="noopener"}, so a forgotten test link can touch live data.

The other side door is the origin IP. If your server accepts traffic from anywhere, an attacker can skip the gate by connecting to it directly. Use a tunnel with no public ingress, or a firewall rule that only accepts your load balancer or edge.

## <i class="fas fa-cogs"></i> Step 4: Let Machines In Without Leaving the Door Open

Here is the honest reason most staging sites stay public: the end to end tests broke when somebody added a login.

Solve that on purpose. Give automation its own identity.

Cloudflare Access has [service tokens](https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/){:target="_blank" rel="noopener"}, sent as two headers:

```bash
curl https://staging.example.com/api/health \
  -H "CF-Access-Client-Id: $ACCESS_CLIENT_ID" \
  -H "CF-Access-Client-Secret: $ACCESS_CLIENT_SECRET"
```

Vercel has [Protection Bypass for Automation](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation){:target="_blank" rel="noopener"}, sent in the `x-vercel-protection-bypass` header. Read the small print: it also skips some firewall and bot checks, so guard it like a password.

Three rules for any machine credential:

1. One token per pipeline, so you can revoke one without breaking the rest.
2. An expiry date, so forgotten tokens die on their own.
3. Stored in your CI secret store, never in the repository or a URL you paste in chat.

For designers and customers who need to see a preview, issue a link that expires. Keep the default closed.

## <i class="fas fa-code-branch"></i> Step 5: Treat Preview Environments as Disposable

Preview environments are wonderful for review and terrible when they pile up. Every old one is running old code that nobody patches.

- **Closed by default.** The same gate as staging.
- **Deleted when the pull request closes.** Sweep nightly too, because events get missed.
- **No secrets for code from forks.** Be very careful with [`pull_request_target`](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target){:target="_blank" rel="noopener"}, which runs with your repository's secrets.
- **Nothing extra published.** Test reports, coverage folders, source maps, and internal docs do not belong in a deployed site. Upload them as CI artifacts behind your repository's permissions.

A cleanup job in [GitHub Actions](/github-actions-basics-cicd-automation/){:target="_blank" rel="noopener"} is short:

{% raw %}
```yaml
name: destroy-preview
on:
  pull_request:
    types: [closed]

jobs:
  destroy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/destroy-preview.sh "pr-${{ github.event.pull_request.number }}"
```
{% endraw %}

The script deletes whatever your platform created: the namespace, the service, the database branch, and the DNS record. Do not skip the DNS record. A leftover record that points at a deleted service can sometimes be claimed by someone else.

## <i class="fas fa-database"></i> Step 6: Keep Real Data and Long Lived Secrets Out

Assume the gate fails one day. What is behind it?

**Use synthetic data.** Generate records with the same shapes, sizes, and awkward edge cases. A [fake data generator](/tools/fake-data-generator/){:target="_blank" rel="noopener"} covers small fixtures. If you must copy production data, mask personal fields first, which also keeps privacy rules such as GDPR off your incident report.

**Never share credentials with production.** Separate cloud accounts or projects are the cleanest wall. Use sandbox keys for payments, email, and SMS. This is [least privilege](/glossary/least-privilege/){:target="_blank" rel="noopener"} applied to a whole environment.

**Prefer credentials that expire.** In the [incidents Cloudflare investigated in November](https://blog.cloudflare.com/adapting-to-ai-penetration-testing-orchestrators/){:target="_blank" rel="noopener"}, attackers repeatedly took static, non expiring tokens from CI/CD pipelines that had broad access across environments. GitHub Actions can use [OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect){:target="_blank" rel="noopener"} to get a cloud credential that lasts for one job.

**Catch leaks before they land.** Turn on [secret scanning push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection){:target="_blank" rel="noopener"}. If a secret has already been committed, rotate it. Deleting the line does not remove it from [Git history](/how-git-stores-data-internally/){:target="_blank" rel="noopener"}.

**Delete local development shortcuts.** A test user with a password like `dev` should be impossible in any deployed build. Fail the startup if one is configured.

## <i class="fas fa-comment-slash"></i> Step 7: Make Errors Boring

Debug output is a gift to anyone who can read it, and an agent reads all of it.

Log the detail. Return almost nothing:

```javascript
import { randomUUID } from "node:crypto";

// register after all routes
app.use((err, req, res, next) => {
  const requestId = randomUUID();
  console.error({ requestId, error: err });
  res.status(err.status ?? 500).json({ error: "Request failed", requestId });
});
```

You still debug quickly, because the request ID takes you to the full stack trace in your logs. The caller learns nothing about your framework, your database, or your file paths.

Then check the usual leaks:

- Django: `DEBUG = False`, and run the [deployment checklist](https://docs.djangoproject.com/en/stable/howto/deployment/checklist/){:target="_blank" rel="noopener"} with `check --deploy`.
- Spring Boot: expose only the [actuator endpoints](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html){:target="_blank" rel="noopener"} you need, and secure them.
- Java services: no open [JDWP debug port](/how-java-debugging-works/){:target="_blank" rel="noopener"} on a reachable interface.
- Frontends: no public source maps.

## <i class="fas fa-user-lock"></i> Step 8: Check Authorization on Every Object

Cloudflare says web attacks are shifting away from SQL injection and toward business logic flaws. The most common one has a long name: **[broken object level authorization](/glossary/broken-object-level-authorization/){:target="_blank" rel="noopener"}**, also called IDOR. It sits at the [top of the OWASP API Security list](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/){:target="_blank" rel="noopener"}.

It means the API checks that you are logged in, but not that the thing you asked for is yours.

```python
# Weak: any logged in user can read any invoice
invoice = db.get_invoice(invoice_id)

# Better: the lookup is limited to the caller's account
invoice = db.get_invoice(invoice_id, account_id=session.account_id)
if invoice is None:
    abort(404)
```

Then write the test that proves it, and let it block the merge:

```python
def test_cannot_read_another_accounts_invoice(client, alice, bobs_invoice):
    response = client.get(f"/invoices/{bobs_invoice.id}", headers=alice.auth_headers)
    assert response.status_code == 404
```

Random IDs make guessing harder. They do not replace the check, because IDs leak in logs, reports, and URLs.

Also hunt the two other holes from the invoice case. A session that has passed only half of the login flow should be treated as not logged in. Legacy endpoints that nobody uses should be deleted, not left running for safety.

## <i class="fas fa-tachometer-alt"></i> Step 9: Rate Limit by Identity, Then Revoke

Limits keyed to an IP address struggle when one agent uses 35 of them. Key your limits to the token, API key, or session as well.

```nginx
# inside the http block
limit_req_zone $http_authorization zone=per_token:10m rate=1r/s;

# inside the server block
location /api/export {
    limit_req zone=per_token burst=20 nodelay;
    limit_req_status 429;
    proxy_pass http://127.0.0.1:3000;
}
```

nginx does not count requests with an empty key, so keep a per IP limit as a second layer and reject anonymous calls before they get this far. Set tighter limits on export, search, and listing endpoints than on normal pages. The [rate limiter design post](/dynamic-rate-limiter-system-design/){:target="_blank" rel="noopener"} goes deeper on the algorithms.

Then add the step the attacked company was missing. A token that keeps hitting the limit should be shut off:

```python
def on_rate_limit_hit(token_id):
    key = f"limit_hits:{token_id}"
    hits = redis.incr(key)
    if hits == 1:
        redis.expire(key, 600)  # ten minute window
    if hits == 100:
        revoke_token(token_id)
        page_oncall(f"Revoked token {token_id} after repeated rate limit hits")
```

Pick a threshold from your own traffic. The principle matters more than the number: **a `429` slows an attacker, a revoked token ends the session.**

## <i class="fas fa-eye"></i> Step 10: Watch It and Test It From Outside

Send non-production logs to the same place as production logs, including your **SIEM** if you have one. Alert on the things that should never happen:

- A burst of `401`, `403`, or `404` responses from one source
- Requests for `/.env`, `/.git`, or `/actuator`
- A large download from an export endpoint
- A new hostname or public deployment nobody filed

Plant a few decoys too. A free [canary token](https://canarytokens.org/){:target="_blank" rel="noopener"} is a fake credential that alerts you the moment someone uses it. Drop one in the staging `.env` and you get an early warning with almost no false alarms.

Keep your **web application firewall** in blocking mode on every hostname, not only the main one. A log only rule records the theft and lets it happen.

### A script that checks your own front door

Configs drift. This script asks each private host a few rude questions with no credentials and fails if anything answers. Run it only against hosts you own.

```bash
#!/usr/bin/env bash
# check-gate.sh: fail if a private host answers a stranger.
# Usage: LOGIN_PREFIX=https://yourteam.cloudflareaccess.com/ ./check-gate.sh hosts.txt
set -u
: "${LOGIN_PREFIX:?set LOGIN_PREFIX to the start of your login URL}"
hosts="${1:?usage: check-gate.sh hosts.txt}"
fail=0

while read -r host || [ -n "$host" ]; do
  case "$host" in ''|'#'*) continue ;; esac
  [[ "$host" == http* ]] || host="https://$host"

  for path in / /.env /.git/config /actuator/env /api/health; do
    read -r code location < <(curl -s -o /dev/null --max-time 10 \
      -w '%{http_code} %{redirect_url}' "$host$path")

    case "$code" in
      401|403) ;;  # the gate said no
      30?) if [[ "$location" != "$LOGIN_PREFIX"* ]]; then
             echo "FAIL $host$path redirects to $location"; fail=1
           fi ;;
      000) echo "WARN $host$path did not answer" ;;
      *) echo "FAIL $host$path answered $code with no login"; fail=1 ;;
    esac
  done
done < "$hosts"

exit "$fail"
```

A `404` counts as a failure on purpose. It means a stranger's request got past the gate and reached something that looked for the file. A `WARN` is normal for hosts on a private network, but check it is not a typo.

Put every address in `hosts.txt`, including the default platform ones. Then run it on a schedule from a machine outside your network and VPN:

```yaml
name: gate-check
on:
  schedule:
    - cron: "17 * * * *"
  workflow_dispatch:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/check-gate.sh scripts/private-hosts.txt
        env:
          LOGIN_PREFIX: https://yourteam.cloudflareaccess.com/
```

Keep the host list in a private repository. Change the [cron expression](/tools/cron-expression/){:target="_blank" rel="noopener"} to suit you, and also run the job right after each deployment.

This is a smoke test, not **penetration testing**. It tells you the gate is up. For what sits behind it, schedule a proper assessment that includes staging in its scope. NIST's [Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final){:target="_blank" rel="noopener"} asks for the same thing in task PO.5.1: separate and protect every environment involved in building software.

## <i class="fas fa-clipboard-check"></i> What to Do Today, This Week, This Quarter

**Today**

- Open your staging URL in a private browser window. If you see the app, fix that first.
- Check for a default platform address that serves the same app.
- Rotate any production credential that staging can read.

**This week**

- Build the hostname list and delete what has no owner.
- Put the identity gate on every non-production host, including previews.
- Add the gate check to CI.
- Set your WAF to block, not only log.

**This quarter**

- Replace copied production data with synthetic data.
- Move CI/CD to short lived credentials.
- Add object level authorization tests to your API.
- Write the **incident response** steps for a leaked token: who revokes it, how, and how fast.

If you are already seeing suspicious traffic, save the logs, revoke tokens and sessions first, and call for help. An incident response service is much cheaper than learning the steps during the incident.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

Go back to that front door. It held for three and a half hours, and it did not matter, because the same house had two other ways in.

Strong production security creates a comfortable feeling that the job is done. Attackers do not care which environment you call important. They care which one answers. An agent will try the preview, the default address, the old invoice page, and the forgotten token, and it will not get bored.

So make the boring parts true everywhere. List what you own. Put a login in front of it. Close the other doors. Keep nothing valuable in the test room. Revoke, do not only throttle. Then check from outside, every day.

**Your security is set by the weakest hostname, not the strongest one.**

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [How 700 OpenAI Agents Broke Into Hugging Face](/openai-hugging-face-incident/){:target="_blank" rel="noopener"} - What happens when agents find a shared credential and keep going
- [Prompt Injection Explained](/prompt-injection-explained/){:target="_blank" rel="noopener"} - The other AI security risk, aimed at the agents you build
- [DDoS Attack and Protection](/ddos-attack-and-protection/){:target="_blank" rel="noopener"} - Where a WAF and rate limiting fit at the edge
- [How JWT Works](/how-jwt-works/){:target="_blank" rel="noopener"} - The token your identity gate hands to your app
- [Dynamic Rate Limiter System Design](/dynamic-rate-limiter-system-design/){:target="_blank" rel="noopener"} - Keying limits to users and tokens at scale
- [GitHub Actions: CI/CD Basics](/github-actions-basics-cicd-automation/){:target="_blank" rel="noopener"} - The pipeline that creates and destroys your preview environments
- [LeaderboardCoup on skills.sh](/leaderboardcoup-skills-sh/){:target="_blank" rel="noopener"} - How credentials get stolen from developer machines

*Further reading: Cloudflare's [lessons on defending against AI powered attacks](https://blog.cloudflare.com/defending-against-ai-powered-cyber-attacks/){:target="_blank" rel="noopener"} and [Modern Security Model](https://blog.cloudflare.com/adapting-to-ai-penetration-testing-orchestrators/){:target="_blank" rel="noopener"}, Microsoft's [ARTEX analysis](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/){:target="_blank" rel="noopener"}, and the [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/){:target="_blank" rel="noopener"}.*
