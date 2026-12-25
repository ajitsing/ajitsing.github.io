---
title: "Broken Object Level Authorization"
slug: "broken-object-level-authorization"
also-known-as: ["BOLA", "IDOR", "Insecure direct object reference"]
category: "security"
date: 2026-12-25
definition: "Broken object level authorization (BOLA) happens when an API checks that a caller is logged in but not that the caller may access the specific record they asked for. Changing an ID in a URL or request body then returns someone else's invoice, order, or session. It is often called IDOR, short for insecure direct object reference."
key_takeaways:
  - "Authentication says who you are. Object level authorization says whether this record is yours."
  - "Check it on every endpoint that accepts an ID, including old and rarely used ones."
  - "Random IDs make guessing harder but do not replace the permission check."
  - "Write a test where one user asks for another user's record and expects to be refused."
how_it_works:
  - "A client sends a request that names a record, such as /invoices/1042."
  - "The server confirms the session is valid and loads the record by ID alone."
  - "Nothing compares the record's owner with the caller, so the server returns it."
  - "An automated client repeats the request with the next ID and collects the whole set."
real_world:
  - "It is API1 in the OWASP API Security Top 10 from 2023."
  - "Cloudflare described an AI agent collecting 7,156 sequential documents in 24 hours through a legacy invoice endpoint, as part of a chain of flaws."
  - "Scoping the database query by the caller's account or tenant is a simple and reliable fix."
related_terms: ["least-privilege", "row-level-security", "zero-trust", "rate-limiting"]
related_posts:
  - "/harden-staging-environments-ai-attacks/"
  - "/multi-tenant-database-isolation/"
  - "/oauth-2-explained/"
---
