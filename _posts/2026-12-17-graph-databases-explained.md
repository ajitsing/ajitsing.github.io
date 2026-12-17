---
layout: post
seo: true
title: "Graph Databases Explained: Neo4j, Cypher, and When to Use Them"
subtitle: "How nodes, relationships, and index-free adjacency make multi-hop queries fast, and when a graph database beats SQL"
date: 2026-12-17
categories: database
permalink: /graph-databases-explained/
thumbnail-img: /assets/img/posts/database/graph-databases-explained-thumb.png
share-img: /assets/img/posts/database/graph-databases-explained-thumb.png
description: "Graph databases explained in plain language. Learn how nodes, relationships, Cypher, and index-free adjacency work, how Neo4j compares to SQL joins, and when to use one."
keywords: "graph database, graph databases explained, what is a graph database, graph database vs relational database, Neo4j, Cypher query language, property graph, RDF triple store, SPARQL, GQL graph query language, index-free adjacency, graph traversal, knowledge graph, GraphRAG, Amazon Neptune, ArangoDB, JanusGraph, Memgraph, TigerGraph, Apache AGE, graph database use cases, fraud detection graph database, recommendation engine, social network graph, SQL joins vs graph traversal, recursive CTE, multi hop queries, NoSQL database types, graph database performance, when to use a graph database, graph database examples, graph analytics, supernode problem"
tags: ["database", "graph-database", "neo4j", "system-design", "software-engineering"]
social-share: true
comments: true

quick-answer: "A **graph database** stores data as **nodes** (things) and **relationships** (the links between them), and treats those relationships as first class data. Because each node holds direct pointers to its neighbors (called **index-free adjacency**), the database can walk from one node to the next without a join or an index lookup. That makes multi-hop questions like friends of friends, fraud rings, and shortest paths fast, with cost that depends on how much of the graph you touch, not on the total size of the data. Use one when the connections are the point of your queries. Stick with PostgreSQL when your data is mostly rows you look up, filter, and aggregate."

key-takeaways:
  - "A graph database stores nodes, relationships, and properties. Relationships are stored as real objects, not computed at query time through joins."
  - "Index-free adjacency means each node points directly to its neighbors, so a traversal costs about the number of nodes it visits, not the size of the whole dataset."
  - "SQL handles one or two joins well. Past three or four hops, join based queries slow down sharply. A widely quoted Neo4j test saw a depth 4 query take about 1,543 seconds in MySQL and 1.4 seconds in Neo4j on 1 million users."
  - "Cypher is the most popular graph query language, and the ISO standard GQL (ISO/IEC 39075:2024) borrows heavily from it, so the skill carries over."
  - "Good fits are fraud detection, recommendations, social graphs, knowledge graphs for AI, identity and permissions, and network or dependency mapping."
  - "Graph databases are weak at bulk aggregation, simple key lookups, and horizontal sharding. Most teams run one next to PostgreSQL instead of replacing it."

