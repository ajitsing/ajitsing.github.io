---
layout: post
seo: true
title: "Post Quantum Cryptography: Your Encrypted Traffic Is Already Being Saved"
subtitle: "RSA and elliptic curves fail against a large quantum computer. Here is what to change in TLS, SSH, and signing before that machine exists."
date: 2026-12-04
categories: security
permalink: /post-quantum-cryptography/
thumbnail-img: /assets/img/posts/security/post-quantum-cryptography-thumb.png
share-img: /assets/img/posts/security/post-quantum-cryptography-thumb.png
description: "Post-quantum cryptography for developers. How harvest now, decrypt later attacks work, what ML-KEM and ML-DSA change in TLS, and how to migrate encryption before a quantum computer can read it."
keywords: "post-quantum cryptography, post quantum cryptography, PQC, quantum resistant encryption, quantum safe encryption, quantum safe cryptography, harvest now decrypt later, HNDL, ML-KEM, ML-DSA, FIPS 203, FIPS 204, FIPS 205, X25519MLKEM768, Kyber, Dilithium, TLS 1.3, hybrid key exchange, cybersecurity, data encryption, cloud security, public key infrastructure, PKI, key management, hardware security module, HSM, TLS certificate, SSL certificate, zero trust security, data breach, compliance, NIST cybersecurity framework, cryptographic agility, CNSA 2.0, RSA encryption, elliptic curve cryptography, ECDH, AES-256, vulnerability management, OpenSSL, code signing"
tags: ["security", "cryptography", "tls", "cybersecurity"]
social-share: true
comments: true

quick-answer: "Post-quantum cryptography replaces the public key algorithms a large quantum computer can break. RSA, Diffie-Hellman, and elliptic curves fall to Shor's algorithm. AES-256 and modern hashes stay. NIST's deployable standards are ML-KEM for key agreement (FIPS 203), ML-DSA for signatures (FIPS 204), and SLH-DSA as a hash based backup signature (FIPS 205). The urgent failure mode is harvest now, decrypt later: someone records today's TLS handshake and decrypts it once that computer exists. Turn on the hybrid TLS group X25519MLKEM768 at every terminator you control, keep AES-256 for the bulk data, and inventory long lived signatures in firmware, code signing, and PKI."

key-takeaways:
  - "A quantum computer big enough to run Shor's algorithm breaks RSA and elliptic curve key agreement and signatures. It does not, in any practical sense, break AES-256."
  - "Harvest now, decrypt later means the recording can start years before the decryption. Secrecy lifetime plus migration time is the clock that matters."
  - "Ship FIPS 203, FIPS 204, and FIPS 205. ML-KEM-768 is NIST's default key encapsulation size. FIPS 206 (Falcon) and the HQC backup are still unfinished."
  - "Browsers already offer the hybrid group X25519MLKEM768. In September 2026 only about 13 percent of Cloudflare customer origins supported it. The gap is the server side."
  - "Hybrid key agreement stays secure if either half survives. A config that silently falls back to plain X25519 looks healthy and protects nothing against the quantum threat."
  - "Move key agreement for long lived secrets first. Move firmware and code signing before devices ship. Live authentication can follow, but a PKI migration is slow, so inventory it now."

faq:
  - question: "What is post-quantum cryptography?"
    answer: "Post-quantum cryptography is a set of encryption and signature algorithms designed to stay secure against both ordinary computers and a large quantum computer. The algorithms NIST has standardized are ML-KEM for agreeing on a shared secret, ML-DSA for digital signatures, and SLH-DSA as a more conservative hash based signature. They replace RSA and elliptic curves for those jobs. They do not replace AES."
  - question: "Is RSA already broken by a quantum computer?"
    answer: "No public quantum computer can break RSA-2048 or ordinary elliptic curves today. Shor's algorithm shows that a large enough machine would break them in a practical amount of time. The danger is the gap between that future machine and the years of encrypted traffic, documents, and firmware signatures you need to keep trustworthy. NIST's 2026 transition guidance says organizations whose data must stay secret for years should move key agreement now."
  - question: "What is a harvest now, decrypt later attack?"
    answer: "An attacker copies encrypted traffic today and stores it. The data stays unreadable until a cryptographically relevant quantum computer exists, or until some other break of the key agreement appears. Then the stored handshakes are unwrapped and the session keys fall out. Forward secrecy does not help, because the attacker kept the ephemeral key exchange itself, not just a long term certificate."
  - question: "What should developers deploy for TLS?"
    answer: "For most services, TLS 1.3 with the hybrid group X25519MLKEM768, standardized in RFC 10024. It runs ML-KEM-768 and X25519 together and mixes the two shared secrets. Browsers, OpenSSL 3.5, Go 1.24, and JDK 27 offer it. Confirm the negotiated group in a test handshake. A server that only speaks X25519 is still recording bait."
  - question: "Should I wait for Kyber, Falcon, or HQC?"
    answer: "Use ML-KEM, which is the standardized form of Kyber, not the earlier draft wire format. Falcon is headed for FIPS 206 and is not a final standard yet. NIST selected HQC in March 2025 as a second key encapsulation mechanism and has not finished that standard either. NIST's own project page says the three finished standards can and should be used now."
  - question: "Does AES-256 survive quantum computers?"
    answer: "Yes, for any attack that is publicly known. Grover's algorithm gives a square root speedup against symmetric keys, so AES-256 is treated as a 128 bit search, which is still the security target. AES-128 is the one to retire as you migrate. The usual hole is an AES-256 payload whose key was wrapped or agreed with RSA or elliptic curve Diffie-Hellman."
  - question: "When is the migration deadline?"
    answer: "NIST IR 8547, finalized in October 2026, deprecates quantum vulnerable public key algorithms after 2030 and disallows them under NIST guidance after 2035. The most sensitive US federal systems are on a faster clock: quantum resistant key establishment by the end of 2030 and quantum resistant signatures by the end of 2031. National security systems are on the NSA CNSA 2.0 schedule, with new acquisitions expected to support the suite from 2027 and legacy equipment that cannot support it phased out by the end of 2030."

