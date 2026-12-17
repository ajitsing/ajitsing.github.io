---
title: "Index Free Adjacency"
slug: "index-free-adjacency"
also-known-as: ["Native Graph Storage", "Pointer Based Traversal"]
category: "database"
date: 2026-12-17
definition: "Index free adjacency is a storage design where every node in a graph database holds direct references to its adjacent relationships and nodes. Moving from a node to its neighbor means following a pointer, not searching a global index or running a join. Traversal cost then depends on how many nodes and relationships the query visits, not on the total size of the graph. It is the main reason native graph databases stay fast on multi-hop queries."
key_takeaways:
  - "Each hop is a pointer lookup, so the cost of a traversal grows with the part of the graph visited, not the whole dataset."
  - "Relational databases repeat an index lookup and join at every hop. A graph database pays that cost once, when the relationship is written."
  - "Not every product that calls itself a graph database is native. Graph layers on top of other stores may not get this benefit."
  - "The price is harder horizontal scaling, because splitting a graph across machines cuts pointers between shards."
how_it_works:
  - "When a relationship is created, the database stores references to it on both end nodes."
  - "A query finds its starting node through a normal index, then follows relationship pointers outward."
  - "Each further hop reads the next node's own pointers, with no global index search."
  - "Work done is proportional to nodes and relationships visited, which is why depth limits and early filters matter."
real_world:
  - "Neo4j is the best known database built around native graph storage."
  - "The Neo4j in Action experiment on 1 million users showed depth 4 and 5 traversals finishing in seconds where join based SQL took far longer or did not finish."
  - "Systems that layer a graph model over a key value or wide column store may not use index free adjacency."
related_terms: ["graph-database", "database-index", "sharding", "query-planner"]
related_posts:
  - "/graph-databases-explained/"
  - "/database-indexing-explained/"
  - "/data-structures/graph/"
  - "/how-databases-store-data-internally/"
---
