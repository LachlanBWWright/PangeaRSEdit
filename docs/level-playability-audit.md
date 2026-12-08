# Level playability audit by game

The audit compares the game ports' spawn and completion code with the editor's
structural validation, direct preview, and export checks. Missing data that can
break a direct launch is a blocker. Objective checks in editor preview remain
advisory so a designer can test a draft. A published download with a known
target stage also runs objective checks. Unmodified library bytes are checked
using their actual Meta resource, including when metadata authoring is disabled.

Cro-Mag's loader had contradictory identity checks. Its local check required an
empty string, while the shared metadata parser requires a nonempty identity.
The loader now relies on the shared parser. Billy Frontier, Bugdom, Bugdom 2,
and Nanosaur 2 now accept valid formatted or reordered JSON through that same
schema. The original version and game checks still apply to all five loaders.

## Otto Matic

- The rocket player and exit-rocket object have separate completion paths.
  The player rocket can leave after landing or via the Jungle Boss tractor beam
  when the corresponding metadata is enabled. The exit-rocket object's door
  independently reads the Brain Boss and tractor-beam gates and the fuel
  requirement. The check now catches an enabled boss gate on the sole known
  exit when the level lacks the boss and its setup has not already reported that
  problem. Fire and Ice can also use the Ice Saucer.
- The Blob Boss machine is a startup dependency. Brain Portal IDs index an
  eight-entry table. Teleporters require initialization and valid destinations.
  Zipline endpoints, bumper-car areas, and magnet-powerup links are validated
  against their own native mechanisms. Fuel availability depends on pickups
  and gameplay, so no fixed minimum fuel-item count is assumed.
- Port evidence is in `src/Player/Player.c`, `src/Enemies/Enemy_BrainBoss.c`,
  and `src/Items/Powerups.c`.

## Bugdom

- Regular stages complete at an Exit Log. Hive Attack has a flight-specific
  stump path. Queen Bee's true boss uses base zero. Ant King uses the non-decoy
  boss and needs an extinguishing water pipe before normal damage can work.
  An Exit Log offers a separate ground-stage completion route for both bosses.
- The terrain family override also changes item dispatch. Hive doors,
  detonators and linked firecrackers have a separate ID range check in Hive.
  The Ant King profile enables the pipe and its kick interaction. The original
  Ant Hill asset family still supplies its model, even when metadata changes
  the terrain behavior. The audit checks for the water source's presence.
  Placement and whether the player can lure the king into its spray remain
  gameplay checks.
- Port evidence is in `src/Items/Triggers2.c`, `src/Enemies/Enemy_KingAnt.c`,
  `src/Enemies/Enemy_QueenBee.c`, and `src/System/File.c`.

## Bugdom 2

- Plumbing and Gutter enter a tunnel loop with their own bundled `.tun` path.
  Tunnel setup and loop selection read different properties. The time to leave
  the tunnel is determined by progress on that path. A terrain spawn or a
  terrain finish-line marker is unnecessary in this mode.
- Garden, Playroom and Closet can finish at line markers. Sidewalk's line
  markers control snakes, and the Dog House is its ordinary exit. Fido counts
  fleas and ticks in initialization and checks those counters during enemy
  deaths. Both metadata switches must select Fido to consider that alternate
  route configured. Garbage requires glider components by role, Balsa counts
  anthills, and Park requires a hive for its bee-rescue progression.
- Port evidence is in `Source/System/Main.c`, `Source/System/LoadLevel.c`,
  `Source/Player/Player_Terrain.c`, `Source/Player/Player_Tunnel.c`,
  `Source/Player/BalsaPlane.c`, and `Source/Enemies/Enemy_Flea.c` and
  `Enemy_Tick.c`.

## Nanosaur

- Each of the five species must be sent through a time portal. Native egg
  creation ignores an out-of-range species, so such an item cannot supply any
  missing species. Portal marker IDs address eight slots, and the active
  prefix is used by the compass. The editor checks capacity, uniqueness, and
  a consecutive sequence from zero.
- The game reads the separate Meta resource fork. Its reader validates the
  metadata identity and does not substitute a different completion mechanism.
  The required eggs and portal therefore still apply when metadata is present.
- Port evidence is in `src/Items/Pickups.c`, `src/Items/TimePortal.c`, and
  `src/System/File.c`.

## Nanosaur 2

- Adventure needs rescue eggs and an Egg Wormhole. Capture the Flag needs team
  eggs and wormholes. Race uses its own marker setup and lap checkpoints.
  Battle has no race-marker requirement. The mode and marker profile are
  independent. Terrain item profiles also affect which rock assets are safe.
- Terrain initialization scans eggs and indexes a five-color table. Both the
  required and collected totals are unsigned bytes. The validator now rejects
  256 or more eggs of any single color. A total above 255 across several
  colors is valid as long as each color fits.
- Port evidence is in `Source/Terrain/Terrain2.c`, `Source/Items/Eggs.c`, and
  `Source/Player/Player_Terrain.c`.

## Cro-Mag Rally

- The race-scoring predicate uses the selected game mode unless `track.mode`
  overrides scoring. Checkpoint zero is the finish line. After crossing it
  once, the player needs more than half the total checkpoints before another
  crossing counts. Ordinary stock arena validation does not require race
  markers. The export check uses the selected stock track family when no live
  mode is known.
- The direct editor and library launches default to Practice. That mode
  ignores start markers tagged Capture the Flag. Direct preview now requires
  a normal Player 1 start, while generic checks still recognize the two
  disjoint start-marker groups and accept Capture the Flag layouts for export.
  This does not test native multiplayer session startup.
- Port evidence is in `Source/Screens/RaceTimes.c`,
  `Source/Terrain/Checkpoints.c`, `Source/Terrain/Terrain2.c`, and
  `Source/System/Main.c`.

## Billy Frontier

- The `area.mode` override dispatches duel, shootout, stampede, or target
  practice. Duel startup depends on opponent slots for the original area and
  difficulty. Stampede uses a finish line. Target practice constructs its
  targets and does not need a terrain player start.
- Shootout startup assigns the player to spline zero even when the player
  marker was found on terrain. A populated later spline cannot stand in for
  it. Town ends when the spline Walker dies. Swamp can end when the final
  stop-seven enemy dies, including a Tremor Alien supplied by a grave or
  spline. The correct route and stop-line placement still matter during play.
- Port evidence is in `Source/System/Main.c`,
  `Source/System/Areas/Shootout.c`, `Source/Player/Player.c`, and
  `Source/Terrain/Terrain2.c`.

## Mighty Mike

- The player initializer selects the first matching item type 29. The ordinary
  completion path counts bunnies and finishes when the last one is collected.
  An unused finish-line item does not replace that requirement. Scene bonus,
  progression, and bunny-count table overrides do not replace the active
  area's rescue counter.
- Teleporter sources and destinations use separate roles; destination pairing
  and key-array bounds are checked independently of level completion. A key may
  already be in the player's inventory, so requiring every door to have a key
  item on the same map would reject some legitimate layouts.
- Port evidence is in `src/MeAndMo/MyGuy.c`, `src/Misc/Bonus.c` and
  `src/Heart/Cinema.c`.

The bundled-map test checks the original files for all eight games in their
native slots. The title map also receives structural checks. Focused tests
exercise modified maps, independent metadata switches, and runtime counter
boundaries. The Cro-Mag browser test injects a real resource fork and
reads the in-game race state to verify the override for compact and formatted
metadata, plus rejection of metadata for another game. The stock-stage browser
matrix exercises startup and selected gameplay probes for the supported games.
Reachability through edited terrain and full playthroughs remain outside the
coverage of these tests.
