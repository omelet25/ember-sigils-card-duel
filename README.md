# ember-sigils-card-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/omelet25/ember-sigils-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/omelet25/ember-sigils-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Ember Sigils** — a duelling card game of resonance and nerve, played in
the browser with keyboard and mouse. Three guardians bar three gates;
clear them all in a three-round run with one deck that grows as you go.
32 sigil cards across four suits (Ember burns, Tide guards and draws,
Grove heals and grows, Storm bursts and pierces), told apart by colour
and shape, with Block, Burn, Weak, Vulnerable, Strength and Regen
statuses.

Each turn you have Energy to spend on cards from your hand, then the
guardian acts. Its next move is always telegraphed as its **Intent** —
block the heavy strike, race the mend, punish the charge.
**Resonance:** a second card of the same suit in one turn gains +2
power (a third gains +4). **Harmony:** three different suits in one
turn refunds 1 Energy and draws a card. Every hand is a choice between
chaining one suit and mixing three. Beat a guardian to heal 10 HP and
draft a powerful new card into your deck; lose all HP and the run ends.
Score tracks damage, gates and style.

Controls: click a card to play it and click END TURN; or use keys 1–8
to select, Enter to play, arrow keys to move the selection, Space to
end the turn, Esc to deselect, H for help, M to mute the synthesized
sound. Plain static files, no build step and no network requests; a
`?seed=` query parameter reproduces a deal exactly. MIT licensed — see
`LICENSE`.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000 in a desktop browser
MAKEFUN_OUTPUT_DIR=./out node main.ts
# copies game/ and screenshots/ to ./out and writes ./out/dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
