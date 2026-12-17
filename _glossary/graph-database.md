---
title: "Graph Database"
slug: "graph-database"
also-known-as: ["Property Graph Database", "Native Graph Database", "Graph DB"]
category: "database"
date: 2026-12-17
definition: "A graph database stores data as nodes (the things) and relationships (the named links between them), and both can carry properties. Relationships are stored as real data instead of being rebuilt with joins at query time, so a query can walk from node to node cheaply. That makes questions about paths and connections several hops deep, like fraud rings, recommendations, and shortest routes, fast. It is a poor fit for bulk aggregation and simple key lookups."
key_takeaways:
  - "The property graph model has nodes, relationships, properties, and labels. Cypher and the ISO standard GQL are the main query languages."
  - "Native graph databases use index-free adjacency, so traversal cost depends on the part of the graph you visit, not on total data size."
  - "Joins handle one or two hops well but degrade as depth grows. Graph traversals are the better tool for three or more hops or for paths of unknown length."
  - "Graphs are hard to shard, and highly connected supernodes can ruin queries. Most teams run a graph database next to a relational source of truth."
how_it_works:
  - "Data is written as nodes and typed, directed relationships. Each node record points directly to its relationships, and each relationship points to both end nodes."
  - "A query describes a pattern, such as (a:Account)-[:USED_DEVICE]->(d:Device)<-[:USED_DEVICE]-(b:Account)."
  - "The engine finds the starting nodes using an index, then follows pointers from node to node to match the rest of the pattern."
  - "Results are the subgraphs or values that match the pattern, with a depth limit to keep traversals bounded."
real_world:
  - "Neo4j, Memgraph, and TigerGraph are property graph databases. Amazon Neptune supports both property graphs and RDF."
  - "Fraud detection, recommendation engines, identity and access management, and network dependency mapping are common uses."
  - "Knowledge graphs and GraphRAG use graph structure to give AI applications connected context beyond similar text chunks."
related_terms: ["index-free-adjacency", "database-index", "query-planner", "sharding", "acid", "columnar-database"]
related_posts:
  - "/graph-databases-explained/"
  - "/data-structures/graph/"
  - "/vector-database-deep-dive/"
  - "/postgresql-vs-mongodb-vs-dynamodb/"
  - "/how-databases-store-data-internally/"
---