faq:
  - question: "What is a graph database in simple terms?"
    answer: "A graph database is a database that stores data as a network. The things you care about, like people, accounts, or products, are nodes. The links between them, like FRIENDS_WITH, OWNS, or BOUGHT, are relationships, and both can carry properties such as a name or a date. You query it by describing a pattern of nodes and relationships, and the database walks the graph to find matches."
  - question: "What is the difference between a graph database and a relational database?"
    answer: "A relational database stores data in tables and connects rows at query time using joins on foreign keys. A graph database stores the connections directly, so each node points to its neighbors and a query follows those pointers. Relational databases are better for structured, tabular data and aggregation. Graph databases are better when your queries follow chains of relationships several hops deep."
  - question: "What is index free adjacency?"
    answer: "Index free adjacency means every node stores direct references to the relationships and nodes next to it, so moving from one node to its neighbor does not require a global index lookup or a join. Traversal cost then depends on the part of the graph you walk, not on the total number of nodes. It is the storage idea behind the speed of native graph databases like Neo4j."
  - question: "What is Cypher?"
    answer: "Cypher is a declarative query language for property graphs, created at Neo4j. You draw the pattern you want using ASCII art, for example (a:Person)-[:FRIENDS_WITH]->(b:Person), and the database finds every match. It is supported by Neo4j, Memgraph, and others through openCypher, and it strongly influenced GQL, the ISO standard graph query language."
  - question: "What is GQL?"
    answer: "GQL (Graph Query Language) is the ISO standard for querying property graphs, published as ISO/IEC 39075:2024. It is the first new ISO database language since SQL. GQL borrows much of its MATCH and RETURN style from Cypher, and Neo4j says its Cypher already supports most mandatory GQL features, so the two look very similar in practice."
  - question: "What is the difference between a property graph and RDF?"
    answer: "A property graph stores nodes and relationships that can each hold key value properties, and it is what Neo4j and most developer focused graph databases use. RDF stores everything as subject, predicate, object triples and is queried with SPARQL. RDF is common in semantic web and linked data projects, while property graphs are more common in application development."
  - question: "Is Neo4j better than PostgreSQL?"
    answer: "Neither is better in general. Neo4j is built for queries that follow relationships through many hops, such as fraud rings, recommendations, and shortest paths. PostgreSQL is a better general purpose database for transactions, reporting, and aggregation, and it can handle shallow graph queries with joins or recursive CTEs. Many teams keep PostgreSQL as the source of truth and add a graph database for the relationship heavy queries."
  - question: "Do graph databases scale horizontally?"
    answer: "They can, but it is harder than with key value or document stores. A graph has no natural partition key, so splitting it across machines cuts relationships between shards and turns some traversals into network calls. Vendors use read replicas, clustering, and graph aware partitioning. Highly connected nodes, called supernodes, make this worse. Plan for a graph that fits well on a few big machines before you plan for hundreds of shards."
  - question: "What are graph databases used for?"
    answer: "Common uses are fraud detection, recommendation engines, social networks, knowledge graphs, identity and access management, network and IT dependency mapping, supply chain tracking, and GraphRAG for AI applications. In each case the value comes from following relationships across several hops."

citations:
  - name: "Neo4j in Action, Chapter 1 (joins vs graph traversal experiment)"
    url: "https://livebook.manning.com/concept/graphs/graph-traversal"
    author: "Partner, Vukotic, Watt, Manning"
  - name: "GQL conformance, Cypher Manual"
    url: "https://neo4j.com/docs/cypher-manual/current/appendix/gql-conformance/"
    author: "Neo4j"
  - name: "TAO: Facebook's Distributed Data Store for the Social Graph"
    url: "https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson"
    author: "Bronson et al., USENIX ATC 2013"
  - name: "GraphRAG documentation"
    url: "https://microsoft.github.io/graphrag/"
    author: "Microsoft"
  - name: "RDF 1.1 Primer"
    url: "https://www.w3.org/TR/rdf11-primer/"
    author: "W3C"
  - name: "What is Amazon Neptune?"
    url: "https://docs.aws.amazon.com/neptune/latest/userguide/intro.html"
    author: "Amazon Web Services"
---

Picture a fraud analyst at a payments company. Four accounts were opened this week, each with a different name and a different email. Looks harmless. But two of them share a phone number, one of those phone numbers also appears on an account that was banned last month, and that banned account used the same device as a fifth account that just made a very large transfer.

That is a fraud ring, and the whole story lives in the connections, not in any single row. To find it in SQL you chain joins through accounts, phones, devices, and accounts again, and every extra hop makes the query slower and harder to read. A relationship that a human sees in two seconds on a whiteboard turns into a query nobody wants to maintain.

A **graph database** is built for exactly this shape of problem. This post explains what a graph database is, how it stores data, why walking relationships is cheap, how to query one with Cypher, and the real trade-offs. You will also see where it fits next to PostgreSQL, because the honest answer in most systems is "both". If you want the math behind it first, the [graph data structure guide](/data-structures/graph/){:target="_blank" rel="noopener"} covers nodes, edges, BFS, and DFS.

{% include glossary-callout.html terms="graph-database,index-free-adjacency,database-index,query-planner,sharding,acid" %}

## <i class="fas fa-question-circle"></i> What a Graph Database Actually Is

A [graph database](/glossary/graph-database/){:target="_blank" rel="noopener"} stores data as a network of **nodes** and **relationships**. The most common version is the **property graph model**, which has four building blocks:

- **Nodes** are the things: a person, an account, a product, a city.
- **Relationships** are the named, directed links between nodes: `FRIENDS_WITH`, `OWNS`, `PURCHASED`.
- **Properties** are key value pairs on nodes and on relationships: a `name`, a `since` date, a `quantity`.
- **Labels** group nodes into kinds, like `Person` or `Account`.

