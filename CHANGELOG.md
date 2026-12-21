# Too Big to Cool

## v1.0.1

- A persistent warning lets you retry a failed autosave or export the company still open in your tab.
- Each tab checks for newer browser saves before writing. Browsers with Web Locks also serialize simultaneous writes. If a conflict occurs, export your progress before loading the latest company.

Existing v5 saves work without conversion.

## v1.0.0

The first packaged release includes a guided first month and three difficulty levels. Build a campus, sell computing capacity and win approval to expand. You can keep playing after reaching your goals.

- Buy land across five districts in four fictional cities. Negotiate zoning, property taxes and community commitments.
- Match server demand to power, water and cooling. Inspect buildings, maintain equipment and train your crew.
- Hear from neighbours and councillors, respond to temporary jobs and follow the consequences in The Daily Megawatt.
- Explore the field guide and compare the effects of streaming, adding a hall or changing the cooling system.

### Playing and updating

Use a desktop browser with WebGL 2. GitHub Pages serves `docs/index.html`. The offline file `Too-Big-to-Cool.html` contains the same game.

Saves use format v5. The game can recover compatible v2–v4 browser slots and preserves the originals. Export your company before switching browsers, moving between offline and hosted play or rolling back. Older builds cannot read newer save formats. See [Saves](README.md#saves) for recovery steps.

To restore this code release, use the files at tag `v1.0.0`. Verify an unchanged checkout with `sha256sum -c SHA256SUMS`.
