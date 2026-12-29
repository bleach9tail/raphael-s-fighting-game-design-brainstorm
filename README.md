# Elemental Fists

A 3D fighting game. Train your fists, beat giant mythical bosses with punches, weapons and elements, then tame them and ride them into the next fight.

- 4 huge open worlds, about 2 kilometres across, with 25 bosses each. The farther you travel from home, the stronger the monsters
- Every world has its own great culture: elven kingdoms in the forest, dwarf halls in the lava, a white kingdom in the ice, a sky people among the storms
- 10 villages, 2 cities and a capital in every world to find and save, with a fire to rest at, a trader and a hunt board
- Watch towers that uncover the map, shrines that make you healthier for good, ruins with guarded treasure, and one wonder per world that you see from everywhere
- A big map you can open any time, to see where you have been and to travel
- Your home is a small village where the creatures you tamed live
- Build your own kingdom in every world: houses, towers, a castle and a great wall, with your own flag. It grows from a camp to a kingdom, people move in and it earns things for you
- Ring the war bell and defend your kingdom against waves of monsters, with your towers shooting beside you
- 5 elements: water, fire, lightning, wind and nature, each with its own moves
- 6 kinds of weapons with their own stats, upgrades and an element on the blade
- Glide with a cloth wing, ride columns of wind up to floating islands and find the treasure there
- Race your own ghost on four tracks per world, each with a hidden shortcut
- The Trial: round after round in a circle of light that gets smaller. Take the prize, or risk it for a bigger one
- Perfect timing, long combos and a choice of one of three gifts at every level
- Fire spreads through dry grass. Water puts it out
- Tame a boss after you beat it. Some join you at full size, and you can saddle and ride those
- A storyteller announces every one of the 100 bosses, and the people in the villages talk to you
- Works with a PS5 or Xbox controller, or with mouse and keyboard

![A kingdom you built yourself, one in each world](pictures/kingdoms.jpg)

![The great gates in the mountains of the four worlds](pictures/mountain-gates.jpg)

![Gliding to a floating island](pictures/glider.jpg)

![A race against your own ghost](pictures/ghost-race.jpg)

![The cities of the four worlds](pictures/four-cities.jpg)

![The map uncovers itself while you travel](pictures/world-map.jpg)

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