citations:
  - name: "Post-Quantum Cryptography project"
    url: "https://csrc.nist.gov/Projects/post-quantum-cryptography"
    author: "NIST"
  - name: "FIPS 203, Module-Lattice-Based Key-Encapsulation Mechanism"
    url: "https://csrc.nist.gov/pubs/fips/203/final"
    author: "NIST"
  - name: "FIPS 204, Module-Lattice-Based Digital Signature Standard"
    url: "https://csrc.nist.gov/pubs/fips/204/final"
    author: "NIST"
  - name: "FIPS 205, Stateless Hash-Based Digital Signature Standard"
    url: "https://csrc.nist.gov/pubs/fips/205/final"
    author: "NIST"
  - name: "NIST IR 8547, Transition to Post-Quantum Cryptography Standards"
    url: "https://csrc.nist.gov/pubs/ir/8547/final"
    author: "NIST"
  - name: "RFC 10024, Hybrid key agreement for TLS 1.3"
    url: "https://www.rfc-editor.org/info/rfc10024"
    author: "IETF"
  - name: "RFC 10073, Composite ML-DSA signatures for X.509"
    url: "https://www.rfc-editor.org/info/rfc10073"
    author: "IETF"
  - name: "State of post-quantum support on origins, February 2026"
    url: "https://blog.cloudflare.com/radar-origin-pq-key-transparency-aspa/"
    author: "Cloudflare"
  - name: "Automatic Key Exchange for origins, September 2026"
    url: "https://blog.cloudflare.com/automatic-key-exchange-for-origins/"
    author: "Cloudflare"
  - name: "OpenSSH post-quantum key agreement"
    url: "https://www.openssh.org/pq.html"
    author: "OpenSSH"
  - name: "JEP 527, Post-Quantum Hybrid Key Exchange for TLS 1.3"
    url: "https://openjdk.org/jeps/527"
    author: "OpenJDK"
  - name: "How to factor 2048 bit RSA integers with less than a million noisy qubits"
    url: "https://arxiv.org/abs/2505.15917"
    author: "Craig Gidney"
  - name: "NSA advises immediate transition to post-quantum cryptography"
    url: "https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/"
    author: "NSA"
  - name: "NSA post-quantum measures for national security systems"
    url: "https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4615285/nsa-announces-post-quantum-cryptography-measures-to-safeguard-national-security/"
    author: "NSA"
---

On December 2, 2026, the NSA told owners of national security systems to speed up their move to post-quantum cryptography. The advisory does not say a quantum computer can read HTTPS this week. It says something more awkward. Adversaries are already collecting encrypted traffic so they can decrypt it later, and firmware signatures burned into hardware are a poor place to discover you picked the wrong algorithm.

Picture a router on a path you do not control. It does not need to break anything. It copies the TLS handshake, the ciphertext, and a timestamp, then writes them to cheap disk. The medical image, the source tarball, the acquisition memo: still gibberish. The bet is that the gibberish has an expiry date.

That bet has a name, and a lot of your stack is still on the wrong side of it. Browsers mostly moved. The server that terminates TLS for your API, very often, did not.

{% include glossary-callout.html terms="post-quantum-cryptography,harvest-now-decrypt-later,key-encapsulation-mechanism,cryptographic-agility" %}

## <i class="fas fa-unlock-alt"></i> What a Quantum Computer Actually Breaks

Two algorithms from the 1990s are the whole threat model. You can ignore the physics.