The key idea is that a relationship is **stored data**, not something computed later. In a relational database, the link between a customer and an order is a foreign key value that the engine matches up with a join every time you ask. In a graph database, the link is a physical object with its own type, direction, and properties, connected to both ends.

```mermaid
flowchart LR
    A["fa:fa-user Alice<br/>:Person"] -->|"FRIENDS_WITH<br/>since 2021"| B["fa:fa-user Bob<br/>:Person"]
    A -->|"OWNS"| C["fa:fa-credit-card Account 77<br/>:Account"]
    B -->|"OWNS"| D["fa:fa-credit-card Account 91<br/>:Account"]
    C -->|"USED_DEVICE"| E["fa:fa-mobile-alt Device X1<br/>:Device"]
    D -->|"USED_DEVICE"| E

    classDef person fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef acct fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a
    classDef dev fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a

    class A,B person
    class C,D acct
    class E dev
```

Look at that picture. Two accounts that belong to two different people both touched Device X1. You can see the connection with your eyes, and a graph database lets you ask for it the same way you drew it. That is the whole pitch: the model on the whiteboard and the model in the database are the same shape.

## <i class="fas fa-bomb"></i> Why Joins Struggle With Deep Relationships

SQL is very good at joining two or three tables. The trouble starts when the question is about **depth**: friends of friends of friends, or every account within four hops of a known bad one.

In a relational schema this means joining the same `friendships` table to itself again and again. Each hop is another join, and each join multiplies the number of intermediate rows the engine has to build, sort, and filter.

The best known demonstration comes from the book *Neo4j in Action*. The authors built a social network of **1,000,000 users with about 50 friends each** (roughly 50 million relationships) and asked for all friends reachable at a given depth. They compared MySQL with Neo4j:

| Depth | MySQL (joins) | Neo4j (traversal) | Users returned |
|---|---|---|---|
| 2 | 0.016 s | 0.010 s | ~2,500 |
| 3 | 30.267 s | 0.168 s | ~110,000 to 125,000 |
| 4 | 1,543.505 s | 1.359 s | ~600,000 |
| 5 | did not finish in an hour | 2.132 s | ~800,000 |

Two things stand out. At depth 2, the relational database is just fine, which matches what you already know about joins. At depth 4 and 5 it falls off a cliff while the graph engine keeps going.

A fair warning before you quote this number in a meeting. It comes from a book written by people in the Neo4j world, it used MySQL on a laptop, and it predates modern query planners and recursive CTEs. A well tuned PostgreSQL will do much better than that old MySQL run. Treat it as a picture of the **shape** of the problem (joins degrade with depth, traversals do not), not as a benchmark you can reproduce today.

## <i class="fas fa-bolt"></i> Index Free Adjacency: The Trick Behind the Speed

So why does the graph engine not slow down? The answer is [index free adjacency](/glossary/index-free-adjacency/){:target="_blank" rel="noopener"}.

In a native graph database, each node record holds direct references to its relationships, and each relationship holds direct references to the nodes at both ends. To get from Alice to her friends, the engine follows pointers. It does not search a global [index](/database-indexing-explained/){:target="_blank" rel="noopener"} to find "all rows where `user_id` equals Alice". It already has the address.

```mermaid
flowchart TB
    subgraph SQL["fa:fa-table Relational: join per hop"]
        direction TB
        S1["Look up Alice in the index"] --> S2["Join friendships<br/>to find friend ids"]
        S2 --> S3["Index lookup per friend,<br/>then join again for hop 2"]
        S3 --> S4["Cost grows with table size<br/>and intermediate rows"]
    end

    subgraph GR["fa:fa-project-diagram Graph: follow pointers"]
        direction TB
        G1["Start at the Alice node"] --> G2["Follow her relationship<br/>pointers to neighbors"]
        G2 --> G3["Follow their pointers<br/>for hop 2"]
        G3 --> G4["Cost grows with nodes<br/>actually visited"]
    end

    classDef sql fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef gr fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a

    class S1,S2,S3,S4 sql
    class G1,G2,G3,G4 gr
```

{% include ads/in-article.html %}

