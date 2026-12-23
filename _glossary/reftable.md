---
title: "Reftable"
slug: "reftable"
also-known-as: ["Git reftable", "reftable backend", "reftable ref storage"]
category: "devops"
date: 2026-12-23
definition: "Reftable is a binary storage format for Git references: the branch names, tag names, and other refs that point at commits. Instead of one text file per branch plus a giant packed-refs file, Git writes sorted, prefix-compressed tables and looks a name up with a binary search. Git 2.45 added it as an opt-in backend. Git 3.0 is set to make it the default for newly created repositories. Existing repositories stay on the files backend until someone migrates them."
key_takeaways:
  - "A ref is still just a name pointing at an object id. Reftable changes how that name is stored on disk, not what a branch means."
  - "Lookups stay fast when a repository has hundreds of thousands of refs, which is common in large monorepos and in CI systems that push a ref per build."
  - "Deletes use tombstones, and a batch of ref updates can be committed as one atomic write. The files backend rewrites packed-refs and can expose a half-updated set of names."
  - "Tools that read .git/refs or packed-refs as text break on a reftable repository. Ask Git with git for-each-ref, git rev-parse, and git update-ref."
how_it_works:
  - "On git init --ref-storage-format=reftable, Git records extensions.refStorage=reftable and stores the tables under .git/reftable/."
  - "Ref names are prefix-compressed inside sorted blocks, so a long list of similar names takes less space than packed-refs."
  - "Each write appends a new table. Geometric compaction merges small tables in the background so reads do not scan an ever-growing pile of files."
  - "A crash-safe publish writes the table footer before fsync. Git 2.98 fixed a bug where a missing footer made the repository look like it had no refs at all."
real_world:
  - "The JGit reftable design notes use Android's roughly 866,000 refs as the scale test: storage fell to about 60 percent of packed-refs, and a lookup fell from 410 milliseconds to 34 microseconds."
  - "Case-insensitive disks (Windows and default macOS) cannot store two file-backend refs that differ only by case. Reftable can, because the name is a record, not a path."
  - "Git 3.0 plans to default new repositories to reftable. SHA-1 repositories you already have are not rewritten."
related_terms: ["content-addressable-storage", "monorepo", "cryptographic-agility"]
related_posts:
  - "/why-git-skipped-to-2-98/"
  - "/how-git-stores-data-internally/"
  - "/how-github-stores-and-serves-git-repositories/"
---
