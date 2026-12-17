# Free chess review

A free, private chess game review that runs entirely in your browser. Paste a PGN and Stockfish 19 analyses every move, grades it, and a coach explains it in plain words.

## Features

- **Move grades**: Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Miss, Blunder and Forced
- **Coach comments** for every move: what it does (develops, forks, attacks, recaptures, castles), why an error is bad (what the opponent's reply wins, loose pieces, allowed mates), and what was better
- **Game summary** from the coach: how each side played, the costliest moment and the turning point
- **Accuracy** for both players, plus opening, middlegame and endgame accuracy
- **Eval graph**, eval bar, best-move arrows, and clickable best lines and continuations
- **Opening names** from about 3,500 known lines
- **Rating-aware grading**: moves are graded for the players' level (taken from the PGN's `WhiteElo`/`BlackElo`, or typed in). The same slip costs a 900 player fewer winning chances than a 2200 player, so grades and accuracy are gentler at lower ratings. Dropping a piece is still a blunder at every level.
- **What people actually play**: the [Maia](https://maiachess.com) human-move networks predict how often players at your rating would choose each move. Under the board you see the three most popular human choices, and the coach uses it, for example "a natural-looking move that about 40% of players rated around 1200 would play" or "not easy to see: only 5% would find it". Great and Brilliant are no longer given for moves most players would find anyway.
- Keyboard controls: ← → to step through moves, Home/End, F to flip the board

Nothing is uploaded anywhere: Stockfish and Maia run locally in Web Workers.

## How to use

1. Copy your game's PGN (on most chess sites: Share → PGN).
2. Open the page, click **Review a game**, paste the PGN and press **Start review**.

## Run it locally

It's a static site with no build step. Serve the folder with any static web server (the engine's `.wasm` file needs to be served over HTTP, not opened with `file://`):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. It also works on GitHub Pages: Settings → Pages → deploy from the `main` branch.

## How the grades work

Grades and accuracy use public formulas, so results are close to, but not identical with, the big chess sites, whose formulas are private.

- Each move's **loss** is how much it lowers the mover's winning chances (Lichess's win-chance curve on Stockfish's evaluation).
- Best = the engine's top move. Excellent ≤ 2%, Good ≤ 5%, Inaccuracy ≤ 10%, Mistake ≤ 20%, Blunder > 20%.
- **Brilliant**: a best or excellent move that gives up material that can be taken, while not losing.
- **Great**: the engine's top move when the second-best move is much worse (it was the only good move).
- **Miss**: a mistake or blunder right after the opponent erred, failing to punish it.
- **Material rule**: a move that drops 3+ points of material compared with the best line (and loses 2.5+ pawns of evaluation) is a Blunder, 2 points a Mistake, even if one side is already far ahead or behind. Failing to take material the opponent just left hanging is a Miss.
- Evaluation loss in pawns also counts (capped at ±10), so giving pieces away in an already lost position is still flagged.
- **Accuracy**: the Lichess game-accuracy formula (volatility-weighted mean plus harmonic mean of per-move accuracy).
- **Rating**: the win-chance curve is scaled by the player's rating (×0.55 at 500, ×0.85 at 1500, ×1.0 at 2000, up to ×1.1), which changes the loss of every move and so its grade and accuracy. The "rough performance" estimate in the summary always uses the unscaled curve.
- **Human factor (Maia)**: Great and Brilliant also need fewer than half of the players at that level to play the move.

## Maia

`maia.js` runs the nine original Maia networks (1100 to 1900, about 1.3 MB each, in `maia/`, unchanged gzipped lc0 weights from [CSSLab/maia-chess](https://github.com/CSSLab/maia-chess)) in plain JavaScript, without any machine-learning library. Each player's rating picks the nearest network. Ratings below 1100 or above 1900 use the closest one.

## Credits and licence

- Engine: [Stockfish.js](https://github.com/nmrugg/stockfish.js) (Stockfish 19, GPLv3)
- Rules: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
- Pieces: cburnett set by Colin M.L. Burnett (CC BY-SA 3.0)
- Openings: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0)
- Human-move model: [Maia](https://github.com/CSSLab/maia-chess) by the University of Toronto Computational Social Science Lab (GPLv3, see `MAIA-LICENSE.txt`). Network format and move tables from [Leela Chess Zero](https://github.com/LeelaChessZero/lc0) (GPLv3).

Because it ships Stockfish and Maia, this project is released under the GNU GPL v3 (see `LICENSE`).
Not affiliated with any chess website.
