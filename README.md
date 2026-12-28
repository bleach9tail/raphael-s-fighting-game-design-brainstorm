# Elemental Fists

A 3D fighting game. Train your fists, beat giant mythical bosses with punches, weapons and elements, then tame them and ride them into the next fight.

- 4 open worlds with 25 bosses each. The farther you travel from home, the stronger the monsters
- Your home is a small village where the creatures you tamed live. In every world there are 3 more villages and a town to find and save
- Every village has a fire to rest at and travel back to, a trader, and a hunt board with monsters to track down
- 5 elements: water, fire, lightning, wind and nature, each with its own moves
- 6 kinds of weapons with their own stats, upgrades and an element on the blade
- Tame a boss after you beat it. Some join you at full size, and you can saddle and ride those
- Works with a PS5 or Xbox controller, or with mouse and keyboard

![The four worlds](pictures/four-worlds.jpg)

![The game running on a PC](pictures/tv-boss-entrance.jpg)

![Your home village](pictures/home-village.jpg)

![A village in the ice world](pictures/ice-village.jpg)

This is a work in progress.

## What is where

| Folder | What is in it |
|---|---|
| `elemental-fists/` | The game itself. Plain JavaScript and three.js, nothing to build |
| `elemental-fists-steam/` | Turns the game into a Windows app |
| `tests/` | Robot players and checks |
| `tools/` | Scripts that made some of the creatures, weapons and surfaces |
| `pictures/` | Pictures from the game |

## Play it from this folder

```
cd elemental-fists
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome or Edge.

## Make the Windows app

```
cd elemental-fists-steam
npm install
npm run win
python3 -I build/zip.py public
```

The finished app and the zip land in `elemental-fists-steam/out/`.

## Check it

```
bash tests/check.sh
cd tests && npm install
PC=1 node real.js 960 540 full_10.json desk
```

The robot players need Playwright with Chromium. Their pictures land in `tests/shots/`.
The scripts in `tools/` need Blender's Python module and the original models. Tell them where those are with `WORK=/some/folder`.

## Credits

The models, icons and sounds come from many artists who share their work. They are all named in [CREDITS.md](CREDITS.md).
