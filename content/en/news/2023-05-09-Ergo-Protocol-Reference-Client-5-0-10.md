---
title: Ergo Protocol Reference Client 5.0.10
date: 2023-05-09T21:00:00.000Z
slug: Ergo-Protocol-Reference-Client-5-0-10
subtitle: >-
  With each subsequent Protocol Reference Client update, the Ergo Platform continues to improve
  blockchain efficiency. The release of Reference Client 5.0.10 presents significant upgrades,
  offering several advancements and bug fixes to the node client.
blogPhoto: /img/uploads/News_blog_14_5_18f8045760.jpg
tags:
  - Core
---
### What’s New in Ergo Protocol Reference Client 5.0.10?

The new reference client provides important updates to the bootstrapping process, additional indexes, a new API method, and more. 

Bootstrapping is the process whereby the reference client is set up on one’s computer. Since bootstrapping can oftentimes be a time consuming procedure, the new update saves time by taking a snapshot of all of the unspent coins in a UTXO set. This snapshot allows the client to start up without having to do everything from scratch, thereby greatly improving the efficiency and speed of this process. 

The new reference client has also been updated with a new API method that allows users to obtain their private key bytes for a particular public key. This feature is only accessible if the user's wallet has the private key and is unlocked.

Additional updates include improved efficiency with the ErgoTree interpreter and Ergoscript compiler. Furthermore, fixes in additional indexes have been made - this includes fixes in paging for blockchain endpoints. 

For the complete breakdown on the updates in Ergo Protocol Reference Client 5.0.10, please consult the open source [GitHub](https://github.com/ergoplatform/ergo/releases/tag/v5.0.10).
