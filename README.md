# Waystones, Weapons & Gravestones — Minecraft Bedrock Add-on

A Minecraft Bedrock Edition add-on (behavior pack + resource pack) that brings three classic survival-server features to any world: **gravestones** that spawn with the dead player's name when someone dies, **custom weapons** (Ruby Sword and Ruby Battleaxe, plus a Waystone Activator tool granted on first spawn), and **waystones** — teleport anchors you place in the world and travel between using a simple `!go <name>` chat command. Everything is driven by official Minecraft scripting APIs, so it works in survival multiplayer worlds, realms and LAN games alike. Note that Geyser (a proxy that lets Bedrock players join Java servers) and minimaps are not part of this add-on, as both are server-side or client-side tools outside what a Bedrock add-on can provide.

## Install

1. Download the `.mcaddon` file from the GitHub releases page.
2. Open it with Minecraft Bedrock Edition (double-click on Windows, or "Open with Minecraft" on mobile).
3. Create or edit a world and activate **both** packs: the behavior pack (BP) and the resource pack (RP).
4. Enable the **Beta APIs experiment** for the world (required for the scripts to run). Cheats are not required.
5. Start the world. New players receive the Ruby Sword, Ruby Battleaxe and Waystone Activator on their first spawn.

### Textures

PNG textures are referenced but must be added by hand into the resource pack:

- `RP/textures/items/ruby_sword.png`
- `RP/textures/items/ruby_battleaxe.png`
- `RP/textures/items/waystone_activator.png`
- `RP/textures/entity/gravestone.png`
- `RP/textures/entity/waystone.png`

Geometry files for the gravestone/waystone entities belong in `RP/models/entity/` (the current client entity files reference `geometry.humanoid.custom`). Until custom geometry is provided, entities use that placeholder model.

## Use

### Gravestones
Nothing to do — when a player dies, a gravestone entity automatically spawns at the death location with the player's name shown above it. Gravestones are indestructible by in-world damage.

### Weapons
- **Ruby Sword**: 9 damage, 1200 durability, enchantable as a sword.
- **Ruby Battleaxe**: 12 damage, 1500 durability, enchantable as an axe.
Both are granted automatically on first spawn and can also be obtained via `/give wwg:ruby_sword` or `/give wwg:ruby_battleaxe`.

### Waystones
1. Sneak and use the **Waystone Activator** on a block to place a waystone entity there.
2. Stand near the waystone (within 4 blocks) and use the activator without sneaking to register it under your name.
3. Type `!go <name>` in chat to teleport to any registered waystone. Using the activator anywhere else lists all known waystones with their coordinates.

## What is not included

- **Minimap**: not achievable inside a Bedrock add-on; use a client mod (e.g., Xaero's) or an external tool.
- **Geyser**: a standalone Java proxy installed on the server to let Bedrock players join a Java server — not something an add-on can ship.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/6b3ad141-1082-4d60-83a1-6ae5558199da?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=6b3ad141-1082-4d60-83a1-6ae5558199da
