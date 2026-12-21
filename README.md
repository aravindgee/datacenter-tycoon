# Data Center Tycoon — Too Big to Cool

The town library rents your first servers. Maple Streaming wants more capacity. The local angler wants a council seat for the trout.

Build and run data centres across **five sites in four fictional cities**. Keep the servers cool, turn a profit and convince your neighbours that the town needs another server hall.

![Maplewick’s Town Centre with two server halls, a solar field and pocket parks](preview.jpg)

## Quick start

1. Save [Too-Big-to-Cool.html](Too-Big-to-Cool.html) using **Download raw file** on GitHub. Open it in a desktop browser with WebGL 2. The game works offline.
2. Pick **Just Add AI** for a standard game and choose **Start with the crash course**. Wattson guides you through building a hall and signing your first contract.
3. Press **Space** to pause or resume. Drag to pan, scroll to zoom and press **R** to rotate. Press **Esc** to stop building, then click a home or pedestrian to hear a local opinion.

## How to win

Meet all four targets at one campus at the same month end. You also need an expansion permit and no outstanding council or zoning promises. Open **Goals** to see what’s left. There’s no deadline.

| Difficulty | Months open | Compute sold | Monthly profit | Happiness |
| --- | ---: | ---: | ---: | ---: |
| Easy · Dad Owns the Grid | 12 | 25 | $3M | 55% |
| Standard · Just Add AI | 24 | 45 | $5M | 60% |
| Hard · Cash Bonfire | 36 | 60 | $12M | 75% |

**Compute** measures how much work your servers do for customers. More orders mean more heat. Open **? → Try a change without spending money** to see how [streaming video](screenshots/streaming.jpg) affects your electricity bill, water use and profit.

## Decisions around town

| River Bend · Water restrictions | Signal Quay · Another temporary pause |
| --- | --- |
| [![Brooke Rivers says the fish have started carpooling.](screenshots/thirsty-cloud.jpg)](screenshots/thirsty-cloud.jpg) | [![Mayor Livia Chao announces the fifth annual renewal of the temporary cap.](screenshots/renewal.jpg)](screenshots/renewal.jpg) |
| The river is low. Can you cool two busy halls on 20,000 litres a day? | Council keeps extending its one-year cap on server space. Is a permanent exemption worth $12M? |

Buy land through **Sites**, then win a zoning vote. Each city has its own rules and priorities. All sites share your cash and clock.

- **Operations** · [Inside a server hall](screenshots/rack-cooling.jpg) · [Power demand](screenshots/power.jpg) · [Equipment repairs](screenshots/condition.jpg) · [Crew training](screenshots/crew.jpg)
- **Politics** · [Local voices](screenshots/voices.jpg) · [Zoning hearing](screenshots/zoning.jpg) · [Waterfront tax break](screenshots/quay-vote.jpg)
- **Inbox** · [AI training request](screenshots/training.jpg) · [The tariff carousel](screenshots/tariffs.jpg) · [A highway to the cloud](screenshots/interchange.jpg)

Characters and dialogue are fictional. The game simplifies engineering and finance. Open **Why it matters** on a decision to learn about the real trade-offs.

## Saves

Your browser keeps one autosave and one manual checkpoint for all sites. Use **☰ → Save all sites** for a checkpoint. Starting a new company replaces the autosave.

If a red **Save options** bar appears, keep the tab open and export your company. If storage is full, free up space and retry. If another tab saved first, this tab keeps your changes in memory. Loading the latest autosave discards those local changes.

Before clearing browser data, switching devices or moving from offline play to the hosted game, use **☰ → Export company**. Choose **Import company or restore backup** on the start screen to load the JSON file.

## Build and host

The [current build](CHANGELOG.md) includes identical offline and [GitHub Pages](docs/index.html) files. To rebuild from source, run these commands with Node.js installed. No npm packages are required.

```sh
node test.mjs
node build.mjs
cmp Too-Big-to-Cool.html docs/index.html
```

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), open **Settings → Pages → Deploy from a branch**, select **main** and **/docs**, then **Save**. Keep the site address stable so returning players can access their browser saves.
