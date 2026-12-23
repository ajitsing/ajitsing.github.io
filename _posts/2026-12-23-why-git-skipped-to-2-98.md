---
layout: post
seo: true
title: "Why Git Skipped to 2.98: Preparing Repos and CI/CD for Git 3.0"
subtitle: "What the version jump signals, which defaults change in Git 3.0, and how to find the scripts that will break"
date: 2026-12-23
categories: git
permalink: /why-git-skipped-to-2-98/
thumbnail-img: /assets/img/posts/git/git-2-98-git-3-thumb.png
share-img: /assets/img/posts/git/git-2-98-git-3-thumb.png
description: "Git jumped from 2.56 to 2.98 on purpose. See what Git 3.0 changes for new repos (SHA-256, reftable, main, Rust), what stays compatible, and how to get CI/CD pipelines ready."
keywords: "git 3.0, git 2.98, why git 2.98, git skipped to 2.98, git breaking changes, git sha-256, git sha256, sha-256 repository, git reftable, reftable, git default branch main, init.defaultBranch, safe.bareRepository, git rust required, prepare for git 3.0, git ci/cd, CI/CD pipeline, continuous integration, continuous delivery, GitHub Actions, GitLab CI/CD, Jenkins, DevOps, source code management, software supply chain security, monorepo, libgit2, git object id, git init object format, transfer.connectivityCheck"
tags: ["git", "devops", "cicd", "version-control", "security"]
social-share: true
comments: true

quick-answer: "Git skipped from 2.56.1 to 2.98.0 on 21 December 2026 to warn that Git 3.0 is close. Git 2.98 is a normal feature release. Git 3.0, planned for spring 2027 alongside a 2.99.1 maintenance release, changes the defaults for **new** repositories: SHA-256 object ids, reftable ref storage, and `main` as the first branch. Building Git from source will require Rust, and Git will ignore a bare repository unless you point at it with `--git-dir` or `GIT_DIR`. Repositories you already have keep SHA-1, the files ref backend, and their current branch name. There is no in-place conversion."

key-takeaways:
  - "The missing versions are intentional. After 2.56.1 the next feature release is 2.98.0, then 2.99.0, then a bugfix pair: 3.0.0 with the new defaults and 2.99.1 without them."
  - "Git 3.0 does not rewrite existing repositories. git clone of a SHA-1 repo stays SHA-1. git init is what changes."
  - "A SHA-256 object id is 64 hex characters, not 40. Any CI/CD check, database column, or regex that assumes 40 characters will fail on a new repository."
  - "Reftable stores refs in binary tables. Scripts that cat .git/refs or packed-refs break. Use git rev-parse, git for-each-ref, and git update-ref."
  - "SHA-1 and SHA-256 repositories still cannot push to each other. GitHub's SHA-256 support is a public preview for new repos only. Do not flip your laptop's default hash until the forge you push to accepts it."
  - "Install Git 2.98 for the bugfixes, especially shallow fetches against a shared alternate object store. Opt in to transfer.connectivityCheck=auto only after you measure it on your monorepo."

faq:
  - question: "Why did Git skip from 2.56 to 2.98?"
    answer: "The project skipped those numbers on purpose so the version itself would signal that Git 3.0 is near. Git 2.98.0, released 21 December 2026, is a normal feature release. The plan published with that release is one more feature release, 2.99.0, then a bugfix release shipped two ways: 3.0.0 turns on the new defaults, and 2.99.1 carries the same fixes while keeping the old defaults. The Git project's BreakingChanges manual still says the date is not fixed. GitHub and GitLab describe the current target as spring 2027."
  - question: "Will Git 3.0 break my existing repositories?"
    answer: "No. The hash algorithm, the ref storage format, and the current branch name are properties of a repository, not of the Git binary. Cloning or fetching a SHA-1 repository with Git 3.0 still gives you a SHA-1 repository. The new defaults apply when Git creates a repository. The BreakingChanges document says there is no plan to remove the SHA-1 object format."
  - question: "Do I need to migrate my repos from SHA-1 to SHA-256?"
    answer: "Not for Git 3.0. There is no supported in-place conversion, and git-init's documentation says SHA-1 and SHA-256 repositories cannot exchange objects today. Stay on SHA-1 for repositories that already exist, especially ones other people clone. Use a SHA-256 repository only when you create something new and every forge, library, and script in that path accepts 64 character object ids."
  - question: "What is reftable in Git?"
    answer: "Reftable is a binary format for branches, tags, and other refs. It replaces loose files under .git/refs plus the packed-refs text file. Lookups stay fast at hundreds of thousands of refs, deletes do not rewrite every name, and a batch of updates can land atomically. Git 2.45 added it as an option. Git 3.0 is set to make it the default for new repositories. Read refs through Git commands, not by opening files under .git."
  - question: "Does Git 3.0 require Rust to use Git?"
    answer: "Rust becomes mandatory to compile Git, not to run a packaged binary. If you install Git from Homebrew, apt, or a CI image that already ships a git binary, you do not install Rust yourself. Dockerfiles and build jobs that compile Git from source need a Rust toolchain. Git 2.55 already enables Rust by default and still lets you turn it off. Git 3.0 removes that off switch. The project says it may delay the requirement if the pain for Linux distributions is too high."
  - question: "Will Git 3.0 rename my master branch to main?"
    answer: "No. Existing repositories keep whatever branch they have. New repositories created by Git 3.0 start with main, which matches what GitHub and many other forges already do. Set init.defaultBranch now if you want that behavior before 3.0, and search your pipelines for a hardcoded master on jobs that create a fresh repository."
  - question: "How can I test Git 3.0 behavior before it ships?"
    answer: "On Git 2.98, create a drill repository with git init --object-format=sha256 --ref-storage-format=reftable --initial-branch=main and point your scripts at it. That exercises the storage changes without changing Git's defaults. To also exercise removed commands and safe.bareRepository=explicit, build Git from source with make WITH_BREAKING_CHANGES=YesPlease or meson setup -Dbreaking_changes=true. Do not set init.defaultObjectFormat=sha256 globally until the remote you push to accepts SHA-256."
  - question: "Should I upgrade to Git 2.98 now?"
    answer: "Yes for normal installs. It is a feature release on the current defaults, with 707 non-merge commits. The upgrade fixes a severe slowdown in shallow fetches that use a shared object store, restores the documented reflog expiry times, and fixes a reftable crash that could make a repository look empty. The faster connectivity check is opt-in and stays off unless you set transfer.connectivityCheck."

