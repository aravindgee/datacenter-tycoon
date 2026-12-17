# Data Center Tycoon — Too Big to Cool

Open **Too-Big-to-Cool.html** in a current desktop browser with WebGL 2. The entire game is inside the file. No install, server, account or internet connection is required. Sound begins after interaction.

## District maps

The five sites have individual road networks, street-facing parcels and landmarks. Town Centre has 23 lots around a market crossroads. Quarry Road has 27 on limestone terraces. River Bend has 24 across two riverbanks. Pine Ridge has 20 in angled woodland clearings. Signal Quay has 25 on port blocks and freight piers.

These layouts start a new company in a separate browser storage slot. Earlier square-grid saves are left untouched and can only be opened in the earlier build.

The scenery takes inspiration from [Stratford’s brick main streets and market district](https://www.stratford.ca/en/inside-city-hall/resources/CAO-MAYORS-OFFICE/Cooper-Block/20180222-Grand-Trunk-Master-Plan-by-Urban-Strategies-FINAL---AODA.pdf), [Ontario limestone quarries](https://www.ontario.ca/page/find-pits-and-quarries), [Grand River mill towns](https://www.destinationontario.com/en-ca/travel-resources/4-day-ontario-road-trip-grand-river-and-stratford-explorer), [Lake Superior’s north shore](https://www.destinationontario.com/en-ca/travel-resources/ontario-lake-superior-road-trip) and [the Port Lands bridge network](https://www.waterfrontoronto.ca/sites/default/files/documents/02-plfpei-roads-febdrp-compressed.pdf). The game draws all maps locally.

## Meet your neighbours

Cancel the build tool with Esc and click a walker, protester, house, apartment tower or home above a shop. The same person keeps their portrait, while their opinion responds to current conditions. **Local voices** also lets you browse the 24 residents on small screens.

Open **Sites → Meet the council** to see the seven local representatives. Click a face for the member’s name, priority and projected vote. Zoning and expansion use the same council, and both Maplewick districts share one roster. The total support follows the simulation’s vote rules. Each member’s priorities help decide who backs the proposal. Talking with a resident is informational and costs nothing.

Expansion pledges differ by city. Maplewick wants a trade school, Reedhaven asks for dry cooling, Frostpine favours solar power and Glassport wants a pocket park.

## Your first year

New players get a six-click crash course. Follow the gold outline to select a server hall, place it, advance a month, compare customers, sign Maple Streaming and open **Sites**. These actions count toward your company. You can skip at any point. Select **? → Replay the crash course** for a practice run that leaves your company and saves intact.

1. Follow Wattson’s prompt and place a server hall on a light green parcel. A construction crew finishes it at the start of the next month. Select **Skip to next month** to speed things up.
2. Compare **Contracts**. A bigger customer pays for more work, but missing a guaranteed minimum costs you money.
3. A third server hall or equivalent upgrade triggers a hearing. Four of seven votes win a permit. Keep any promise you make.
4. Select a building to pause, upgrade or demolish it. Use **More** to find the fibre hub, alternative cooling systems and community buildings. Selecting a top statistic explains it.
5. Aim to finish a month with 45 compute sold, $5M profit, at least 60% happiness and a permit, with any council promise resolved. You can win from month 24 onward and keep playing.

## Sites and zoning

Open **Sites** below the date. All sites share cash and the clock. Each has independent utilities, customers, public opinion, votes and progress towards its own two-year target. Sites keep earning, spending and building while you visit another map. A hearing can bring you back to the site that needs a decision.

| Site | Standard price | Local trade-off |
| --- | --- | --- |
| Town Centre, Maplewick | Included | Core lots already zoned. Click a sale sign to buy an outer parcel for $4M. One vote covers the annex. |
| Quarry Road, Maplewick | $22M | Dry cooling and a grid connection. An operating trade school earns 5 extra happiness in both Maplewick districts. |
| River Bend, Reedhaven | $34M | A public meeting must finish before filing. Water use over 20 kL/day costs 8 happiness. Reuse adds 5. |
| Pine Ridge, Frostpine | $42M | Grid power costs 20% less. New gas turbines are banned. Parks earn a bonus and cooling towers cost extra goodwill. |
| Signal Quay, Glassport | $60M | Customers pay 15% more. Noise near homes hurts more, clinics help and the first year limits expansion. |

Buying land leaves equipment idle until you secure four zoning votes, or five in Glassport. Public meetings take a month and earn two votes in Glassport and one elsewhere. You can also promise a local benefit or lobby privately. A pledge buys support today and triggers an inspection six months after approval. Add a new facility or upgrade one and keep it operating. Broken promises cost 14 happiness. If the vote fails, you keep the land and can appeal. The later three-hall expansion vote is separate.

**Glassport’s one-year pause** runs from the start of the game through December 2026, even if you have yet to buy Signal Quay. Across all lots, each server hall level uses 2,000 m², each AI level uses 3,000 m², and the limit is 5,000 m². Construction and paused equipment count. Other buildings remain available. The cap lifts automatically in January 2027. The pause follows the shared company calendar.

## Events and deadlines

From month three, a local story normally appears every four months at the active site. The 30 stories cover power, water, noise, labour, customers, supply chains and politics. Voices connected to each city’s priorities are three times as likely to be drawn. Each site goes through its own deck before repeats. Hearings and other milestones can take precedence. Each story has three choices and some consequences last several months.

All owned sites advance on the same clock, including construction, utility changes, public meetings, zoning decisions and promise deadlines. Time stops in dialogs and hidden tabs. Closing the game stops the simulation.

## Controls

Drag to move around, scroll to zoom and press R to rotate. Space toggles the clock. Esc or right-click cancels a building tool. The right-hand controls also support touch. The question mark opens the field guide. Dialogs pause the simulation.

The menu has three difficulty settings, manual save and load, and an autosave slot updated at month boundaries and after decisions. Use **Resume autosave** before advancing time in a new town. Local saves depend on browser storage for local files and may be unavailable in private browsing. Moving the file can make a save inaccessible.

## About the simulation

All cities, maps, land offers, pricing bonuses, character dialogue and council rules are fictional. Compute bundles, finances, job counts and resource values are game mechanics. Many planning, construction and commissioning steps are compressed into one month. A water tower includes a supply agreement and a substation represents a utility connection.

## Build and verify

Run `node test.mjs` and `node build.mjs` from this repository. No npm install is needed. The builder checks the SHA-256 digest of the local Three.js 0.180.0 bundle in `vendor`. It embeds Three.js and its MIT licence, the game code and the stylesheet in one file. A content security policy restricts scripts and styles to the embedded hashes and blocks network connections. Art, buildings and audio are generated locally.

Run `sha256sum -c SHA256SUMS` inside this directory to check the recorded files.

## Browser previews

[Town Centre](preview.jpg) · [Quarry Road](screenshots/quarry.jpg) · [River Bend](screenshots/river.jpg) · [Pine Ridge](screenshots/pines.jpg) · [Signal Quay](screenshots/quay.jpg) · [Local voices](screenshots/voices.jpg) · [Glassport council](screenshots/council.jpg)
