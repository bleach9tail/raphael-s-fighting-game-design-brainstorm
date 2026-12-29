# Buildings

Every world has its own people and its own architecture, modelled in code:

| file | people | world |
| --- | --- | --- |
| `elf.py` | river elves: leaf roofs, pointed arches, gold vines | Greenwood |
| `dwarf.py` | deep smiths: slabs, stepped arches, molten bands | Emberfall |
| `king.py` | white city in the snow: round towers, terraces of small houses | Frosthollow |
| `star.py` | star elves: twisted crystal roofs, floating rings | Stormspire |

- `kit.py`: walls, arches, windows, columns, roofs, stairs and so on. Each point knows its material and how important it is, so far away the fine things are left out.
- `view.py style piece[,piece] out.png`: a quick picture without colours (needs Blender as a Python module, `pip install bpy`).
- `pack.py style [pieces]`: works out the soft shadows and writes (or, with pieces named, adds them to) `elemental-fists/assets/a_<style>.json`.

`elemental-fists/arch.js` reads these files, makes the surfaces and puts the buildings into a world.
`tests/city.js` checks that every door can be reached on foot and that the stairs can be climbed.
