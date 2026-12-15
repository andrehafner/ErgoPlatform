# Posts from contributors

Members of the Ergo community can publish news, blog posts, articles and announcements on the site. They appear on the News & Blog page together with the older news and blog items. A post is not uploaded to the website: it is stored in a token that the author mints into their own wallet, and the site reads it from the Ergo blockchain.

## Who can publish

Only wallets that hold an **Ergo Platform Community token**. Each token is unique (one token per member), and the list of valid token ids is `tokens.json` in this folder.

### Add a member

1. Mint a token with amount 1 for that member with token name of: "YOURNAME community contributor" and a description of: "Community contributor token for YOURNAME on ergoplatform.com (https://ergoplatform.org/en/articles/)"
2. Add its id to `tokens.json` in a pull request:

```json
{
  "tokens": [
    { "id": "<64 character token id>", "name": "Display name of the member", "note": "optional, not shown" }
  ]
}
```

### Revoke a member

Remove their entry from `tokens.json`. All their posts disappear from the site after the next build.

### Hide a single post

Add the post's token id to `blocklist.json`:

```json
{ "articles": ["<token id of the post>"] }
```

## The rules the site checks

A post is shown only if all of these hold:

1. The transaction that minted the post token **spent** a box holding a token listed in `tokens.json`, and returned that token to the same address the post went to. This is the proof of authorship. Simply sending a look-alike token to a member's wallet does not get it published.
2. Output 0 of that transaction holds exactly one unit of the newly minted token, in the format below.
3. The post token still exists. Burning it unpublishes the post.
4. The post is not in `blocklist.json`.

## How much text fits

An Ergo box can hold 4,096 bytes. The text is compressed, the first part goes into the post's own box, and anything longer is spread over extra boxes in the same transaction. The site accepts up to 40,000 bytes of compressed text per post, which is roughly 15,000 to 20,000 words of ordinary prose. Pictures are not stored on chain: link to them with an `https://` address.

Cost: the normal 0.0011 ERG network fee. Each box also holds 0.002 ERG, which stays in the author's wallet.

## On-chain format ("EPC 1")

Transaction outputs:

| Output | Holds | Registers |
|---|---|---|
| 0 | 1 unit of the new post token | R4 name `EPC: <title>`, R5 summary, R6 `0`, R7 details (JSON), R8 first part of the text |
| 1 | the community token, returned | none |
| 2 … | nothing but ERG | R4 next part of the text |

All registers are `Coll[Byte]`. R4 to R6 follow EIP-4, so wallets show the post as a normal token with a name and description.

R7 details:

```json
{ "epc": 1, "kind": "article", "title": "Full title", "lang": "en", "enc": "deflate", "size": 12345, "parts": 2, "sha256": "…", "image": "https://…" }
```

- `kind`: `article`, `news`, `blog` or `announcement` (an unknown kind is shown as an article)
- `enc`: `deflate` (raw DEFLATE) or `plain`; the text itself is UTF-8 markdown
- `size`: length of the text before compression
- `parts`: number of text parts (R8 of output 0, then R4 of outputs 2, 3, …)
- `sha256`: hash of the joined parts, checked before display
- `image`: optional cover picture

The extra boxes may be spent later; the site reads the text from the minting transaction, which stays in the chain's history.

## Safety

Text from the blockchain is untrusted. It is rendered as markdown with raw HTML switched off, then sanitised; links open in a new tab with `nofollow`; only `https://` pictures are shown; and the pages carry a content security policy that forbids inline scripts and third-party scripts.

## Tips, share links, RSS and the X queue

- **Tips.** Each post has a "Tip the author" box. It builds a normal payment from the reader's wallet to the address that holds the post. The site never holds funds.
- **Suggest for X.** The publish form has a checkbox "Suggest this post for the Ergo X account". When ticked, the post's details (register R7) carry `"x": 1`. Nothing is posted automatically; it is only a flag for a future bot.
- **Snapshot.** Every 15 minutes the build workflow runs `node tools/snapshot-posts.js`, which reads the published posts and their text from the blockchain with the same code the website uses. The build turns them into plain HTML:
  - the cards on the News & Blog page and the newest three on the home page
  - `/p/<post token id>/`: the page of the post, with its full text (the address of an earlier version of an edited post forwards to the current one)
  - `/feed.xml`: RSS feed of the 50 newest posts
  - `/community/posts.json`: the snapshot itself, for programs
  - `/community/x-queue.json`: the posts whose authors ticked the X checkbox (id, time, title, summary, author, lang, image, url)

So search engines, AI readers and visitors without JavaScript get the posts, and pages show at once. The script on the page still asks the blockchain: a post published, edited or taken down since the last build shows correctly straight away, and tips are read live. If the explorer cannot be reached during a build, the posts of the previous build are kept.

## Profiles, edits, tip totals, the X queue and mirror checks

- **Profile.** A post with `"kind": "profile"` describes its author: the title is the display name, the
  summary (R5) a short bio, `image` a picture, and the optional `xh` / `tg` fields in R7 are X and Telegram
  handles (letters, digits, underscore). The newest profile of each contributor token is used. Profiles
  never appear in the list of posts, the RSS feed or the X queue.
- **Edit.** A post whose R7 has `"replaces": "<post id>"` is a new version of that post. It only counts when
  both were published with the same contributor token. The old version disappears from lists, its page
  links to the new one, and the new one keeps the first version's date and is marked "edited".
- **Tip totals.** The tip buttons put the post id (32 bytes) in R4 of the payment to the author. The post
  page adds up all boxes at the author's address with that R4. Tips sent any other way are not counted.
- **X queue.** `/en/x-queue/` lists the posts whose authors ticked "suggest for the Ergo X account"
  (`"x": 1`). Each draft is the author's summary plus the share link; a person presses "Post on X".
  Nothing is posted automatically and no API key is involved.
- **Mirror check.** The build writes `/verify.json` (SHA-256 of every script, stylesheet and community
  list). The button on the "Host this site" page compares a copy's files with the list on the `live`
  branch. For a copy you host yourself, `git diff --stat origin/live` is the stronger check.
