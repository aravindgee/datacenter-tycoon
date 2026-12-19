# Data Center Tycoon — Too Big to Cool

The town library rents your first servers. Maple Streaming wants more capacity. The local angler wants a council seat for the trout.

Build a data centre business across **five sites in four fictional cities**. Choose from 20 buildings, balance power and cooling, negotiate with seven-member councils and see what your neighbours think of the result.

![Maplewick’s Town Centre with its first server hall, cooling plant and substation](preview.jpg)

[How to win](#how-to-win) · [Your first year](#your-first-year) · [Controls](#controls) · [Saves](#saves) · [Hosting](#hosting) · [Build and verify](#build-and-verify)

## Two decisions from a day on the job

| River Bend · How much water can you spare? | Signal Quay · Who pays for a tax break? |
| --- | --- |
| [![Brooke Rivers says the fish have started carpooling. Three responses show the cost, water supply and public reaction.](screenshots/thirsty-cloud.jpg)](screenshots/thirsty-cloud.jpg) | [![Glassport council projects three votes for a waterfront tax break, one short of approval.](screenshots/quay-vote.jpg)](screenshots/quay-vote.jpg) |
| The campus draws 23 kL a day. A pumping cap would cut the available supply from 45 to 20 kL. Do you pay to treat wastewater, buy an emergency supply or change how you cool the servers? | A 25% break would save the company $66,500 a month. The city would collect that much less. With three votes in favour, you need to persuade one more councillor. |

## Quick start

1. Open [Too-Big-to-Cool.html](./Too-Big-to-Cool.html). On GitHub, use **Download raw file** and open the saved file in a desktop browser with WebGL 2.
2. Choose **Entrepreneur** for a $90M starting budget, **Nepotism Baby** for free construction or **Publicly Traded** for higher upkeep and a $70M budget.
3. Choose **Start with the crash course** for a guided first month. If you start building on your own, press **Space** to run the clock.

The game, graphics and sound fit in one HTML file. You can play offline without an account, server or installation. Sound starts after you interact with the game.

## How to win

Choose a difficulty at startup to preview your targets. **Goals** on the map shows six conditions for the current campus, with amounts still needed and tips. **Sites** shows progress at every campus. Resuming a save opens the checklist for the selected campus.

| Difficulty | Months operating | Compute sold | Monthly profit | Happiness |
| --- | ---: | ---: | ---: | ---: |
| Nepotism Baby | 12 | 25 | $3M | 55% |
| Entrepreneur | 24 | 45 | $5M | 60% |
| Publicly Traded | 36 | 60 | $12M | 75% |

Reach all four minimums at one campus in the same month, hold an expansion permit and have no outstanding council or zoning promises. The operating clock starts when the site opens. There is no deadline. You can keep playing after a win. Existing companies follow their selected difficulty and retain any wins already recorded.

## District maps

The five sites have individual road networks, street-facing parcels and landmarks. Town Centre has 23 lots around a market crossroads. Quarry Road has 27 on limestone terraces. River Bend has 24 across two riverbanks. Pine Ridge has 20 in angled woodland clearings. Signal Quay has 25 on port blocks and freight piers.

The scenery takes inspiration from [Stratford’s brick main streets and market district](https://www.stratford.ca/en/inside-city-hall/resources/CAO-MAYORS-OFFICE/Cooper-Block/20180222-Grand-Trunk-Master-Plan-by-Urban-Strategies-FINAL---AODA.pdf), [Ontario limestone quarries](https://www.ontario.ca/page/find-pits-and-quarries), [Grand River mill towns](https://www.destinationontario.com/en-ca/travel-resources/4-day-ontario-road-trip-grand-river-and-stratford-explorer), [Lake Superior’s north shore](https://www.destinationontario.com/en-ca/travel-resources/ontario-lake-superior-road-trip) and [the Port Lands bridge network](https://www.waterfrontoronto.ca/sites/default/files/documents/02-plfpei-roads-febdrp-compressed.pdf). The game draws all maps locally.

## Map overlays

Select the stacked layers on the right, then switch views in the bottom bar. Select a highlighted lot for building details. Close the overlay with **Close** or Esc.

- **Power** labels available megawatts and each hall’s share of demand including cooling.
- **Water** shows daily supply and use in thousands of litres, plus dry coolers and reuse plants.
- **Compute** shows server units and extra network capacity. Each campus also starts with a base fibre capacity of 24.
- **Happiness** shows each building’s direct benefit or noise penalty, including proximity to homes. The town total also reflects trust, local priorities and water use.

## The Daily Megawatt

Select the newspaper at the bottom of the map for the full edition. The ticker rotates about every six seconds while the game clock runs. Hover over the headline to hold it. Current stories draw on your campus figures, including utility limits, water consumption, contract penalties, votes and tax savings.

The paper also covers the other campuses you own. Open **Earlier editions** for the local archive. Each site retains up to 32 dated stories, including construction, political decisions and selected monthly results. Reading the paper has no effect on the simulation.

## Meet your neighbours

Cancel the build tool with Esc and click a walker, protester, house, apartment tower or home above a shop. Each resident and councillor has a fixed portrait. Walkers share their portrait’s hair and clothing colours. Opinions respond to current conditions. **Local voices** also lets you browse the 24 residents on small screens.

Open **Sites → Meet the council** to see the seven local representatives. Click a face for the member’s name, priority and projected vote. Zoning and expansion use the same council, and both Maplewick districts share one roster. The total support follows the simulation’s vote rules. Each member’s priorities help decide who backs the proposal. Talking with a resident is informational and costs nothing.

Expansion pledges differ by city. Maplewick wants a trade school, Reedhaven asks for dry cooling, Frostpine favours solar power and Glassport wants a pocket park.

## Your first year

Choose **Start with the crash course** for a six-click tutorial. Follow the gold outline to select a server hall, place it, advance a month, compare customers, sign Maple Streaming and open **Sites**. These actions count toward your company. You can skip at any point. Select **? → Replay the crash course** for a practice run that leaves your company and saves intact.

1. Follow Wattson’s prompt and place a server hall on a light green parcel. A construction crew finishes it at the start of the next month. Select **Skip to next month** to speed things up.
2. Compare **Contracts**. Each site serves one main customer and can take one temporary compute job alongside it. The library buys up to 12 compute. Once your second hall opens, check whether you can deliver Maple Streaming’s minimum of 18. Missing a minimum costs you money.
3. A third server hall or equivalent upgrade triggers a hearing. Four of seven votes win a permit. Keep any promise you make.
4. Select a building to pause, upgrade or demolish it. Use **More** to find the fibre hub, alternative cooling systems and community buildings. Selecting a top statistic explains it.
5. Open **Goals** for your current targets and the next steps to reach them.

## Inside a server hall

Select a server hall and choose **Look inside a server hall**. Explore **Power**, **Servers**, **Cooling** and **Fibre** to see what each system does. The cooling view follows heat away from the racks. Back on the map, try dry cooling to reduce water use and watch the power meter change.

![The field guide highlights the cooling fans and the route heat takes through a server hall](screenshots/rack-cooling.jpg)

## Property taxes and council votes

Open **Cash** or **Company** and choose **Property tax & tax breaks**. The same option appears under **Sites**. Each operating campus pays monthly, including months spent managing a different site. An acquired campus starts paying once it gets zoning approval.

The city values every owned lot at $4M and adds the full construction cost of each finished building level, including paused buildings. It bills one twelfth of the annual tax each month. The fictional annual rates are 1.2% in Maplewick, 1.8% in Reedhaven, 0.9% in Frostpine and 2.4% in Glassport. The starting Maplewick campus is worth $126M for tax purposes and costs $126,000 a month in property tax.

Compare the projected votes for a 25% or 50% break. Select a councillor to see their priority. Four votes win a 12-month reduction for that campus. The town loses the same revenue you save. Approval costs one or five happiness points respectively. A failed request means a three-month wait before trying again.

Happiness, 12 or more permanent jobs, a trade school and the smaller request improve the odds. A negative local reaction costs one vote. Tax votes are independent of zoning and expansion decisions.

## Sites and zoning

Open **Sites** below the date. All sites share cash and the clock. Each has independent utilities, customers, public opinion, votes and progress towards its own win. Sites keep earning, spending and building while you visit another map. A hearing can bring you back to the site that needs a decision.

| Site | Standard price | Local trade-off |
| --- | --- | --- |
| Town Centre, Maplewick | Included | Core lots already zoned. Click a sale sign to buy an outer parcel for $4M. One vote covers the annex. |
| Quarry Road, Maplewick | $22M | Dry cooling and a grid connection. An operating trade school earns 5 extra happiness in both Maplewick districts. |
| River Bend, Reedhaven | $34M | A public meeting must finish before filing. Water use over 20 kL/day costs 8 happiness. Reuse adds 5. |
| Pine Ridge, Frostpine | $42M | Grid power costs 20% less. New gas turbines are banned. Parks earn a bonus and cooling towers cost extra goodwill. |
| Signal Quay, Glassport | $60M | Customers pay 15% more. Noise near homes hurts more, clinics help and council renews its expansion cap annually. |

Buying land leaves equipment idle until you secure four zoning votes, or five in Glassport. Public meetings take a month and earn two votes in Glassport and one elsewhere. You can also promise a local benefit or lobby privately. A pledge buys support today and triggers an inspection six months after approval. Add a new facility or upgrade one and keep it operating. Broken promises cost 14 happiness. If the vote fails, you keep the land and can appeal. The later three-hall expansion vote is separate.

**Glassport’s temporary pause** lasts one year. Every January the fictional council finds a new reason to renew it. Check **Inbox → Glassport · Latest council vote** for the roll call. This recurring vote is satire. The 5,000 m² cap includes paused equipment and construction. Each server hall level uses 2,000 m² and each AI level uses 3,000 m².

After zoning, open Signal Quay and choose **Sites → City rules → Permanent exemption**. Pay $12M on Standard and Hard, or claim it free on Easy. Future renewals honour your exemption. You still need the normal expansion permit.

## Events and deadlines

| A small training run | A temporary pause, again |
| --- | --- |
| [![Sam Alden requests spare capacity and the forecast shows how much the library will lose.](screenshots/training.jpg)](screenshots/training.jpg) | [![Livia Chao and Glassport council renew the temporary restriction by six votes to one.](screenshots/renewal.jpg)](screenshots/renewal.jpg) |

The envelope opens **Inbox** for the entire company. Up to six new requests arrive per game year, rotating among eligible campuses. The badge counts unread requests and a gold border marks the last month to respond. Open requests stay available for five months on Easy, four on Standard and three on Hard. Ignore or decline them without penalty. Reading mail pauses time.

- **Business and community requests** arrive in company month two and every four months thereafter. A priority job reserves compute ahead of your main customer. Compare the projected change in profit, including fees for missed deliveries. Easy waives temporary batch fees. Off-peak work earns 70% of the quoted rate and only uses idle capacity. Successful work and sponsorships can lead to follow-up benefits.
- **Local stories** arrive in company month three and every four months thereafter. Each campus has a deck of 30 stories. Voices connected to city priorities are three times as likely to appear. Each story offers three responses.
- **Developing stories** give one month of warning. **Breaking news** affects operating sites automatically. Select the bulletin to hear from the speaker, or review active effects and time remaining in the inbox. The newspaper keeps the local history.

All owned sites advance on the same clock, including construction, utility changes, public meetings, zoning decisions and promise deadlines. Time stops in dialogs and hidden tabs. Closing the game stops the simulation.

## Controls

| Action | Control |
| --- | --- |
| Pan, zoom or rotate | Drag, scroll or press **R** |
| Pause or resume | **Space** or the time controls under the date |
| Exit the build tool or close a map overlay | **Esc** or right-click on the map |
| Inspect a lot, home or pedestrian | Select it with the build tool off |
| Check the budget or utilities | Select a statistic in the top bar |
| Open the field guide | Select **?** |

Pausing freezes the clock, traffic, pedestrians, turbines, steam and news ticker. You can move the camera, inspect neighbours and place buildings while paused. Use **Play** or **Skip to next month** to advance construction.

## Saves

Each browser profile has one autosave and one manual save for the whole company. The game autosaves after construction, contract changes, inbox decisions and most month boundaries. Use **☰ → Save all sites** to keep a manual checkpoint. Starting a new company replaces the autosave and preserves your manual save.

Saves use browser `localStorage`. They stay on that device and browser profile. For a hosted game, the scheme, hostname and port identify the storage area. Changing just the page path keeps both slots. Switching domains or moving from a local file to a website starts with separate storage. Clearing site data can erase saves, and private browsing can limit persistence. The game reads earlier district saves (v2) when the corresponding v3 slot is empty. It writes new progress to v3 and leaves both v2 slots untouched as backups for the previous build. Signal Quay owners whose old cap has expired keep a permanent exemption. Earlier square-grid saves still require the earlier build.

## Hosting

Serve `Too-Big-to-Cool.html` as a static HTML page. On your own web server you can copy it to `index.html` in the game’s public folder. Keep the file contents intact because the embedded security policy verifies the script and stylesheet hashes.

### Upload just the game

Put a copy of `Too-Big-to-Cool.html` in an empty folder as `index.html`. Upload that folder or a ZIP with `index.html` at its root through [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Share the production address and use the same project for updates so players keep their saves. This lets you keep the Git repository private. Players can inspect any code delivered to their browsers.

### GitHub Pages

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) supports public repositories on GitHub Free. For a private personal repository, check that your account has GitHub Pro.

To use this option, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. Once deployment finishes, append `Too-Big-to-Cool.html` to the Pages site address to open the game directly. Share that game URL with players.

Publishing from the root exposes the other files in that folder too. See GitHub’s [Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for plan eligibility and visibility.

## About the simulation

All cities, maps, land offers, pricing bonuses, character dialogue and council rules are fictional. Compute bundles, finances, job counts and resource values are game mechanics. Many planning, construction and commissioning steps are compressed into one month. A water tower includes a supply agreement and a substation represents a utility connection.

## Build and verify

The playable file is checked in. To change the game, edit the source files and rebuild from the repository root with Node.js. No npm install is needed.

```sh
node test.mjs
node build.mjs
```

The tests cover the simulation, win conditions, map geometry, council votes, taxes, the newspaper, inbox, training jobs, save migration and difficulty balance. The builder verifies the SHA-256 digest of the bundled Three.js 0.180.0 library and embeds it with its [MIT licence](vendor/Three-LICENSE.txt). The game generates the maps, portraits and audio locally.

To verify an unchanged checkout against the recorded file hashes, run `sha256sum -c SHA256SUMS` from the repository root.

| Source | What it controls |
| --- | --- |
| `desk.js`, `inbox.js` | Temporary jobs, correspondence, follow-ups and news bulletins |
| `sim.js`, `events.js`, `goals.js` | Economics, monthly decisions and win conditions |
| `districts.js`, `parcels.js`, `world.js`, `overlays.js` | Town layouts, picking, 3D scenery and map layers |
| `expansion.js`, `residents.js`, `news.js` | Site purchases, local politics, residents and reporting |
| `game.js`, `tutorial.js`, `art.js`, `shell.html`, `style.css` | Game controls, saves, crash course, artwork and interface |

## Browser previews

[Difficulty](screenshots/difficulty.jpg) · [Goals](screenshots/goals.jpg) · [Power overlay](screenshots/power.jpg) · [Property taxes](screenshots/taxes.jpg) · [The Daily Megawatt](screenshots/megawatt.jpg) · [Town Centre](preview.jpg) · [Quarry Road](screenshots/quarry.jpg) · [River Bend](screenshots/river.jpg) · [Pine Ridge](screenshots/pines.jpg) · [Signal Quay](screenshots/quay.jpg) · [Local voices](screenshots/voices.jpg) · [Glassport council](screenshots/council.jpg)