The consequence is the line from that benchmark worth remembering: **traversal cost depends on how much of the graph you touch, not on how big the graph is.** Going from 1,000 users to 1,000,000 users barely changed the Neo4j times for the same query, because the starting node still only has about 50 neighbors. The database never looks at the other 999,000 people.

A relational database can do something similar by being clever with indexes, and it does that well for one or two hops. But the work of matching ids through an index is still repeated at every hop. A graph database pays that cost once, when the relationship is written, and then reads it back for free.

Not every product that says "graph" works this way. Some graph databases are a graph layer on top of another storage engine, such as a key value store or a wide column store. They can still be useful, but they do not get the pointer chasing speed. When you evaluate one, ask whether it is a **native** graph store.

## <i class="fas fa-code"></i> Querying a Graph: Cypher by Example

The most popular graph query language is **Cypher**, created at Neo4j. Its idea is simple: you draw the pattern you want using ASCII art. Nodes go in round brackets, relationships go in square brackets with an arrow.

Create a few people and friendships:

```cypher
CREATE (alice:Person {name: 'Alice'})
CREATE (bob:Person {name: 'Bob'})
CREATE (carol:Person {name: 'Carol'})
CREATE (alice)-[:FRIENDS_WITH {since: 2021}]->(bob)
CREATE (bob)-[:FRIENDS_WITH {since: 2022}]->(carol)
```

Now ask for people Alice does not know yet but who are exactly two hops away (a classic "people you may know" query):

```cypher
MATCH (me:Person {name: 'Alice'})-[:FRIENDS_WITH*2]-(fof:Person)
WHERE fof <> me
  AND NOT (me)-[:FRIENDS_WITH]-(fof)
RETURN DISTINCT fof.name
```

Read it out loud and it makes sense: starting from Alice, follow two `FRIENDS_WITH` relationships in either direction, skip Alice and anyone she already knows, and return the names. The `*2` means "exactly two hops". Change it to `*1..4` and you get "between one and four hops" with no new joins and no rewrite.

Here is the fraud example from the opening, written as a pattern. Find accounts that share a device:

```cypher
MATCH (a:Account)-[:USED_DEVICE]->(d:Device)<-[:USED_DEVICE]-(b:Account)
WHERE a.id < b.id
RETURN a.id, b.id, d.id
```

And the shortest path between two people, a query that is painful in SQL:

```cypher
MATCH p = shortestPath(
  (a:Person {name: 'Alice'})-[:KNOWS*..6]-(b:Person {name: 'Zoe'})
)
RETURN p
```

For comparison, here is the same "friends within four hops" idea in PostgreSQL using a recursive CTE:

```sql
WITH RECURSIVE reach AS (
  SELECT friend_id, 1 AS depth
  FROM friendships
  WHERE user_id = 1
  UNION
  SELECT f.friend_id, r.depth + 1
  FROM reach r
  JOIN friendships f ON f.user_id = r.friend_id
  WHERE r.depth < 4
)
SELECT DISTINCT friend_id FROM reach;
```

That works, and for modest data it is a perfectly good answer. But notice how the intent is buried in plumbing. The Cypher version reads like the question. The SQL version reads like a procedure for answering it. Once you add conditions on relationship types, directions, and properties along the path, the gap gets wider.

### Cypher, openCypher, and GQL

