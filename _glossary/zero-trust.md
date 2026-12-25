---
title: "Zero Trust"
slug: "zero-trust"
also-known-as: ["Zero trust architecture", "Zero trust network access", "ZTNA"]
category: "security"
date: 2026-12-25
definition: "Zero trust is a security model where no request is trusted because of where it comes from. Being on the office network, inside a VPC, or in possession of a URL grants nothing. Each request has to prove who is calling and that the caller is allowed to reach that specific resource. Zero trust network access (ZTNA) applies this to applications by placing an identity check in front of them."
key_takeaways:
  - "Location is not identity. A private network or a hard to guess hostname is not a login."
  - "Check identity before the request reaches the application, then check it again in the application."
  - "Machines need their own identities with expiry dates, not a shared password or an open door."
  - "Zero trust limits who gets in. It does not fix missing authorization checks inside your code."
how_it_works:
  - "An identity aware proxy or access service sits in front of the application."
  - "People sign in through an identity provider. Automation presents a service credential."
  - "The gate evaluates a policy and forwards allowed requests with a signed token."
  - "The application verifies the token signature, issuer, and audience, and the origin refuses traffic that skipped the gate."
real_world:
  - "Cloudflare Access, Google Cloud Identity-Aware Proxy, and AWS load balancer OIDC authentication are common ways to gate an application."
  - "NIST SP 800-207 describes zero trust architecture."
  - "In the [staging hardening guide](/harden-staging-environments-ai-attacks/), an identity gate in front of every non-production hostname is the main defense against automated probing."
related_terms: ["least-privilege", "certificate-transparency", "broken-object-level-authorization", "rate-limiting"]
related_posts:
  - "/harden-staging-environments-ai-attacks/"
  - "/openai-hugging-face-incident/"
---