**Shor's algorithm** (1994) factors large numbers and computes discrete logarithms in a way that scales. Those two problems are the floor under RSA, finite field Diffie-Hellman, and elliptic curve cryptography, including ECDH, ECDSA, and Ed25519. A machine that can run Shor at the right size does not "weaken" those schemes. It removes them.

**Grover's algorithm** (1996) searches a key space with a square root speedup. AES-256 becomes a 128 bit search. That is still the bar security engineers aim at. AES-128 becomes a 64 bit search, which is not. Hashes lose a similar square root against brute force preimages, which is why new guidance leans on SHA-384 or SHA-512 when a hash is doing a security job, and why you do not respond to this threat by throwing away symmetric encryption.

[NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final){:target="_blank" rel="noopener"}, finalized in October 2026, says the same thing in policy language. Existing symmetric standards at 128 bits of classical security and above still meet NIST's lowest post-quantum category. The public key standards in FIPS 186 and SP 800-56A/B are the ones on a deprecation clock.

So the sentence to take back to a design review is narrow. **Data encryption with AES-256 can stay. The public key step that agrees or wraps that AES key cannot, if the data must remain secret for a long time.**

Nobody has a public machine that can do this to RSA-2048. NIST says so in the same document. What changed is the estimate of how big that machine has to be. In 2019 Craig Gidney and Martin Ekerå put factoring RSA-2048 at about 20 million noisy qubits and eight hours, under explicit assumptions about error rates and a surface code. In May 2025 Gidney published a new estimate with those same assumptions: [under a million noisy qubits, and under a week](https://arxiv.org/abs/2505.15917){:target="_blank" rel="noopener"}. That is still a huge machine. It is also more than a 20 times drop in the qubit count, on paper, from better arithmetic rather than from a sudden jump in hardware. Treat "decades away" as a hypothesis, not a schedule.

There is a second lesson from the standardization process itself. In 2022 a [classical attack](https://eprint.iacr.org/2022/975){:target="_blank" rel="noopener"} broke SIKE, a post-quantum candidate NIST was still considering, on a single computer. The scheme was quantum resistant on the whiteboard and gone by the weekend. That is why you deploy the finished standards, and why you keep a second algorithm in your pocket.

## <i class="fas fa-hdd"></i> The Attack That Does Not Need the Computer Yet

Michele Mosca's timeline is the one that should be on the whiteboard:

**X + Y > Z**

- **X** is how many years the data must stay secret.
- **Y** is how many years it takes you to actually swap the algorithm, including vendors, HSMs, and the one service nobody owns.
- **Z** is how many years until a cryptographically relevant quantum computer exists.

If X + Y already exceeds Z, you are late even though the machine does not exist. A health record with a 20 year secrecy requirement and a 10 year migration, against a threat that might show up in 15 years, was late five years ago.

That is the [harvest now, decrypt later](/glossary/harvest-now-decrypt-later/){:target="_blank" rel="noopener"} attack. Forward secrecy, the property TLS gets from ephemeral Diffie-Hellman, stops a stolen server key from unwrapping old sessions. It does nothing here. The attacker stored the ephemeral exchange.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Open Sans, sans-serif','lineColor':'#334155'},'flowchart':{'padding':20,'nodeSpacing':40,'rankSpacing':48}}}%%
flowchart LR
    Today["fa:fa-lock<br/>Today's handshake<br/>ECDH or RSA"] --> Rec["fa:fa-save<br/>Copied<br/>off the wire"]
    Rec --> Disk["fa:fa-hdd<br/>Stored<br/>for years"]
    Disk --> Q["fa:fa-microchip<br/>Large quantum<br/>computer"]
    Q --> Open["fa:fa-unlock<br/>Session key<br/>recovered"]

    classDef now fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff
    classDef hold fill:#f57c00,stroke:#c2410c,color:#0f172a
    classDef later fill:#0891b2,stroke:#155e75,color:#ffffff
    classDef done fill:#f57c00,stroke:#c2410c,color:#0f172a
    class Today now
    class Rec,Disk hold
    class Q later
    class Open done
```

Signatures are a different clock. NIST is explicit that a signature is not exposed to this recording attack. A login signature is checked while the algorithm is still sound, and then it is done. A firmware signature is checked every boot for the life of the device. If you cannot update the verifier in the field, the signature algorithm you ship is the one you will still be trusting when Shor's algorithm is practical. Code signing, document signing, and root certificates sit closer to firmware than to a 15 minute JWT.

Past cryptographic migrations, SHA-1 to SHA-2, RSA-1024 to RSA-2048, took a decade once you count the long tail. NIST expects this one to take at least that long. The long tail is where the breach shows up: one VPN, one partner API, one backup product that wraps keys with RSA.

## <i class="fas fa-scroll"></i> The Standards You Can Ship

NIST started the public competition in 2016 and published three Federal Information Processing Standards on August 13, 2024. The [project page](https://csrc.nist.gov/Projects/post-quantum-cryptography){:target="_blank" rel="noopener"} says those three can and should be used now.

| Standard | Algorithm | Job | What to deploy |
| --- | --- | --- | --- |
| [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final){:target="_blank" rel="noopener"} | ML-KEM, from CRYSTALS-Kyber | Key agreement | ML-KEM-768 as the default. ML-KEM-1024 when policy demands the top category. |
| [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final){:target="_blank" rel="noopener"} | ML-DSA, from CRYSTALS-Dilithium | Signatures | ML-DSA-65 for general use. ML-DSA-87 where you want category 5. |
| [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final){:target="_blank" rel="noopener"} | SLH-DSA, from SPHINCS+ | Backup signatures | Rare, long lived signatures. The security rests only on hash functions. |

Two more are selected and unfinished. Falcon is planned as FIPS 206 (FN-DSA). It produces smaller signatures and is harder to implement safely. HQC, selected on March 11, 2025, is a code based [key encapsulation mechanism](/glossary/key-encapsulation-mechanism/){:target="_blank" rel="noopener"} so a break in lattices would not leave NIST with a single KEM. [NIST's announcement](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption){:target="_blank" rel="noopener"} put the final HQC standard roughly two years out from that date. As of late 2026 neither document is a standard you can require in a contract. Vendor slides that say "FIPS 206 ready" mean a draft or the original Falcon submission.

ML-KEM is also not the Kyber draft that Chrome experimented with. The FIPS text changed details. `X25519Kyber768Draft00` and `X25519MLKEM768` are different code points. New work uses the second name.

### Why the keys are bigger

The math is a noisy grid. ML-KEM hides a short secret in a system of linear equations with deliberate errors. Knowing the public matrix does not make the secret easy to recover, on a classical computer or, as far as published research goes, on a quantum one. You do not need to implement that. You do need to budget for the bytes.

| Scheme | Public key | Ciphertext or signature |
| --- | --- | --- |
| X25519 | 32 bytes | 32 bytes |
| ECDSA P-256 | 64 bytes uncompressed | about 64 bytes |
| RSA-2048 | 256 bytes | 256 bytes |
| ML-KEM-512 | 800 bytes | 768 byte ciphertext |
| ML-KEM-768 | 1,184 bytes | 1,088 byte ciphertext |
| ML-KEM-1024 | 1,568 bytes | 1,568 byte ciphertext |
| ML-DSA-44 | 1,312 bytes | 2,420 byte signature |
| ML-DSA-65 | 1,952 bytes | 3,309 byte signature |
| ML-DSA-87 | 2,592 bytes | 4,627 byte signature |

Every ML-KEM size still produces a 32 byte shared secret. The bulk cipher does not change. What changes is the handshake and, once you sign certificates with ML-DSA, the certificate chain. A chain of three ML-DSA-65 signatures is on the order of 10 KB before you count the keys. SLH-DSA is the conservative backup, and it is larger again: on the order of 8 KB for the smaller 128 bit parameter set and about 17 KB for the faster one, with a 32 byte public key. Fine for a firmware image you sign once a month. Painful on every new TLS connection.

CPU is rarely the story. ML-KEM is fast. The story is packets, middleboxes, certificate size, and HSM limits.

## <i class="fas fa-key"></i> How a KEM Replaces Diffie-Hellman

Diffie-Hellman is a dance. Both sides mix in a secret, both sides compute the same result, and a passive observer who saw every message still cannot. RSA key transport is a locked box. The client encrypts a secret to the server's long term public key. Steal that key later and every old box opens. Ephemeral Diffie-Hellman was the fix for that, which is why TLS 1.3 dropped RSA key transport.

A KEM is closer to the locked box, with one difference that matters. The sender does not choose the secret and encrypt it. The sender asks the algorithm for a fresh secret and a ciphertext that only the private key can turn back into that secret. Tampering with the ciphertext does not yield a related secret. The decapsulation either returns the right 32 bytes or a useless value. That property is why KEMs compose cleanly with the rest of a handshake.

In the TLS version of ML-KEM the roles look backwards the first time you read a capture:

1. The client sends its encapsulation key (the public half), inside the Client Hello.
2. The server encapsulates, sends the ciphertext back, and holds the shared secret.
3. The client decapsulates with its private key and holds the same secret.
4. Both sides feed that secret into the TLS key schedule and start AES-GCM or ChaCha20-Poly1305.

No long term encryption key is involved in that exchange. The server's certificate still signs the handshake so you know who you encapsulated to. Confidentiality of the session comes from the KEM. Authentication still comes from a signature. Those migrate on different schedules, on purpose.

## <i class="fas fa-lock"></i> Hybrid TLS Is the Switch to Flip

Pure ML-KEM would already stop the recording attack. Almost nobody deploys it alone on the public web. The deployed answer is hybrid: run a classical exchange and a post-quantum exchange, then mix the outputs so an attacker has to break both.

[RFC 10024](https://www.rfc-editor.org/info/rfc10024){:target="_blank" rel="noopener"}, published in August 2026, defines three TLS 1.3 groups. The one you will actually see is **X25519MLKEM768**. The client share is 1,216 bytes (1,184 of ML-KEM-768 plus 32 of X25519). The server share is 1,120 bytes (1,088 of ciphertext plus 32). The shared secret is 64 bytes, 32 from each half, and TLS's key schedule mixes them. The code point is `4588` (`0x11EC`).

The other two groups, SecP256r1MLKEM768 and SecP384r1MLKEM1024, exist for environments that need both halves to be FIPS approved curves, or that need the larger KEM. They are specified. They are not what Chrome leads with.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Open Sans, sans-serif','lineColor':'#334155'},'flowchart':{'padding':20,'nodeSpacing':40,'rankSpacing':48}}}%%
flowchart LR
    Client["fa:fa-laptop<br/>Client Hello"] --> Share["fa:fa-paper-plane<br/>1,216 byte<br/>share"]
    Share --> X["fa:fa-key<br/>X25519<br/>secret"]
    Share --> K["fa:fa-th<br/>ML-KEM-768<br/>secret"]
    X --> Mix["fa:fa-link<br/>Mix both"]
    K --> Mix
    Mix --> AES["fa:fa-lock<br/>AES session<br/>key"]

    classDef side fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff
    classDef classical fill:#0891b2,stroke:#155e75,color:#ffffff
    classDef pq fill:#f57c00,stroke:#c2410c,color:#0f172a
    classDef out fill:#16a34a,stroke:#166534,color:#ffffff
    class Client,Share side
    class X classical
    class K pq
    class Mix,AES out
```

{% include ads/in-article.html %}

Hybrid is a hedge with a known cost. NIST describes it as a temporary measure on the way to a fully post-quantum stack, because two algorithms mean two implementations and a combiner you can get wrong. The hedge is still the right default in 2026. ML-KEM is young compared with X25519. A bug in a new decapsulation routine should not quietly turn into a plaintext session. If X25519 later falls to a quantum computer and ML-KEM still holds, the recorded handshake stays shut. If ML-KEM falls the way SIKE fell and X25519 still holds, you are exactly where you are today.

The cost shows up at the edge of the network. A classical X25519 key share is 32 bytes and fits in the first packet. A 1,216 byte share often does not. Cloudflare measured this the hard way. In a [September 2026 writeup](https://blog.cloudflare.com/automatic-key-exchange-for-origins/){:target="_blank" rel="noopener"} they reported that about 0.34 percent of scanned origins failed the handshake when a post-quantum key share arrived first. Some middleboxes still dislike a Client Hello that spans packets. That is a small share of servers and a large share of the excuses teams use to stay on X25519.

### Who already speaks it

The client side moved first.

- Chrome and the other Chromium browsers have offered the hybrid group by default since late 2024. Firefox followed in the same season.
- [Cloudflare's February 2026 measurements](https://blog.cloudflare.com/radar-origin-pq-key-transparency-aspa/){:target="_blank" rel="noopener"} put post-quantum client traffic above 60 percent, up from under 3 percent at the start of 2024.
- The same measurements put origin support near 10 percent, up from under 1 percent a year earlier. By September 8, 2026, Cloudflare's scanner put origin support at 12.8 percent, up from 0.5 percent in 2023.

Read that gap again. A user on a current phone is often doing post-quantum key agreement with the CDN, and classical key agreement from the CDN to your origin. For a cache miss, the path an attacker records is the path you have not upgraded. [TLS termination at the edge](/cdn-system-design/){:target="_blank" rel="noopener"} and [TLS termination on a load balancer](/load-balancing-explained/){:target="_blank" rel="noopener"} are two different handshakes. Upgrading one does not upgrade the other.

On the software you run yourself:

| Stack | What changed |
| --- | --- |
| OpenSSL 3.5 (April 8, 2025, supported until April 8, 2030) | ML-KEM, ML-DSA, and SLH-DSA. Prefers X25519MLKEM768. OpenSSL 3.0 does not have this. |
| Go 1.24 (February 2025) | X25519MLKEM768 is the default TLS key exchange, unless the process sets `CurvePreferences`. |
| JDK 24 | ML-KEM as a primitive (JEP 496). |
| JDK 27 | [JEP 527](https://openjdk.org/jeps/527){:target="_blank" rel="noopener"} puts X25519MLKEM768 first in the TLS 1.3 default group list. No application change, unless you already pinned groups. |
| OpenSSH 10.0 (April 2025) | Default key agreement is `mlkem768x25519-sha256`. The project documents a warning, from 10.1, when a session is not using a post-quantum key agreement. |
| AWS KMS (October 26, 2026) | ML-KEM-512, ML-KEM-768, and ML-KEM-1024 keys for application level encapsulate and decapsulate. This does not change TLS on an existing API. |

Messaging apps moved even earlier, because a chat log is exactly the kind of data worth storing. Signal's [PQXDH](https://signal.org/blog/pqxdh/){:target="_blank" rel="noopener"} and Apple's [PQ3 for iMessage](https://security.apple.com/blog/imessage-pq3/){:target="_blank" rel="noopener"} are hybrid designs aimed at the same recording threat. You do not need their protocols. You need their sense of which data has a long secrecy lifetime.

### See it on one connection

On a machine with OpenSSL 3.5 or newer:

```bash
openssl version
openssl s_client -tls1_3 -groups X25519MLKEM768 \
  -connect example.com:443 </dev/null
```

In the output, find the negotiated group. You want `X25519MLKEM768`. If the handshake fails only when you force that group, you have found a middlebox, an old terminator, or a config that refuses the large hello. Fix that path. A retry that quietly lands on X25519 is the failure mode that looks green in a dashboard.

In Go, the bug is an explicit list that predates the hybrid group:

```go
// Go 1.24+ already prefers X25519MLKEM768.
// This list removes it. Delete the override, or put the hybrid group first.
tlsConfig.CurvePreferences = []tls.CurveID{
    tls.X25519MLKEM768,
    tls.X25519,
}
```

In JDK 27 the same footgun is `jdk.tls.namedGroups` or `SSLParameters.setNamedGroups`. If you set the property, include `X25519MLKEM768` at the front. If you never set it, you get the hybrid group by default.

Then check the box that actually terminates production traffic. Laptops lie. The ingress, the sidecar, the database proxy, and the mail gateway each have their own OpenSSL.

## <i class="fas fa-search"></i> Where the Old Algorithms Hide

A useful inventory is a list of call sites, not a slogan. These are the ones that show up in ordinary services.

**TLS on every hop.** Browser to CDN, CDN to origin, service to service, client to database, CI to artifact store. The [browser handshake](/what-happens-when-you-type-url-in-browser/){:target="_blank" rel="noopener"} is the visible one. Internal hops are where RSA and P-256 still live because "it is on the private network." Private networks get recorded too.

**SSH.** The key *exchange* is the harvest now, decrypt later exposure, and OpenSSH has been nagging about it. Host keys and user keys are signatures. They matter when someone can forge a host key later, which is a live attack on that future day, not a decryption of today's session. Upgrade the exchange first. Plan the keys with the rest of your signatures.

**Tokens and SSO.** An access token that expires in 15 minutes is a weak harvest target. A refresh token, a SAML assertion accepted for a long window, or an [RS256 JWT](/how-jwt-works/){:target="_blank" rel="noopener"} whose public key is baked into dozens of services is a migration project. The algorithm is part of the token header, which is the one place [cryptographic agility](/glossary/cryptographic-agility/){:target="_blank" rel="noopener"} is already a habit. Keep that habit. Allowlisting `RS256` forever is how you get stuck.

**Key management.** A cloud KMS that wraps data keys with RSA, an HSM that cannot hold an ML-KEM decapsulation key, a backup system that encrypts the key store to a PGP key from 2016. AES-256 on the disk does not save you if the wrapping key is quantum vulnerable. [AWS KMS ML-KEM](https://aws.amazon.com/about-aws/whats-new/2026/10/kms-ml-kem-post-quantum/){:target="_blank" rel="noopener"} is the shape of the fix for application secrets: encapsulate to a public key, keep the private key inside the module, and treat the 32 byte output as the key you already know how to use.

**Code signing and firmware.** The verifier in a boot ROM cannot download a new algorithm in 2032. If the device will still be in the field, the signature it requires has to be quantum resistant before manufacture. Stateful hash signatures (LMS and XMSS, already in SP 800-208) are what national security guidance has used for software and firmware, because the signatures can be smaller. They are unsafe if the signer ever reuses a state counter. That makes them a tool for a tightly run signing service, and a bad library to drop into a stateless web app. SLH-DSA trades size for the freedom to stay stateless.

**Email and documents.** S/MIME and OpenPGP encrypt with a public key. That is harvest now, decrypt later for every message in the archive. Signed contracts have the other problem: the signature has to verify years from now, so the verifier has to understand ML-DSA for as long as the document matters.

**Certificates.** [RFC 10073](https://www.rfc-editor.org/info/rfc10073){:target="_blank" rel="noopener"} defines a composite ML-DSA signature for X.509, pairing ML-DSA with RSA, ECDSA, or Ed25519 in a single certificate slot. Both halves have to verify. That is the signature version of the hybrid hedge, and it is larger still. It does not make an old client accept a certificate it does not understand. Budget a PKI project, not a weekend.

{% include tool-cta.html tool="ssl-certificate-decoder" variant="inline" description="Open a TLS certificate and read the signature algorithm, key type, and validity window before you assume the chain is ready." %}

## <i class="fas fa-route"></i> What to Migrate First

Teams stall because the list above looks like a rewrite. It is an ordering problem.

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'Open Sans, sans-serif','lineColor':'#334155'},'flowchart':{'padding':20,'nodeSpacing':36,'rankSpacing':44}}}%%
flowchart TD
    A["fa:fa-search<br/>Find each<br/>public key use"] --> B{"Secret for<br/>many years?"}
    B -->|Key agreement| C["fa:fa-bolt<br/>Hybrid<br/>ML-KEM now"]
    B -->|Signature| D{"Verifier<br/>frozen?"}
    D -->|Yes| E["fa:fa-certificate<br/>Sign before<br/>it ships"]
    D -->|Can rotate| F["fa:fa-clipboard-list<br/>Inventory,<br/>then the PKI"]

    classDef ask fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff
    classDef now fill:#16a34a,stroke:#166534,color:#ffffff
    classDef plan fill:#f57c00,stroke:#c2410c,color:#0f172a
    classDef later fill:#0891b2,stroke:#155e75,color:#ffffff
    class A,B,D ask
    class C now
    class E plan
    class F later
```

{% include ads/in-article.html %}

Work the green box before the orange one, and the orange one before you boil the ocean on SSO.

1. **Turn on hybrid key agreement** anywhere a recorded session would still matter in ten years. Public APIs, VPNs, admin planes, database connections that carry customer data, backups in transit.
2. **Stop pinning classical groups.** Defaults in Go, OpenSSL 3.5, and JDK 27 are ahead of hand written lists.
3. **Test the large hello** from outside your network. Measure the failure, then fix the middlebox. Do not disable the group to make the test pass.
4. **Ask which verifiers you cannot update.** Boot ROMs, smart cards, offline document readers, partner appliances with a five year refresh. Those signature choices are made at purchase time.
5. **Put the algorithm name in config.** The next rotation will come, whether it is a move off the hybrid or a parameter bump to ML-KEM-1024.

National security buyers are already writing the strict version into contracts. The NSA's CNSA 2.0 suite aims at ML-KEM-1024 for key establishment and ML-DSA at the top parameter set for signatures, plus AES-256. An IETF draft for a [CNSA 2.0 TLS profile](https://datatracker.ietf.org/doc/draft-becker-cnsa2-tls-profile/){:target="_blank" rel="noopener"} requires ML-KEM-1024 and tells a compliant server to refuse anything else. That draft can still change. It is a useful signal: the hybrid group your blog uses is the right general default, and it is not the profile a defense contract will ask for. If you sell into that world, ask the question in the procurement doc, in the HSM datasheet, and in the firmware image, before the purchase order.

For everyone else, ML-KEM-768 in hybrid form is the NIST recommendation and the interoperability winner. Use it.

## <i class="fas fa-calendar-alt"></i> The Dates Already on a Calendar

These clocks are different. Mixing them up is how a roadmap becomes fiction.

**NIST, for anyone following NIST guidance.** [IR 8547](https://csrc.nist.gov/pubs/ir/8547/final){:target="_blank" rel="noopener"} deprecates quantum vulnerable public key algorithms after 2030 and disallows them after 2035. Deprecated means you may keep using them only after you have looked at the risk. Disallowed means they are outside NIST's guidelines. RSA, ECDSA, EdDSA, finite field Diffie-Hellman, and elliptic curve Diffie-Hellman are all on that list at the sizes you use now. The old plan, drop 112 bit keys at the start of 2031, was widened so the post-quantum migration and the key size migration are one project.

**The most sensitive US federal systems.** The same document, pointing at Executive Order 14412 and OMB Memorandum M-26-15, sets an earlier bar. Quantum resistant key establishment by December 31, 2030. Quantum resistant digital signatures by December 31, 2031. TLS 1.3 by January 2, 2030 on the systems that memo prioritizes. High value assets and data that is still mission sensitive in 2030 are the point of that list.

**National security systems.** CNSA 2.0 is a separate track and at least as fast. NSA's October 1, 2026 statement said new commercial national security systems must be capable of quantum resistant algorithms starting in 2027, and that legacy systems which cannot support them are to be phased out by 2030. The December 2 advisory told owners to inventory public key dependencies, prefer quantum resistant firmware signatures, and buy equipment with room for the next algorithm. The same note refers to separate discoveries, disclosed to the government by industry, about some cryptographic systems now in use. The public text does not name them. You should not invent a product name to fill that gap. The inventory is the part you can act on either way.

If you handle health data, financial data, or anything a regulator would call a long retention record, read those dates as a preview of customer questionnaires. A zero trust architecture still starts with a handshake. Zero trust on a quantum vulnerable key exchange is a policy wrapped around a recording.

Compliance programs will ask for evidence, not a blog post. Save the `openssl s_client` output, the load balancer policy name, the KMS key spec, and the firmware signing algorithm. That packet is what an auditor can check. "We use TLS" is not.

## <i class="fas fa-exclamation-triangle"></i> Mistakes That Waste a Year

**Waiting for a press conference.** The migration trigger is X + Y, not a photo of a quantum computer. By the time a credible machine is announced, the traffic you already sent is the archive.

**Shipping a research algorithm.** SIKE was in the NIST process and then it was not. Liboqs experiments are how you learn. Production key agreement is ML-KEM from a maintained implementation: OpenSSL, the JDK, Go's standard library, or a FIPS module. A hand rolled lattice in the company crypto package is a second SIKE with your name on it.

**Calling draft Kyber "ML-KEM."** Old clients and new servers will not interoperate, and a scanner that looks for one name will give you a false pass on the other.

**A fallback that hides the failure.** If the hybrid group fails and the client retries with X25519, the connection works and the recording attack works too. Alert on the negotiated group. Count it. A success rate on "HTTPS up" will not move.

**Ignoring the bytes.** Certificate chains, QUIC initial packets, and older TLS intercept boxes are where rollouts stall. Measure a full chain with ML-DSA before you promise a date to switch the trust anchor. Composite certificates from RFC 10073 are larger than ML-DSA alone, because they carry two signatures.

**Forgetting the wrapper.** Disk encryption, backup encryption, and application level data encryption are only as quantum resistant as the key wrap. Look at the KMS key spec, not the AES mode on the whiteboard.

**Hardcoding the algorithm in twenty services.** The systems that survived SHA-1 were the ones that stored an algorithm identifier and a key identifier. Build that now, while you are touching the code anyway. Leave CPU, RAM, and certificate size headroom in appliances you cannot refactor later. That is the practical meaning of agility.

**Boiling the ocean on authentication first.** A password login checked live in 2026 is not the harvest problem. Spending the year rewriting SSO while the VPN still does ECDH is the wrong order. Do inventory authentication. Do not let it block the key agreement work.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

The disk in that opening picture is the whole problem. Nobody has to break your HTTPS today. They have to keep it, and they have been told, in public, by the agencies whose job this is, that the keeping has started.

The math split is simple enough to defend in a meeting. Shor's algorithm removes RSA and elliptic curves. Grover's algorithm leaves AES-256 standing. NIST has three standards you can name in a design doc, and the one your users' browsers already speak is a hybrid of X25519 and ML-KEM-768. The server side, as of autumn 2026, mostly does not answer.

This month, run `openssl version` on every terminator, force one handshake with `X25519MLKEM768`, and write down every place a public key wraps long lived data or signs something you cannot re-sign. The browser half of this migration is largely done. The origin, the SSH daemon, the signing key inside the HSM: that is the work, and the calendar is already printed.

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [What Happens When You Type a URL in the Browser](/what-happens-when-you-type-url-in-browser/){:target="_blank" rel="noopener"}: the TLS handshake this migration changes, step by step
- [CDN System Design](/cdn-system-design/){:target="_blank" rel="noopener"}: why the edge handshake and the origin handshake are two different upgrades
- [Load Balancing Explained](/load-balancing-explained/){:target="_blank" rel="noopener"}: the terminator where the key exchange actually runs
- [How JWT Works](/how-jwt-works/){:target="_blank" rel="noopener"}: where RSA and elliptic curve signatures still show up in application auth
- [DDoS Attacks and Protection](/ddos-attack-and-protection/){:target="_blank" rel="noopener"}: the other reason traffic is copied at the edge, and what to do about volume

*Further reading: NIST's [post-quantum project](https://csrc.nist.gov/Projects/post-quantum-cryptography){:target="_blank" rel="noopener"} and [IR 8547 transition guidance](https://csrc.nist.gov/pubs/ir/8547/final){:target="_blank" rel="noopener"}, [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final){:target="_blank" rel="noopener"}, [RFC 10024](https://www.rfc-editor.org/info/rfc10024){:target="_blank" rel="noopener"}, Cloudflare on [origin support](https://blog.cloudflare.com/radar-origin-pq-key-transparency-aspa/){:target="_blank" rel="noopener"} and [large Client Hello failures](https://blog.cloudflare.com/automatic-key-exchange-for-origins/){:target="_blank" rel="noopener"}, [OpenSSH's post-quantum note](https://www.openssh.org/pq.html){:target="_blank" rel="noopener"}, and Craig Gidney's [2025 RSA-2048 cost estimate](https://arxiv.org/abs/2505.15917){:target="_blank" rel="noopener"}.*