You may see three names, so here is the short version. **Cypher** is Neo4j's language. **openCypher** is the open specification other vendors such as Memgraph implement. **GQL** is the ISO standard, published as **ISO/IEC 39075:2024**, and it is the first new ISO database language since SQL. GQL took most of its `MATCH ... RETURN` style from Cypher, and Neo4j's [GQL conformance page](https://neo4j.com/docs/cypher-manual/current/appendix/gql-conformance/){:target="_blank" rel="noopener"} says Cypher already supports most of the mandatory GQL features. So learning Cypher today is not wasted effort.

SQL itself also grew a graph feature, **SQL/PGQ**, which lets you run graph pattern queries over relational tables. Support in open source databases is still uneven. PostgreSQL's implementation was [reported to be reverted before PostgreSQL 19 shipped](https://bhavikmehta.dev/blog/postgres-19-sql-pgq-reverted-graphrag){:target="_blank" rel="noopener"}, so check the release notes of the version you run before you plan around it. For graph queries inside Postgres today, recursive CTEs or the Apache AGE extension are the practical options.

## <i class="fas fa-sitemap"></i> Property Graphs vs RDF Triple Stores

There are two main graph models, and people mix them up.

- **Property graph** (Neo4j, Memgraph, TigerGraph, and others): nodes and relationships both carry properties. You query it with Cypher, GQL, or Gremlin. It maps naturally to application data.
- **RDF** (Resource Description Framework): everything is a **triple** of subject, predicate, and object, like `Alice knows Bob`. You query it with **SPARQL**. It comes from the semantic web world and is common in linked data, life sciences, and publishing, where shared vocabularies matter.

For most application developers building a product, the property graph is the right starting point. Reach for RDF when you need to merge data from many organizations using standard vocabularies. Amazon Neptune supports both models, which is handy if you are not sure yet.

## <i class="fas fa-server"></i> The Main Graph Databases

The landscape is smaller than SQL, but there are real choices:

| System | Model and language | Notes |
|---|---|---|
| **Neo4j** | Property graph, Cypher | The most widely used native graph database, ACID transactions, large ecosystem |
| **Amazon Neptune** | Property graph and RDF, openCypher, Gremlin, SPARQL | Managed service on AWS, also used under Bedrock Knowledge Bases for GraphRAG |
| **Memgraph** | Property graph, Cypher | In memory engine aimed at real time workloads |
| **ArangoDB** | Multi model (graph, document, key value) | One engine for several shapes of data |
| **JanusGraph** | Property graph, Gremlin | Open source, sits on top of stores like Cassandra or HBase |
| **TigerGraph** | Property graph, GSQL | Built for large scale graph analytics |
| **Apache AGE** | Property graph, Cypher inside SQL | A PostgreSQL extension, so you keep Postgres |

One cautionary tale: **Kuzu**, an embedded graph database that was popular for local and AI projects, was archived by its company in October 2025. It is a reminder to check the health and funding of a younger database before you build on it.

## <i class="fas fa-lightbulb"></i> Where Graph Databases Shine

The pattern behind every good use case is the same: the value is in the **connections**, and the questions are several hops deep.

### Fraud detection

Fraud rings hide in shared attributes: a phone, an address, a device, a card. A graph makes shared attributes visible and lets you ask "which accounts are within three hops of a known bad account?" in one query. This is the example we opened with.

### Recommendations

"People who bought this also bought that" and "friends of friends who like the same band" are traversals. You walk from a user to items to other users to more items, and rank by how many paths you find.

### Social networks and feeds

Facebook describes its social graph with objects (nodes) and associations (typed, directed edges) in its [TAO paper](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson){:target="_blank" rel="noopener"}. A fair note here: TAO is a custom, geographically distributed store tuned for a fixed set of read heavy queries, and it explicitly favors availability over consistency. It proves the graph data model works at huge scale, but it is not a general purpose graph database. We looked at how Meta keeps that layer fresh in [how Meta achieves cache consistency](/meta-cache-consistency/){:target="_blank" rel="noopener"}.

### Knowledge graphs and GraphRAG

A knowledge graph connects entities (people, products, concepts) with typed relationships. In AI applications, **GraphRAG** uses this idea to improve retrieval. Microsoft's [GraphRAG](https://microsoft.github.io/graphrag/){:target="_blank" rel="noopener"} extracts entities and relationships from text with an LLM, groups them into communities, and writes summaries for each community, so a question about "the main themes across these documents" has something better to search than raw chunks. It pairs well with a [vector database](/vector-database-deep-dive/){:target="_blank" rel="noopener"}: vectors find text that is similar in meaning, and a graph follows the explicit links between facts. If you are building this kind of app, start with [building your first RAG application](/building-your-first-rag-application/){:target="_blank" rel="noopener"}.

### Identity, permissions, and dependencies

"Can this user read this file?" is a path question: user, to group, to folder, to file. The same shape fits network topology, microservice dependency maps, and supply chain tracing. Asking "what breaks if this service goes down?" is a traversal over `DEPENDS_ON` edges.

## <i class="fas fa-balance-scale"></i> The Trade-Offs You Need to Know

Graph databases are not a free upgrade. They give up some things to get fast traversals.

### Horizontal scaling is hard

A graph has no natural partition key. If you [shard](/glossary/sharding/){:target="_blank" rel="noopener"} it across machines, you cut relationships between shards, and a traversal that crosses a cut becomes a network call. Native graph databases tend to scale by running read replicas and fitting the graph on large machines, and they add clustering and graph aware partitioning on top. That is a very different story from a key value store that shards trivially. Plan for a graph that fits comfortably on a few big machines first.

### Supernodes

Some nodes are hugely connected: a celebrity with 50 million followers, a country node linked to every user, a shared default phone number. Traversing through one of these touches millions of relationships and can wreck a query. Model around them, or cap and filter the expansion.

### Weak at aggregation and scans

Questions like "total revenue per region last quarter" touch every row and need no relationships. That is a job for a [columnar database](/columnar-databases-explained/){:target="_blank" rel="noopener"} or a plain SQL engine, not a graph.

### Smaller ecosystem

SQL has decades of tooling, drivers, ORMs, and skilled engineers. Graph databases have less of all of that, plus several competing query languages. Count that in the cost.

### Transactions vary by product

Neo4j provides full [ACID](/glossary/acid/){:target="_blank" rel="noopener"} transactions. Others make different trade-offs, so read the consistency guarantees before you pick one for money or inventory.

## <i class="fas fa-project-diagram"></i> How a Graph Database Fits Your Architecture

You rarely replace your main database with a graph database. The common pattern is to keep a relational database as the **system of record** and feed a graph database for the relationship queries.

```mermaid
flowchart LR
    APP["fa:fa-users App traffic<br/>(writes and reads)"] --> PG["fa:fa-database PostgreSQL<br/>source of truth"]
    PG -->|"fa:fa-exchange-alt change data capture"| PIPE["fa:fa-stream Kafka / CDC<br/>pipeline"]
    PIPE --> GDB["fa:fa-project-diagram Graph database<br/>relationship queries"]
    GDB --> FEAT["fa:fa-shield-alt Fraud checks,<br/>recommendations,<br/>impact analysis"]
    FEAT --> APP

    classDef app fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#0f172a
    classDef pg fill:#e0f2fe,stroke:#0891b2,stroke-width:2px,color:#0f172a
    classDef pipe fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#0f172a
    classDef gdb fill:#c8e6c9,stroke:#16a34a,stroke-width:2px,color:#0f172a

    class APP app
    class PG pg
    class PIPE pipe
    class GDB,FEAT gdb
```

{% include ads/in-article.html %}

Orders and accounts land in PostgreSQL, where you already have transactions, backups, and constraints. A [change data capture](/debezium-outbox-postgres-database-impact/){:target="_blank" rel="noopener"} stream, often through [Kafka](/distributed-systems/how-kafka-works/){:target="_blank" rel="noopener"}, copies the entities and relationships into the graph. The fraud service or the recommendation service queries the graph. This is the same idea as the [CQRS pattern](/cqrs-pattern-guide/){:target="_blank" rel="noopener"}: one model tuned for writes, another tuned for a specific kind of read.

A smaller option for modest data is to stay inside PostgreSQL and use recursive CTEs or Apache AGE. If your deepest query is two or three hops and your data is a few million rows, a well indexed Postgres table is often enough, as the [PostgreSQL vs MongoDB vs DynamoDB guide](/postgresql-vs-mongodb-vs-dynamodb/){:target="_blank" rel="noopener"} explains for other workloads. Do not add a new database before the old one actually hurts.

## <i class="fas fa-tasks"></i> When to Use a Graph Database

Reach for one when:

- Your queries follow **chains of relationships three or more hops deep**.
- The depth is **variable or unknown**, such as "find any path" or "everything reachable from here".
- You need **path questions**: shortest path, all paths, or "is A connected to B at all".
- The **relationships carry meaning** and change often, so a rigid join schema keeps getting rewritten.
- You are building **fraud detection, recommendations, knowledge graphs, or access control** over highly connected data.

Stick with a relational or other store when:

- Your data is mostly **rows you filter, sort, and aggregate**.
- Your lookups are **by key**, where a key value store or [PostgreSQL index](/database-indexing-explained/){:target="_blank" rel="noopener"} is simpler and faster.
- You need **massive horizontal write scale** with simple access patterns.
- Your relationship depth is **one or two hops**. Joins handle that well.

A quick test: write down your three most important queries in plain English. If they sound like "find everyone connected to X through Y", think graph. If they sound like "sum, count, or list rows where", think SQL.

## <i class="fas fa-exclamation-triangle"></i> Common Mistakes

### Modeling it like a relational schema

Copying your tables one to one into nodes, with join tables turned into nodes, throws away the point. Model the real world: a purchase is usually a relationship (with a date and amount as properties), not a node, unless other things need to connect to it.

### Running unbounded traversals

`[:KNOWS*]` with no upper limit on a big graph can try to walk millions of nodes. Always put a depth cap such as `*..4`, and filter early by labels and properties so the starting set is small.

### Ignoring supernodes

A single hub that links to half your data will dominate every query that passes through it. Detect high degree nodes early, split them (for example by country or time bucket), or exclude them from traversals.

### Using a graph database as the only database

Graph databases are great at relationships and average at everything else. Keep reporting in a warehouse, transactions in a relational store, and use the graph for the part that needs it.

### Picking a graph database for a problem that has no depth

If a plain join answers your question in milliseconds, the graph adds operational cost and learning curve for no gain. The test is depth and variability, not how "graph like" your data feels.

## <i class="fas fa-flag-checkered"></i> Wrapping Up

Back to the analyst and the four innocent looking accounts. In a graph database that story is one short pattern: account, device, account, phone, banned account. Nobody has to write six self joins or guess how many hops are enough. The connection that was invisible in rows becomes obvious as soon as the data is stored as connections.

The lesson is not "graph databases beat SQL". It is that **storage shape should match query shape**. When your questions are about lookups and totals, rows and columns win. When your questions are about paths and neighborhoods, nodes and relationships win, because following a pointer is cheaper than rebuilding a link with a join at every hop.

Your next steps are small. Write your top three queries in plain English, count the hops, and decide if depth is the problem. Try Neo4j or Apache AGE on a sample of your own data, learn the few Cypher patterns above, and put a depth limit on everything. If it helps, keep PostgreSQL as the source of truth and add the graph beside it.

---

{% include buy-me-a-coffee.html %}

**Related posts:**

- [Graph Data Structure Explained](/data-structures/graph/){:target="_blank" rel="noopener"} - The nodes, edges, BFS, and DFS theory behind every graph database
- [PostgreSQL vs MongoDB vs DynamoDB](/postgresql-vs-mongodb-vs-dynamodb/){:target="_blank" rel="noopener"} - Picking the right database family for your workload
- [Vector Database Deep Dive](/vector-database-deep-dive/){:target="_blank" rel="noopener"} - The other store that powers modern AI retrieval, and a good partner for a knowledge graph
- [Building Your First RAG Application](/building-your-first-rag-application/){:target="_blank" rel="noopener"} - The retrieval pipeline that GraphRAG extends
- [Columnar Databases Explained](/columnar-databases-explained/){:target="_blank" rel="noopener"} - What to use when the job is aggregation, not relationships
- [Database Indexing Explained](/database-indexing-explained/){:target="_blank" rel="noopener"} - How the index lookups behind SQL joins really work
- [How Databases Store Data Internally](/how-databases-store-data-internally/){:target="_blank" rel="noopener"} - Pages, B-trees, and the storage layouts underneath each database type
- [How Meta Achieves Cache Consistency](/meta-cache-consistency/){:target="_blank" rel="noopener"} - How the social graph store at Meta stays fresh at huge scale
- [CQRS Pattern Guide](/cqrs-pattern-guide/){:target="_blank" rel="noopener"} - Splitting write and read models, the idea behind adding a graph beside Postgres

*Further reading: the *Neo4j in Action* [joins versus traversal experiment](https://livebook.manning.com/concept/graphs/graph-traversal){:target="_blank" rel="noopener"}, Neo4j's [GQL conformance page](https://neo4j.com/docs/cypher-manual/current/appendix/gql-conformance/){:target="_blank" rel="noopener"}, the [TAO paper](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson){:target="_blank" rel="noopener"} from Facebook, Microsoft's [GraphRAG docs](https://microsoft.github.io/graphrag/){:target="_blank" rel="noopener"}, the W3C [RDF 1.1 Primer](https://www.w3.org/TR/rdf11-primer/){:target="_blank" rel="noopener"}, and the [Amazon Neptune user guide](https://docs.aws.amazon.com/neptune/latest/userguide/intro.html){:target="_blank" rel="noopener"}.*
