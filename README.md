# Data Center Tycoon — Too Big to Cool

The town library rents your first servers. Maple Streaming wants more capacity. The local angler wants a council seat for the trout.

Build a data centre business across **five sites in four fictional cities**. Choose from 20 buildings, balance power and cooling, negotiate with seven-member councils and see what your neighbours think of the result.

![Maplewick’s Town Centre with its first server hall, cooling plant and substation](preview.jpg)

[How to win](#how-to-win) · [Your first year](#your-first-year) · [Operations and people](#operations-and-people) · [Controls](#controls) · [Saves](#saves) · [Hosting](#hosting) · [Build and verify](#build-and-verify)

## Two decisions from a day on the job

| River Bend · How much water can you spare? | Signal Quay · Who pays for a tax break? |
| --- | --- |
| [![Brooke Rivers says the fish have started carpooling. Three responses show the cost, water supply and public reaction.](screenshots/thirsty-cloud.jpg)](screenshots/thirsty-cloud.jpg) | [![Glassport council projects three votes for a waterfront tax break, one short of approval.](screenshots/quay-vote.jpg)](screenshots/quay-vote.jpg) |
| The campus draws 23 kL a day. A pumping cap would cut the available supply from 45 to 20 kL. Do you pay to treat wastewater, buy an emergency supply or change how you cool the servers? | A 25% break would save the company $66,500 a month. The city would collect that much less. With three votes in favour, you need to persuade one more councillor. |

## Quick start

1. Open [Too-Big-to-Cool.html](./Too-Big-to-Cool.html). On GitHub, use **Download raw file** and open the saved file in a desktop browser with WebGL 2.
2. Choose **Just Add AI** for a $90M starting budget, **Dad Owns the Grid** for free construction or **Cash Bonfire** for higher upkeep and a $70M budget.
3. Choose **Start with the crash course** for a guided first month. If you start building on your own, press **Space** to run the clock.

The game, graphics and sound fit in one HTML file. You can play offline without an account, server or installation. Sound starts after you interact with the game.

## How to win

Choose a difficulty at startup to preview your targets. **Goals** on the map shows six conditions for the current campus, with amounts still needed and tips. **Sites** shows progress at every campus. Resuming a save opens the checklist for the selected campus.

| Difficulty | Months operating | Compute sold | Monthly profit | Happiness |
| --- | ---: | ---: | ---: | ---: |
| Easy · Dad Owns the Grid | 12 | 25 | $3M | 55% |
| Standard · Just Add AI | 24 | 45 | $5M | 60% |
| Hard · Cash Bonfire | 36 | 60 | $12M | 75% |

Reach all four minimums at one campus in the same month, hold an expansion permit and have no outstanding council or zoning promises. The operating clock starts when the site opens. There is no deadline. You can keep playing after a win. Existing companies follow their selected difficulty and retain any wins already recorded.

## District maps

The five sites have individual road networks, street-facing parcels and landmarks. Town Centre has 23 lots around a market crossroads. Quarry Road has 27 on limestone terraces. River Bend has 24 across two riverbanks. Pine Ridge has 20 in angled woodland clearings. Signal Quay has 25 on port blocks and freight piers.

The scenery takes inspiration from [Stratford’s brick main streets and market district](https://www.stratford.ca/en/inside-city-hall/resources/CAO-MAYORS-OFFICE/Cooper-Block/20180222-Grand-Trunk-Master-Plan-by-Urban-Strategies-FINAL---AODA.pdf), [Ontario limestone quarries](https://www.ontario.ca/page/find-pits-and-quarries), [Grand River mill towns](https://www.destinationontario.com/en-ca/travel-resources/4-day-ontario-road-trip-grand-river-and-stratford-explorer), [Lake Superior’s north shore](https://www.destinationontario.com/en-ca/travel-resources/ontario-lake-superior-road-trip) and [the Port Lands bridge network](https://www.waterfrontoronto.ca/sites/default/files/documents/02-plfpei-roads-febdrp-compressed.pdf). The game draws all maps locally.

## Map overlays

Select the stacked layers on the right, then switch views in the bottom bar. Select a highlighted lot for building details. Close the overlay with **Close** or Esc.

- **Power** labels available megawatts and each hall’s share of demand including cooling.
- **Water** shows daily supply and use in thousands of litres, plus dry coolers and reuse plants.
- **Condition** shows each building’s maintenance score. Orange marks a repair, green marks preventive protection or a permanent retrofit, and blue marks routine service.
- **Compute** shows server units and extra network capacity. Each campus also starts with a base fibre capacity of 24.
- **Happiness** shows each building’s direct benefit or noise penalty, including proximity to homes. The town total also reflects trust, local priorities and water use.

## The Daily Megawatt

Select the newspaper at the bottom of the map for the full edition. The ticker rotates about every six seconds while the game clock runs. Hover over the headline to hold it. Current stories draw on your campus figures, including utility limits, water consumption, contract penalties, votes and tax savings.

The paper also covers the other campuses you own. Open **Earlier editions** for the local archive. Each site retains up to 32 dated stories, including construction, political decisions and selected monthly results. Reading the paper has no effect on the simulation.

## Meet your neighbours

Cancel the build tool with Esc and click a walker, protester, house, apartment tower or home above a shop. Each resident and councillor has a fixed portrait. Walkers share their portrait’s hair and clothing colours. Opinions respond to current conditions. **Local voices** also lets you browse the 24 residents on small screens.

Open **Sites → Meet the council** to see the seven local representatives. Click a face for the member’s name, priority and projected vote. Zoning and expansion use the same council, and both Maplewick districts share one roster. The total support follows the simulation’s vote rules. Each member’s priorities help decide who backs the proposal. Talking with a resident is informational and costs nothing.

Expansion pledges differ by city. Maplewick wants a trade school, Reedhaven asks for dry cooling, Frostpine favours solar power and Glassport wants a pocket park.

## What happens when you press Play?

When you watch a movie online, a server sends the video to your screen. That computer needs electricity, a way to get rid of heat and a connection to your home. In the game, **compute** counts the work your computers can sell. It’s a made-up unit, so a single number can stand for different kinds of work.

Open **? → Try a change without spending money**. Each comparison uses the same March weather and Standard difficulty. You can explore without changing your company.

| Try this | Watch for |
| --- | --- |
| Add a hall | The library has a limit. Can the extra sales cover upkeep, tax and utilities? |
| Stream video | The same servers earn more. Why does the water meter rise too? |
| Cool with air | Fans can save water on site. Check power use and the neighbours’ reaction. |

[![A before-and-after comparison of streaming video, daily water use, power, jobs, public support and monthly profit](screenshots/streaming.jpg)](screenshots/streaming.jpg)

The [International Energy Agency’s introduction to data centres](https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai) explains what servers, networks and cooling systems do. The [US Department of Energy’s guide to water and energy use](https://www.energy.gov/cmei/femp/articles/guideline-water-and-energy-considerations-during-federal-data-center#page=15) describes the trade-offs between cooling methods. The game uses illustrative figures. Its meter tracks direct site water use and leaves out water used to make chips or generate electricity.

## Your first year

Choose **Start with the crash course** for a six-click tutorial. Follow the gold outline to select a server hall, place it, advance a month, compare customers, sign Maple Streaming and open **Sites**. Finish here or choose **Try inbox & crew** to advance one more month. Check why an AI training run would put the Maple contract at risk, leave it unanswered, meet the crew and inspect your new hall. The walkthrough leaves the offer open and makes no staffing or maintenance purchases.

The first tutorial counts toward your company. You can skip at any point. Select **? → Replay the crash course** for a practice run that leaves your company and saves intact.

1. Follow Wattson’s prompt and place a server hall on a light green parcel. A construction crew finishes it at the start of the next month. Select **Skip to next month** to speed things up.
2. Compare **Contracts**. Each site serves one main customer and can take one temporary compute job alongside it. The library buys up to 12 compute. Once your second hall opens, check whether you can deliver Maple Streaming’s minimum of 18. Missing a minimum costs you money.
3. A third server hall or equivalent upgrade triggers a hearing. Four of seven votes win a permit. Keep any promise you make.
4. Select a building to pause, upgrade or demolish it. Use **More** to find the fibre hub, alternative cooling systems and community buildings. Selecting a top statistic explains it.
5. Open **Goals** for your current targets and the next steps to reach them.

## Operations and people

Select any building to check its condition, operating age, staffing and last six service entries. **Operations & people** under the advisor shows the team across all campuses. Open a site under **Building records** to inspect a particular lot. A building under construction, paused or waiting for zoning does not wear out.

| Inspect a server hall | Find a fault on the map |
| --- | --- |
| [![Server hall with staffing, condition, retrofit and service details](screenshots/service.jpg)](screenshots/service.jpg) | [![Condition overlay showing a substation under repair with spare server capacity nearby](screenshots/condition.jpg)](screenshots/condition.jpg) |

**Upkeep includes routine service.** Crews automatically service assets at 86% condition or lower. A fault can temporarily cut one building’s output. Your crew restores it next month for free. If lost sales outweigh the cost of waiting, check the estimated profit change and pay to restore it immediately. Spare capacity can keep customers online even during a fault.

Eleven building types unlock permanent retrofits after three operating months. A substation can add sectional switches, a server hall can isolate rack bays and a fibre hub can add a separate route. A retrofit improves output at each level and protects against minor outages. Preventive service protects the next three months. Spare parts at the affected campus, a UPS during a grid incident or an experienced crew can also prevent lost output. Major incidents can still cut output by 5% with protection.

| Difficulty | First equipment incident, earliest month | Typical spacing | Restore now, minor / major |
| --- | --- | --- | --- |
| Easy | 20 | 12 months | Free / Free |
| Standard | 14 | 6 months | $0.5M / $1.5M |
| Hard | 8 | 4 months | $0.8M / $2.4M |

The incident calendar covers the whole company. January incidents wait until February. The crew handles one equipment incident at a time, and no fault permanently destroys a building. Routine hiring and repairs require no clicks.

**Your team** can hire relief staff or run a repair drill once every three months. The trade school and apprenticeship requests also build skills. Workplace decisions in the inbox show their effects up front.

- **Morale** below 50 increases wear. Relief shifts help staff recover.
- **Skills** of 55 reduce damage. With 70 skills and at least 60 morale, crews prevent minor outages.
- **Reputation** reflects delivery performance, community promises and incidents handled without disruption. At 70 or higher, customer referrals earn $3M each January.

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

Select **Buy land** to switch straight to the new map. Buying a single lot centres the camera on it. Choose **Review zoning** in the advisor or open **Sites → Zoning** when you’re ready.

New sites stay idle until you secure four zoning votes, or five in Glassport. Public meetings take a month and earn two votes in Glassport and one elsewhere. You can also promise a local benefit or lobby privately. A pledge buys support today and triggers an inspection six months after approval. Add a new facility or upgrade one and keep it operating. Broken promises cost 14 happiness. If the vote fails, you keep the land and can appeal. The later three-hall expansion vote is separate.

**Glassport’s temporary pause** lasts one year. Every January the fictional council finds a new reason to renew it. Check **Inbox → Glassport · Latest council vote** for the roll call. This recurring vote is satire. The 5,000 m² cap includes paused equipment and construction. Each server hall level uses 2,000 m² and each AI level uses 3,000 m².

After zoning, open Signal Quay and choose **Sites → City rules → Permanent exemption**. Pay $12M on Standard and Hard, or claim it free on Easy. Future renewals honour your exemption. You still need the normal expansion permit.

## Events and deadlines

| A small training run | A temporary pause, again |
| --- | --- |
| [![Sam Alden requests spare capacity and the forecast shows how much the library will lose.](screenshots/training.jpg)](screenshots/training.jpg) | [![Livia Chao and Glassport council renew the temporary restriction by six votes to one.](screenshots/renewal.jpg)](screenshots/renewal.jpg) |

The envelope opens **Inbox** for the entire company. The badge counts unread requests. A gold border means one month left to respond. Reading mail pauses time. Ignore or decline requests without penalty.

| Difficulty | Most new requests per year across all sites | Months to reply |
| --- | --- | --- |
| Easy | 2 | 5 |
| Standard | 3 | 4 |
| Hard | 4 | 3 |

Only one optional request opens at a time. Starting in month two, scheduled offers alternate with local stories and rotate among operating sites. A busy month skips its slot. No new mail arrives during another request, an active temporary job, a delivery loss from equipment trouble, a mandatory decision or an urgent promise. Existing saves keep any earlier requests and their original deadlines.

The advisor points to the earliest unfulfilled promise due within two months, including promises at other sites. Scheduled construction counts if it will finish in time. Use **Goals** for all promises at the selected site.

Ordinary banners leave at least one quiet month between them. Repairs that affect deliveries can break that spacing. Repairs covered by spare capacity stay in the newspaper and **Operations & people**. On Easy, favourable external news goes straight to the newspaper and inbox.

- **Business and community requests** can have lasting benefits. A priority job reserves compute ahead of your main customer. Compare the projected change in profit, including fees for missed deliveries. Easy waives temporary batch fees. Off-peak work earns 70% of the quoted rate and only uses idle capacity. Successful work and sponsorships can lead to follow-up benefits.
- **Local stories** come from a deck of 32 per campus. Every third story slot favours workplace decisions when available. Local priorities give relevant voices triple weight. Each story offers three responses.
- **Developing stories** appear in the inbox a month ahead. **Breaking news** affects operating sites automatically. Replay the bulletin from the inbox when it arrives, or check active effects and time remaining there later. The newspaper keeps the local history.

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

### Move a company or keep an offline copy

1. Open **☰ → Export company**. The browser downloads one JSON file containing the company you are playing, including all sites, contracts, inbox items, deadlines, building records and crew progress.
2. Copy the file to the other device. Open the game and choose **Import company or restore backup** on the start screen, or **☰ → Import company** while playing.
3. Select **Choose JSON file**. Check the date, cash, difficulty and sites, then confirm or cancel. A successful import opens the company paused and replaces the autosave. The manual slot stays untouched.

To undo a replacement, open **Import company → Before last import or restore**. There is one undo slot. Restoring a backup puts the displaced autosave there. Keep a separate exported file for anything you want to retain longer.

Files are read locally. The game checks file size (512 KB maximum), version, company structure, site layouts, buildings and active commitments before showing a preview. Import requires available browser storage. If the file fails validation, storage is full or the autosave changes during preview, the game leaves the active company alone. Exports are plain JSON and can be edited, so they do not prove a score or ownership.

### Updates and recovery

Browser slots use `localStorage`. They stay on that device and browser profile. Keep the same scheme, hostname and port when updating a hosted game. Changing the page path alone keeps the slots. Switching domains or moving from a local file to a website uses separate storage. Clearing site data can erase local saves and backups. Private browsing can limit persistence. Export a file before switching devices or clearing data.

Save format v5 is independent of the public release number. When a current slot is empty, the game checks the corresponding v4, v3 and v2 slots. It upgrades a copy in memory and leaves older slots intact. Open **Import company** to preview and recover those originals. A rollback to an earlier game can use that build’s own old slots. It cannot read subsequent v5 progress. Earlier square-grid saves still require the earlier build.

For pre-v4 companies the game initializes building condition and estimates service age from opening dates because older saves did not track pauses. Signal Quay owners whose v2 cap had expired keep a permanent exemption.

For maintainers, keep IDs and lot order stable or migrate them explicitly. Increase the storage version for incompatible changes. For a major rebalance increase both the storage and economy versions. The v5 envelope stores the monthly operating profit at save time. When migrating from an earlier economy revision with that information, a drop in profit grants a temporary company credit. It covers the initial monthly difference in full, then 5/6, 4/6, 3/6, 2/6 and 1/6. It never counts toward a site’s profit target. This release keeps the existing economy unchanged.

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

The tests cover the simulation, win conditions, map geometry, council votes, taxes, the newspaper, inbox, training jobs, save migration, import validation, backup recovery, storage failures, update credits, equipment faults, crew programmes, 36-month comparisons of requests and banners at one and five sites, and ten-year difficulty checks. The builder verifies the SHA-256 digest of the bundled Three.js 0.180.0 library and embeds it with its [MIT licence](vendor/Three-LICENSE.txt). The game generates the maps, portraits and audio locally.

To verify an unchanged checkout against the recorded file hashes, run `sha256sum -c SHA256SUMS` from the repository root.

| Source | What it controls |
| --- | --- |
| `operations.js`, `service-ui.js` | Equipment, maintenance, incidents and staff programmes |
| `desk.js`, `inbox.js` | Temporary jobs, correspondence, follow-ups and news bulletins |
| `sim.js`, `events.js`, `goals.js` | Economics, monthly decisions and win conditions |
| `districts.js`, `parcels.js`, `world.js`, `overlays.js` | Town layouts, picking, 3D scenery and map layers |
| `expansion.js`, `residents.js`, `news.js` | Site purchases, local politics, residents and reporting |
| `saves.js` | Browser storage, portable files, migrations and recovery |
| `game.js`, `tutorial.js`, `art.js`, `shell.html`, `style.css` | Game controls, crash course, artwork and interface |

## Browser previews

[Difficulty](screenshots/difficulty.jpg) · [Goals](screenshots/goals.jpg) · [Power overlay](screenshots/power.jpg) · [Property taxes](screenshots/taxes.jpg) · [The Daily Megawatt](screenshots/megawatt.jpg) · [Town Centre](preview.jpg) · [Quarry Road](screenshots/quarry.jpg) · [River Bend](screenshots/river.jpg) · [Pine Ridge](screenshots/pines.jpg) · [Signal Quay](screenshots/quay.jpg) · [Local voices](screenshots/voices.jpg) · [Glassport council](screenshots/council.jpg)