citations:
  - name: "Highlights from Git 2.98"
    url: "https://blog.github.com/open-source/git/highlights-from-git-2-98/"
    author: "Elijah Newren, GitHub Blog"
  - name: "What's new in Git 2.98.0?"
    url: "https://about.gitlab.com/blog/whats-new-in-git-2-98-0/"
    author: "Kaartic Sivaraam, GitLab"
  - name: "Git BreakingChanges documentation"
    url: "https://git-scm.com/docs/BreakingChanges"
    author: "Git project"
  - name: "Git 2.98.0 release notes"
    url: "https://github.com/git/git/blob/v2.98.0/Documentation/RelNotes/2.98.0.adoc"
    author: "Git project"
  - name: "Looking forward to Git 2.56 and 3.0"
    url: "https://lwn.net/Articles/1094575/"
    author: "Jonathan Corbet, LWN.net"
  - name: "SHA-256 Git repositories are now in public preview"
    url: "https://blog.github.com/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/"
    author: "GitHub"
  - name: "libgit2 v2.0.0 release"
    url: "https://github.com/libgit2/libgit2/releases/tag/v2.0.0"
    author: "libgit2"
  - name: "Notes from the Git Contributor Summit 2026"
    url: "https://lore.kernel.org/git/summit-2026.94e33e9ddf234334.02@ttaylorr.com/"
    author: "Git mailing list"
---

On 21 December 2026 the Git project shipped version 2.98.0. The maintenance release before it was 2.56.1. The numbers in between were left unused on purpose.

The jump is a flare. Git 3.0 will be the first release that deliberately breaks compatibility since Git 2.0 in May 2014. The maintainers want every CI image, every script that slices a commit id, and every tool that opens `.git/refs` as a folder of text files to notice before the defaults move.

Here is the failure that shows up first. A continuous integration job creates a throwaway repository, commits a generated file, and a later step accepts the commit id only when it matches 40 hex characters. On Git 2.98 that job stays green, because `git init` still writes a SHA-1 repository. On Git 3.0 the same command writes a SHA-256 id. It is 64 characters long. The check fails. The application under test did not change. The shape of a brand new repository did.

Existing repositories keep the hash, the ref storage, and the branch name they already have. This post is the map for the rest: why the version skipped, what Git 3.0 actually flips, which CI/CD assumptions break, and a drill you can run on 2.98 this week.

{% include glossary-callout.html terms="reftable,content-addressable-storage,cryptographic-agility,monorepo" %}

## <i class="fas fa-code-branch"></i> Why the Version Number Jumped

Git's own [BreakingChanges manual](https://git-scm.com/docs/BreakingChanges){:target="_blank" rel="noopener"} is blunt about history. The project tries hard not to break old repositories in a minor release. Over twenty years, a backlog builds up anyway: defaults that no longer match the world, designs that have a better replacement, and commands nobody can defend. Those changes wait for a breaking version. There have been two of them. Git 1.6.0 shipped in August 2008. Git 2.0 shipped in May 2014.

