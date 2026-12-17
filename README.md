# Data Center Tycoon — Too Big to Cool

Open **Too-Big-to-Cool.html** in a current desktop browser with WebGL 2. The entire game is inside the file. No install, server, account or internet connection is required. Sound begins after interaction.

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
| Town Centre, Maple Falls | Included | Core lots already zoned. Click a sale sign to buy an outer parcel for $4M. One vote covers the outer ring. |
| Quarry Road, Maple Falls | $22M | Dry cooling and a grid connection. Residents want training. |
| River Bend, Maple Falls | $34M | Extra fibre and wet cooling. Residents want water reuse. |
| Pine Ridge, Thunder Bay | $42M | Fitted server hall and 20% cheaper grid power. Locals want green space. |
| Port Lands, Toronto | $60M | Fitted hall and 15% higher compute prices. Residents want a clinic. |

Buying land leaves the equipment idle until you secure four zoning votes. Hold a public meeting, promise a local benefit, lobby privately or file straight away. A meeting takes one month. A pledge buys support today and triggers an inspection six months after approval. Add a new facility or upgrade one and keep it operating. Broken promises cost 14 happiness. If the vote fails, you keep the land and can appeal. The later three-hall expansion vote is separate.

## Controls

Drag to move around, scroll to zoom and press R to rotate. Space toggles the clock. Esc or right-click cancels a building tool. The right-hand controls also support touch. The question mark opens the field guide. Dialogs pause the simulation.

The menu has three difficulty settings, manual save and load, and an autosave slot updated at month boundaries and after decisions. Use **Resume autosave** before advancing time in a new town. Local saves depend on browser storage for local files and may be unavailable in private browsing. Moving the file can make a save inaccessible.

## About the simulation

Maple Falls, Ontario is fictional. All maps, land offers, pricing bonuses and council rules are invented for the game, including those in Toronto and Thunder Bay. Characters and headlines are satirical inventions. Compute bundles, finances, job counts and resource values are game mechanics. Many planning, construction and commissioning steps are compressed into one month. A water tower includes a supply agreement and a substation represents a utility connection.

## Build and verify

Run `node test.mjs` and `node build.mjs` from this repository. No npm install is needed. The builder checks the SHA-256 digest of the local Three.js 0.180.0 bundle in `vendor`. It embeds Three.js and its MIT licence, the game code and the stylesheet in one file. A content security policy restricts scripts and styles to the embedded hashes and blocks network connections. Art, buildings and audio are generated locally.

Run `sha256sum -c SHA256SUMS` inside this directory to check the recorded files.
