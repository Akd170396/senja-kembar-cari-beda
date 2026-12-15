# senja-kembar-cari-beda

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Akd170396/senja-kembar-cari-beda/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Akd170396/senja-kembar-cari-beda/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Senja Kembar — Cari Beda di Dua Lukisan.** A spot-the-difference game across four
hand-painted (procedural canvas) scenes: a sunset harbor, a lantern night market,
a morning tea garden, and a star library. 38 differences in all (8 + 9 + 10 + 11),
each one fair but hidden by design — a shrunken sun, a missing gull, a cat that
left its crate, a clock whose hands moved.

Click a difference on either painting: a gold ring marks it on both, the counter
of what remains ticks down, and a combo builds your score. Wrong clicks cut the
lantern timer; hints pulse a ring on both panels but cost points. Play with the
mouse, or with arrow keys + Enter (Tab switches paintings). H = hint, R = restart,
P = pause, M = sound, N = next scene, 1–4 = jump to a scene. All art and sound are
generated in code — no assets, no network, static files only.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in the entry (copies `game/` and `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=s3svssng&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