In September 2026, maintainer Junio Hamano asked the list what the release after 2.56 should be called. Ship 3.0 and finish the year, or put out one more 2.x line so forges and libraries could catch up? [LWN's write-up of that thread](https://lwn.net/Articles/1094575/){:target="_blank" rel="noopener"} is the best short account of the argument. SHA-256 was ready inside Git. GitLab and Forgejo could already host it. GitHub could not, yet, and a Git that created repositories GitHub would reject was a real problem. Reftable had the same shape of risk for any tool that reads refs off disk. Rust, as a required compiler, was the other reason a platform might refuse the upgrade.

The decision landed between "ship 3.0 now" and "keep pretending it is far away." After 2.56.1, the next feature release would be 2.98.0. The skipped numbers are the signal. The [2.98.0 release notes](https://github.com/git/git/blob/v2.98.0/Documentation/RelNotes/2.98.0.adoc){:target="_blank" rel="noopener"} call it the release that sits two steps before Git 3.0, which the notes still describe as having been vaporware for a long time.

The schedule published with the release, in both the [GitHub highlights](https://blog.github.com/open-source/git/highlights-from-git-2-98/){:target="_blank" rel="noopener"} and [GitLab's 2.98 post](https://about.gitlab.com/blog/whats-new-in-git-2-98-0/){:target="_blank" rel="noopener"}, looks like this:

```mermaid
flowchart LR
    A["fa:fa-history <b>2.56.1</b><br/>last 2.5x maintenance"]
    B["fa:fa-code-branch <b>2.98.0</b><br/>21 Dec 2026<br/>feature release"]
    C["fa:fa-wrench <b>2.99.0</b><br/>next feature release"]
    D["fa:fa-shield-alt <b>2.99.1</b><br/>same fixes<br/>old defaults"]
    E["fa:fa-rocket <b>3.0.0</b><br/>same fixes<br/>new defaults"]

    A --> B --> C
    C --> D
    C --> E

    classDef past fill:#e2e8f0,stroke:#334155,stroke-width:2px,color:#0f172a
    classDef now fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef next fill:#cffafe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef lts fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef major fill:#ffedd5,stroke:#f57c00,stroke-width:2px,color:#0f172a
    class A past
    class B now
    class C next
    class D lts
    class E major
```

{% include ads/in-article.html %}

Read the arrows as a plan, not a promise. BreakingChanges still says Git 3.0 has no planned date. GitHub's 2.98 post says the timing is hardening and is not set in stone. GitLab's post puts 2.99.1 and 3.0 together in spring 2027, differing only in whether the breaking defaults are on, and says the 2.99.x line is the long-term support candidate. How long that support lasts is still being discussed on the list. The floor already written into BreakingChanges is important bug fixes for at least four release cycles and security fixes for six, after which distributors can keep the branch alive themselves.

Two practical consequences follow.

If you package Git, or you pin a Git binary inside a CI/CD image, 2.99.1 is the version to sit on when you are not ready for the new defaults. It gets the bugfixes. It does not change what `git init` creates.

If you maintain a tool that parses object ids or reads refs from disk, 2.98 is the moment to start the drill. Waiting for the 3.0 tarball means finding the bug on the day your base image moves.

## <i class="fas fa-exclamation-triangle"></i> What Git 3.0 Changes, and What It Leaves Alone

The sentence to tape above the build dashboard: **Git 3.0 changes repositories it creates. It does not convert repositories it clones.**

`git clone`, `git fetch`, and `git pull` of a SHA-1 repository still produce a SHA-1 repository. The branch you are on stays the branch you are on. A files-backend repo stays a files-backend repo. The [BreakingChanges list](https://git-scm.com/docs/BreakingChanges){:target="_blank" rel="noopener"} is explicit that the SHA-1 object format is not being removed.

Three of those defaults show up in the diagram: the hash, the ref storage, and the first branch name. Two other changes sit beside them. Rust only affects people who compile Git. `safe.bareRepository` changes which bare repositories Git will discover by walking up a directory. Both come after the storage changes that break scripts.

```mermaid
flowchart TB
    Init["fa:fa-terminal <b>git init</b><br/>on Git 3.0"]
    Repo["fa:fa-database <b>New repository</b><br/>SHA-256 object ids<br/>reftable refs<br/>first branch: main"]
    Id["fa:fa-hashtag <b>Id check</b><br/>script allows<br/>only 40 hex chars"]
    Disk["fa:fa-folder-open <b>Ref reader</b><br/>opens .git/refs<br/>or packed-refs"]
    Remote["fa:fa-server <b>Remote</b><br/>forge or library<br/>speaks SHA-1 only"]

    Init --> Repo
    Repo --> Id
    Repo --> Disk
    Repo --> Remote

    classDef src fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef repo fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef risk fill:#ffedd5,stroke:#f57c00,stroke-width:2px,color:#0f172a
    class Init src
    class Repo repo
    class Id,Disk,Remote risk
```

{% include ads/in-article.html %}

A normal `git push` to your existing GitHub repository does not walk into those orange boxes. A job that runs `git init`, a cookiecutter template, a test fixture, a developer laptop on the new binary, or a "create repository" API call does.

Removed commands are a separate, smaller list. They have replacements that already ship in current Git.

## <i class="fas fa-fingerprint"></i> SHA-256 Object Ids and the 40 Character Assumption

Git names every blob, tree, and commit by a hash of its contents. That is [content-addressable storage](/how-git-stores-data-internally/){:target="_blank" rel="noopener"}: the address is the data, identical bytes are stored once, and a flipped bit produces a different name. The [object model walk-through](/how-git-stores-data-internally/){:target="_blank" rel="noopener"} shows the four object types. The hash function is the part Git 3.0 swaps for new repositories.

SHA-1 has been the name of those objects since 2005. Git's BreakingChanges page lists why the default is moving, and it is worth reading the attacks in their words rather than as folklore:

- 2011: NIST deprecates SHA-1 for new work. Git cites FIPS 140-2 and similar certifications as the practical pressure.
- 2015: The SHAppening, a practical attack at 2^57 operations.
- 2017: [SHAttered](https://shattered.io/){:target="_blank" rel="noopener"}, two different PDFs with the same SHA-1, at 2^63 operations.
- 2019 and 2020: chosen-prefix attacks (birthday near-collision, then Shambles) that make a collision look even more like something an attacker could aim.

Git already defends the repository you have. The default SHA-1 implementation detects the SHAttered pattern. BreakingChanges is clear that this is a preparation, not a claim that every existing repo is on fire. It is also clear that more attacks will show up, and that hardware keeps getting cheaper. New repositories should not start life on a hash the standards bodies already walked away from.

You can create one today:

```bash
git init --object-format=sha256 /tmp/sha256-demo
git -C /tmp/sha256-demo rev-parse --show-object-format
# sha256
```

The choice is stored in the repository config as `extensions.objectFormat`. [git-init](https://git-scm.com/docs/git-init){:target="_blank" rel="noopener"} still documents two limits that matter more than the flag itself.

There is no interoperability between a SHA-1 repository and a SHA-256 repository. A push from one to the other is rejected. You cannot change the hash of a repository after it is created. The same page now says Git only expects compatible changes from here, and that a SHA-256 repository created with current Git should stay readable in the future without data loss. An experiment on a new repository is safe. A conversion of an old one is a different project, and Git does not ship that conversion.

### Where the 40 character assumption hides

SHA-1 ids are 40 hex characters. SHA-256 ids are 64. Anything that learned the first number by example will fail on the second. Search your CI/CD pipeline, your deployment scripts, and the service that stores build metadata.

- A regular expression like `[0-9a-f]{40}` or `[0-9a-fA-F]{40}`.
- `substr`, `slice`, or `cut` that keeps 40 characters and drops the rest. A 64 character id silently becomes the wrong id, which is worse than a crash.
- A database column declared `char(40)` or `varchar(40)`. Use `text`, or at least `varchar(64)`, and treat the value as an opaque string.
- A test fixture that hardcodes a 40 character fake sha.
- Code that abbreviates with `id[0:7]` and then looks that prefix up. Ask Git for a unique short name with `git rev-parse --short` instead of slicing.

GitHub's own [changelog for the SHA-256 public preview](https://blog.github.com/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/){:target="_blank" rel="noopener"}, posted 3 December 2026, tells API users the same thing: webhooks and REST payloads will carry 64 character ids, and you need Git 2.30 or newer to clone them. The preview covers github.com and GitHub Enterprise Cloud with data residency. You pick the hash when you create the repository. You cannot switch later. Repositories that already exist stay on SHA-1. The `gh` CLI learned `--hash-algorithm` in the same month, because it too had a 40 character assumption in its commit parser.

That preview is the end of the "GitHub will not take these repos" blocker that froze the 3.0 discussion in September. It is a preview, not a statement that every GitHub feature, every GitHub Actions marketplace action, and every third party integration has been retested. Read the compatibility list on that changelog before you create a SHA-256 repo you need other people to clone.

The rest of the forge map, as of this writing:

- GitLab has offered SHA-256 repositories since 2024. By the October 2026 [contributor summit](https://lore.kernel.org/git/summit-2026.94e33e9ddf234334.02@ttaylorr.com/){:target="_blank" rel="noopener"}, that support was described as public and non-experimental, which matches how often GitLab engineers show up in the upstream patches. LWN recorded the 2024 date.
- [libgit2 2.0.0](https://github.com/libgit2/libgit2/releases/tag/v2.0.0){:target="_blank" rel="noopener"}, tagged 19 December 2026, builds SHA-256 support in by default and adds reftable. The default for a new libgit2 repository is still SHA-1, and the default ref backend is still the files backend. If your code fills a `git_oid` by hand, the extra 12 bytes past a SHA-1 id must be zeros. Language bindings (pygit2, rugged, libgit2sharp, and whatever your editor shells out through) need a release that picked up libgit2 2.0 before they can open these repos.
- At that same October summit, participants said JGit still had no SHA-256 support and that Google would not fund the work, and one participant said Bitbucket did not look likely to add it. That is a mailing-list snapshot, not a vendor announcement. Eclipse is built on JGit, and some Jenkins Git integrations are too. If those tools sit on your path, check the current JGit tracker before you create a SHA-256 remote and expect them to clone it.

This is also a small lesson in [cryptographic agility](/glossary/cryptographic-agility/){:target="_blank" rel="noopener"}. The algorithm has to travel with the data. Git does that with `extensions.objectFormat` and with the hash name in the network handshake. Your build database should do the same: store the hash algorithm next to the commit id, instead of assuming every id in the table was born as SHA-1.

Leaving production history on SHA-1 is a reasonable choice. Rewriting it to "get ready for 3.0" is not. Signed tags, deployment records, and every link that points at a commit would change, and you would end up with a repository that cannot push back to the original remote.

## <i class="fas fa-database"></i> Reftable, and Scripts That Open .git/refs

A branch is a name that points at a commit. For most of Git's life that name was a file. `.git/refs/heads/main` contained one line, the object id, and `.git/packed-refs` was the compacted form of many of those lines. [How GitHub stores repositories](/how-github-stores-and-serves-git-repositories/){:target="_blank" rel="noopener"} shows where that design runs out: loose refs become a blizzard of tiny files, and packed-refs becomes a text file rewritten on every delete.

[Reftable](/glossary/reftable/){:target="_blank" rel="noopener"} is the replacement Git 2.45 made available and Git 3.0 intends to default on for new repositories. It is a binary, prefix-compressed table. Names that share a long prefix share those bytes on disk. Lookup is a binary search. A delete writes a tombstone instead of rewriting every other ref. Several ref updates in one transaction land together, so a reader does not observe a half-applied push. The [JGit design notes](https://eclipse.googlesource.com/jgit/jgit/+/master/Documentation/technical/reftable.md){:target="_blank" rel="noopener"} use Android's roughly 866,000 refs as the measurement: storage dropped to about 60 percent of packed-refs, and a lookup dropped from 410 milliseconds to 34 microseconds. A [monorepo](/how-google-manages-its-monorepo/){:target="_blank" rel="noopener"} that pushes a ref per pull request or per CI build is the workload this format was built for.

Two quieter bugs go away because ref names stop being filesystem paths.

On Windows, and on the default macOS volume, the disk cannot hold two files whose names differ only by case. `refs/heads/Feature` and `refs/heads/feature` are the same path. Reftable stores the name as a record, so both can exist. macOS also normalizes some Unicode filenames. Two refs that are different Unicode sequences and the same path on disk collide in the files backend and coexist in reftable. If a script on a Mac assumed the filesystem would collapse those names, a reftable repository will surprise it. That surprise is the correct behavior. The files backend was the bug.

Try the format the same way you try the hash:

```bash
git init --ref-storage-format=reftable /tmp/reftable-demo
git -C /tmp/reftable-demo rev-parse --show-ref-storage-format
# reftable
```

Git 2.98 renamed the flag. `--ref-format` and `init.defaultRefFormat` still work, as aliases of `--ref-storage-format` and `init.defaultRefStorageFormat`. The old names sat too close to `--object-format`, which picks a hash, not a storage layout. The config key inside the repository is `extensions.refStorage`.

The rule for every script, GitHub Action, GitLab CI job, and Jenkins shared library: **do not parse `.git/refs`, `.git/packed-refs`, or `.git/reftable` yourself.** Those paths are Git's private files. The stable interface is the command line.

```bash
git rev-parse --verify refs/heads/main
git for-each-ref --format='%(objectname) %(refname)' refs/heads
git update-ref refs/heads/main "$NEW"
```

`%(objectname)` prints the full id in whatever hash the repository uses. Your format string does not need to know whether that is 40 or 64 characters.

Git 2.98 also fixed a durability bug you will care about once reftable is common. If `core.fsync` included references, Git synced a new table to disk and wrote the footer afterwards. A crash in that window published a table with no footer. Git then behaved as if the repository had no refs, and a following `git gc --prune=now` could delete every object. [The 2.98 highlights](https://blog.github.com/open-source/git/highlights-from-git-2-98/){:target="_blank" rel="noopener"} describe the repair: write the footer, then sync. One more reason to run 2.98 before you make reftable a default anywhere you control.

## <i class="fas fa-shield-alt"></i> main, Bare Repos, Rust, and the Commands That Leave

The storage changes are the ones that break quiet assumptions. The rest of the Git 3.0 list is shorter, and most of it has a replacement that already exists.

### The first branch is main

New repositories get `main`. Git has been warning about this since late 2020, and the [Git config guide](/git-config-guide/){:target="_blank" rel="noopener"} already shows the switch:

```bash
git config --global init.defaultBranch main
```

Your current repositories are left alone. What breaks is a pipeline that creates a repo and then checks out `master`, or a tutorial script that does `git push origin master` against a fresh init. Search for `master` in the jobs that run `git init`, not in the history of repos that have used that name for a decade. [Git Flow versus GitHub Flow](/git-flow-vs-github-flow/){:target="_blank" rel="noopener"} is a branching policy. This default is only the name of the first branch Git creates.

### Bare repositories have to be named

`safe.bareRepository` moves from `all` to `explicit`.

The attack is mundane, which is why it works. Someone convinces you to clone a project. Inside that project sits a bare repository you did not notice, and its hooks are malicious. You `cd` into the subdirectory. You do not have to run Git yourself. A shell prompt that shows the branch runs `git status` in the background. Git walks up the tree, finds the bare repo, and runs the hook. BreakingChanges traces this to the introduction of the setting in 2022, when the default stayed `all` so old setups would keep working.

`explicit` means Git refuses a bare repository discovered by that walk. These still work:

- A normal repository with a `.git` directory, including submodules and linked worktrees.
- A bare repository you named with `--git-dir` or `GIT_DIR`.

Central CI servers that host bare repos and always pass `--git-dir` are already in the second group. The setups that break are scripts that `cd` into a bare repo and expect Git to notice. If that is you, the documented escape is:

```bash
git config --global safe.bareRepository all
```

Try `explicit` on a laptop before you need it. The new default is a software supply chain control: Git stops treating "a directory I wandered into" as permission to run that directory's hooks. For a CI runner that checks out untrusted pull requests, that is the behavior you want.

### Rust is a build dependency, not a user dependency

Git has been carrying optional Rust since 2.49. BreakingChanges spells out the ramp.

1. Git 2.52: Meson auto-detects Rust, the Makefile leaves it off, so the project can sort out the build.
2. Git 2.55: both build systems turn Rust on. A machine without `rustc` fails the build unless you pass the flag that disables it.
3. Git 3.0: that flag goes away. Rust is required to compile Git.

Installing Git from a distribution package does not change. Homebrew, apt, and the Git that ships in a GitHub Actions runner image are binaries someone else compiled. The people who feel this are:

- Dockerfiles that `git clone` the Git source and run `make`.
- Linux distributions and appliance builders, who have to ship a Rust toolchain on the build host.
- Any platform that does not have a working Rust compiler. The project has said it will look at that pain before the cutoff, and that it may delay the requirement if downstream distributions cannot absorb it. Do not bet a release plan on the delay. Put a Rust toolchain on the image that compiles Git, and time a 2.55 or 2.98 source build now.

You can preview the whole bundle, storage defaults plus removals plus the bare-repo default, by compiling with the breaking-changes switch GitLab quotes from the project:

```bash
make WITH_BREAKING_CHANGES=YesPlease
# or
meson setup -Dbreaking_changes=true build
```

Most application teams should run the `git init` drill in the next section first. Build Git from source when you own the binary.

### What is actually deleted

These have been deprecated for years. The replacements are already in every Git you are likely to have installed.

| Removed in Git 3.0 | What to run instead |
| --- | --- |
| Grafts in `info/grafts` | `git replace`. Grafts were local-only and produced confusing fetches. |
| `git whatchanged` | `git log --raw`. The old command already errors unless you pass `--i-still-use-this`. |
| `git pack-redundant` | Let `git gc` and `git repack` manage packs. The command has been erroring without `--i-still-use-this` since 2023. |
| URL shorthands in `.git/branches` and `.git/remotes` | Remotes in config, which replaced those directories in 2005 and 2011. |
| `git name-rev --stdin` | `git name-rev --annotate-stdin`. `--stdin` has been hidden since Git 2.40. |
| `core.commentString=auto` | Set the comment string you actually want. |
| `core.preferSymlinkRefs=true` | Text symrefs, the default since 2006. Git will still read an old symlink ref. It will stop writing new ones. |

`git checkout` stays. So do `git switch` and `git restore`. The project looked at retiring checkout, saw how widely it is still used, and wrote down that all three commands remain. If a blog tells you Git 3.0 deletes `git checkout`, that blog is wrong.

## <i class="fas fa-tachometer-alt"></i> What You Get by Installing 2.98 Now

Git 3.0 is the reason the version number jumped. Git 2.98 is still a feature release you can install because it makes large repositories and shared CI clones less painful. The defaults do not change. 707 non-merge commits, 161 people, in the [GitHub tally](https://blog.github.com/open-source/git/highlights-from-git-2-98/){:target="_blank" rel="noopener"}.

### Shallow fetches against a shared object store

CI systems save disk by pointing many jobs at one clone. `git clone --reference` and `git clone --shared` record that other repository in `objects/info/alternates`, and Git reads objects from there instead of copying them.

A shallow fetch is supposed to be cheap. `git fetch --depth=1` downloads a small pack and then checks that the objects it needs are present. For years, the way Git cleared its "stop here" list also turned the alternate's refs into starting points, so the check walked the entire shared history. Igor Wiedler at GitLab hit this on CI runners. With a 7 million object alternate, the empty pack arrived in under a second and the connectivity check then ran for 227 seconds. The 2.98 fix finishes that check immediately. Git also ignores refs from an alternate that is itself shallow or grafted, because the history behind those refs may be missing. Before the fix, the fetch could succeed and a later `git log` died with "Could not read."

If your continuous integration jobs use a reference clone and a depth limit, upgrading the Git on the runner is the whole remediation. There is no new config to remember.

### A faster connectivity check, if you opt in

Every push and fetch proves the new history is complete. The historical check behaves like `git rev-list --objects` over the new tips, and to learn what it can skip it reads the trees of the commits it already has. In a repository of hundreds of thousands of files, a one-commit push that touches two files still reads every directory of the parent commit. Cost follows the size of the repo, not the size of the push.

Git 2.98 adds `transfer.connectivityCheck`, from Kristofer Karlsson. `incremental` walks the incoming commits from oldest to newest and compares each top-level tree with its parents, descending only where the object id differs. An unchanged directory costs one comparison. `auto` uses that path for up to 1,000 incoming commits (or `auto=<n>` if you pick another cutoff) and falls back to the full walk otherwise. Clones, pushes into an empty repository, and fetches that set a new shallow boundary always take the full walk.

The default remains `full`. On a synthetic repository with 200,000 files in 200 directories, a one-file push took 68 to 72 ms with the full check and 19 to 20 ms with the incremental check, measured by the project on 2.98.0-rc1. GitHub has already deployed `auto` on its own servers. Across eleven large monorepos, CPU time in the check fell by 68 to 98 percent, and the median time spent handling a push dropped by 1.5 to 3.3 seconds on several of them. Across GitHub as a whole, the 95th percentile check time fell from 147 ms to 58 ms.

Those numbers come from GitHub's production shape and from a synthetic tree built to favor the new check. A push of thousands of commits can go the other way, which is why `auto` exists and why the default did not move. If you operate a monorepo remote, set `transfer.connectivityCheck=auto` on a staging replica, compare push latency, and keep the old mode if the batch size is large. Application CI that pushes one commit at a time to GitHub is already on the path GitHub turned on. You do not need this setting on the laptop.

### Three smaller fixes worth knowing

Reflog expiry was swapped. Since Git 2.50 the 90 day default for reachable reflog entries and the 30 day default for unreachable ones were accidentally reversed, so `git gc` could drop reflog entries for commits you can still reach after 30 days. Git 2.98 puts the documented numbers back. If you set `gc.reflogExpire` and `gc.reflogExpireUnreachable` yourself, you were never affected. If a deploy script depends on the reflog to recover a bad reset, this is the bug that made that recovery shorter than the manual says.

`git blame` reads `.git-blame-ignore-revs` from the work tree with no extra config. GitHub's blame view has honored that file since 2022. The file must contain full object ids. One abbreviated line makes ordinary `git blame` fail until you fix the file or pass `--no-ignore-revs-file`.

`git log --follow` is fast again. Git 2.56 tracked a rename separately through each parent of a merge, and on linux.git a single `git log --stat --follow` went from roughly half a minute to several minutes. Plain `--follow` in 2.98 behaves as it did before 2.56. The thorough version is opt-in: `--follow=merges` or `log.follow=merges`.

Two naming tools help the drill in the next section. `git ls-remote --show-object-format` reports the hash of a remote even when that remote has no refs yet, which is exactly the empty repository a "create project" API hands you. And `hook.<event>.enabled false` now disables both configured hooks and a script sitting in the hooks directory. CI that needs a one-shot bypass of `pre-commit` can set `hook.pre-commit.enabled` to false in that repository instead of pointing `core.hooksPath` at `/dev/null` and silencing every hook at once.

Git 2.98 also lets a repository record an object storage backend in `extensions.objectStorage`. Git itself only ships the `files` backend, the loose objects and packfiles you already have, with an optional path so those files can live outside `.git/objects`. GitLab's post is honest that the extension is experimental and should not be used in production, and that changing it after objects exist makes those objects unreachable. The useful part for tool authors: Git will refuse a backend it does not understand instead of misreading the directory. Do not add a new hard dependency on the classic `.git/objects` layout in code you expect to keep for ten years. Do not migrate a repository onto the experimental path to get ahead of Git 3.0. Git 3.0's default object store is still files.

## <i class="fas fa-clipboard-check"></i> A Drill You Can Run This Week

Do this on Git 2.98. You do not need a special build to find the script bugs.

**1. Ask every repository what it already is.** Clone does not convert anything. Confirm that before anyone "upgrades" a repo.

```bash
git rev-parse --show-object-format
git rev-parse --show-ref-storage-format
```

You want to see `sha1` and `files` on the repositories you ship today. Write both values down next to the repo in your service catalog. When a new repo shows `sha256` or `reftable`, that should be a decision, not a surprise from a laptop that moved first.

**2. Build one throwaway repository in the Git 3.0 shape, and run the pipeline against it.**

```bash
rm -rf /tmp/git3-drill
git init \
  --object-format=sha256 \
  --ref-storage-format=reftable \
  --initial-branch=main \
  /tmp/git3-drill

git -C /tmp/git3-drill commit --allow-empty -m "drill"
git -C /tmp/git3-drill rev-parse HEAD
git -C /tmp/git3-drill for-each-ref
```

Point the job that reads the commit id, updates a deploy record, or parses refs at `/tmp/git3-drill`. Fix what breaks. Then throw the directory away. A green run on this directory is the test that matters. A green run on your SHA-1 monorepo only proves the old shape still works, which Git 3.0 already promises.

**3. Search the places ids get stored.** In the application repo and in the CI/CD config:

```bash
git grep -n -E '[0-9a-fA-F]\{40\}|varchar\(40\)|char\(40\)' -- .github .gitlab-ci.yml '*Jenkinsfile'
```

Drop any path your repo does not have. `git grep` only searches tracked files, so also look in the service that writes the commit id into Postgres, MySQL, or a deployment manifest. GitHub Actions workflows, GitLab CI/CD YAML, and Jenkinsfiles are the three places that most often grew a 40 character check years ago and never got reread.

**4. Leave global defaults alone until the remote agrees.** This is the footgun:

```bash
# Do not set these globally yet.
git config --global init.defaultObjectFormat sha256
git config --global init.defaultRefStorageFormat reftable
```

Both keys are real, and both are the right eventual settings on a machine whose forges, libraries, and scripts have passed the drill. Set them on a single CI image that creates repositories you control, first. A developer laptop that starts creating SHA-256 repos will fail the push to any SHA-1 remote, and the error looks like a corrupt repository to anyone who has not seen it before.

`init.defaultBranch` is the one global setting you can turn on now. Forges already expect `main`, and it does not change the hash.

**5. Classify your Git binary.**

- Package or runner image: upgrade to 2.98 when your vendor ships it. No Rust work.
- Source build in a Docker image: add a Rust toolchain, compile 2.98, and try `WITH_BREAKING_CHANGES` in a branch of that Dockerfile so the failure is in CI and not in a Friday upgrade.
- JGit, libgit2, or a binding: match the library version to the repos you intend to open. libgit2 2.0.0 can read both formats. Older bindings cannot. JGit's SHA-256 gap, as discussed in October 2026, is the one to recheck before you depend on it.

**6. Decide what "new repository" means for your team.** Write it down in the same place you document source code management. A reasonable policy, until your forge preview is done and your libraries are current:

- Repositories that exist today stay SHA-1 and files, including the ones you mirror.
- Brand new repositories created by humans stay SHA-1 until you explicitly opt in.
- One non-production repository is created as SHA-256 plus reftable, and the CI/CD pipeline for it is the canary.
- Nobody rewrites history to change the hash.

That policy is boring. Boring is the point. Git 3.0's risk is a default quietly changing inside `git init`, and a written default is how you take the quiet part away.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

Back to the job that only accepts a 40 character commit id. On the day the CI image moves to Git 3.0, that job fails on the first repository it creates, and it keeps passing on every repository it clones. The version number jumped to 2.98 so you would see that split before the image move, not during it.

The work is local and specific. Upgrade to 2.98 for the shallow-fetch fix and the reflog fix. Run `git init` once with `--object-format=sha256` and `--ref-storage-format=reftable`, and aim your real scripts at that directory. Widen the column that stores a commit id. Stop reading `.git/refs` as text. Leave the global hash default off until the remote on the other side of `git push` can take the result.

Git 3.0 is a new factory setting for empty repositories. The repositories you already trust stay exactly as they are.

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [How Git Stores Data Internally](/how-git-stores-data-internally/){:target="_blank" rel="noopener"} explains blobs, trees, commits, and why the object id is a hash of the contents
- [How GitHub Stores and Serves Git Repositories](/how-github-stores-and-serves-git-repositories/){:target="_blank" rel="noopener"} shows where packed-refs and loose refs fall over, which is the problem reftable was built to fix
- [Git Config Guide](/git-config-guide/){:target="_blank" rel="noopener"} covers `init.defaultBranch` and the rest of the settings worth pinning before a Git upgrade
- [Git Cheat Sheet](/git-cheat-sheet/){:target="_blank" rel="noopener"} is the short command list, including the default branch setting
- [Git Flow vs GitHub Flow](/git-flow-vs-github-flow/){:target="_blank" rel="noopener"} is the branching policy conversation, separate from which name Git picks for a brand new repository
- [Git Command Line Basics](/git-command-line-basics/){:target="_blank" rel="noopener"} if the drill commands are the first time you have looked under `git init`

*Further reading: Elijah Newren's [Highlights from Git 2.98](https://blog.github.com/open-source/git/highlights-from-git-2-98/){:target="_blank" rel="noopener"}, GitLab's [What's new in Git 2.98.0?](https://about.gitlab.com/blog/whats-new-in-git-2-98-0/){:target="_blank" rel="noopener"}, the [BreakingChanges manual](https://git-scm.com/docs/BreakingChanges){:target="_blank" rel="noopener"}, the [2.98.0 release notes](https://github.com/git/git/blob/v2.98.0/Documentation/RelNotes/2.98.0.adoc){:target="_blank" rel="noopener"}, Jonathan Corbet's [LWN report](https://lwn.net/Articles/1094575/){:target="_blank" rel="noopener"}, GitHub's [SHA-256 public preview changelog](https://blog.github.com/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/){:target="_blank" rel="noopener"}, the [libgit2 2.0.0 release](https://github.com/libgit2/libgit2/releases/tag/v2.0.0){:target="_blank" rel="noopener"}, the October 2026 [contributor summit notes on Git 3.0](https://lore.kernel.org/git/summit-2026.94e33e9ddf234334.02@ttaylorr.com/){:target="_blank" rel="noopener"}, the [hash function transition doc](https://git-scm.com/docs/hash-function-transition){:target="_blank" rel="noopener"}, and the [reftable format notes](https://github.com/git/git/blob/v2.98.0/Documentation/technical/reftable.adoc){:target="_blank" rel="noopener"}.*
