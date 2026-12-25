---
title: "Certificate Transparency"
slug: "certificate-transparency"
also-known-as: ["CT logs", "Certificate Transparency logs"]
category: "security"
date: 2026-12-25
definition: "Certificate Transparency is a system of public, append only logs that record TLS certificates issued by certificate authorities. It lets domain owners and browsers spot certificates that should not exist. The side effect is that the hostnames on a certificate become public, so anyone watching the logs can learn that a new staging or test server exists."
key_takeaways:
  - "Assume any hostname on a publicly trusted certificate is public knowledge."
  - "Bots watch the logs and can reach a new host within minutes of certificate issue."
  - "A wildcard certificate keeps individual names out of the logs, but it is not access control."
  - "Monitor the logs for your own domains to find forgotten hosts and unexpected certificates."
how_it_works:
  - "A certificate authority submits a certificate, or a precertificate, to one or more public logs."
  - "The log returns a signed timestamp that browsers can require as proof of logging."
  - "Each log is a Merkle tree, so entries can be added but not quietly removed or changed."
  - "Monitors and search tools read the logs and index certificates by domain name."
real_world:
  - "The mechanism is specified in RFC 6962 and RFC 9162."
  - "crt.sh is a public search tool for logged certificates."
  - "A 2022 USENIX Security study found bots sending requests to newly certified domains 5.9 minutes later on average."
related_terms: ["zero-trust", "content-addressable-storage", "infostealer"]
related_posts:
  - "/harden-staging-environments-ai-attacks/"
  - "/how-dns-works-complete-guide/"
---
