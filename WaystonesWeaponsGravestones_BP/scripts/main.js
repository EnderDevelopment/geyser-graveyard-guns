import { world, system, EquipmentSlot, EntityComponentTypes, ItemStack } from "@minecraft/server";

// ---------- Storage ----------
const DATA_KEY = "wwg:waystones";

function loadData() {
  let raw = world.getDynamicProperty(DATA_KEY);
  if (!raw) raw = world.getDynamicProperty("wwg_waystones"); // migration from old key
  return raw ? JSON.parse(raw) : {};
}

function saveData(data) {
  world.setDynamicProperty(DATA_KEY, JSON.stringify(data));
}

function safeName(id) {
  return id.replace(/[^a-z0-9_\-:.]/gi, "_");
}

// ---------- Item grants (starter weapons) ----------
const WEAPONS = ["wwg:ruby_sword", "wwg:ruby_battleaxe", "wwg:waystone_activator"];

function giveWeapons(player) {
  const inv = player.getComponent("inventory");
  if (!inv) return;
  for (const id of WEAPONS) {
    let has = false;
    for (let i = 0; i < inv.container.size; i++) {
      const it = inv.container.getItem(i);
      if (it && it.typeId === id) { has = true; break; }
    }
    if (!has) {
      try {
        inv.container.addItem(new ItemStack(id, 1));
      } catch (e) {
        world.sendMessage(`§cCould not grant ${id}: ${e}`);
      }
    }
  }
}

world.afterEvents.playerSpawn.subscribe((ev) => {
  if (ev.initialSpawn) {
    system.run(() => giveWeapons(ev.player));
  }
});

// ---------- Gravestones ----------
world.afterEvents.entityDie.subscribe((ev) => {
  const dead = ev.deadEntity;
  if (!dead || dead.typeId !== "minecraft:player") return;

  const loc = dead.location;
  const dim = dead.dimension;

  const spawnLoc = {
    x: Math.floor(loc.x) + 0.5,
    y: Math.floor(loc.y),
    z: Math.floor(loc.z) + 0.5
  };

  try {
    const gravestone = dim.spawnEntity("wwg:gravestone", spawnLoc);
    gravestone.nameTag = `§r§7† ${dead.name}§r`;
    // store the owner so we can find it later
    world.setDynamicProperty(`wwg_grave_${safeName(dead.name)}`, `${Math.floor(loc.x)},${Math.floor(loc.y)},${Math.floor(loc.z)},${dim.id}`);
  } catch (e) {
    world.sendMessage(`§cCould not place gravestone: ${e}`);
  }
});

// ---------- Waystones ----------
// Waystone entity gets tagged when the player uses a waystone_activator while
// looking at (standing near) a waystone entity or its block position.

world.beforeEvents.itemUse.subscribe((ev) => {
  const player = ev.source;
  if (!player || player.typeId !== "minecraft:player") return;
  if (ev.itemStack?.typeId !== "wwg:waystone_activator") return;

  system.run(() => handleWaystoneUse(player));
});

function handleWaystoneUse(player) {
  // find nearest waystone entity within 4 blocks
  let target = null;
  const entities = player.dimension.getEntities({
    location: player.location,
    maxDistance: 4,
    type: "wwg:waystone"
  });
  for (const e of entities) {
    target = e;
    break;
  }

  const data = loadData();
  const myId = safeName(player.name);

  if (!target) {
    // No waystone nearby: list known waystones and offer teleport by name
    const names = Object.keys(data);
    if (names.length === 0) {
      player.sendMessage("§7No waystones registered. Use the activator near a placed waystone to register it.");
      return;
    }
    player.sendMessage("§bKnown waystones:");
    for (const n of names) {
      const w = data[n];
      player.sendMessage(`§f- ${n} §7(${w.x}, ${w.y}, ${w.z})`);
    }
    player.sendMessage("§7Stand near a waystone and use the activator to register, or type §f!go <name>§7 in chat to teleport.");
    return;
  }

  // Register this waystone under the player's chosen name
  const name = myId + "_waystone_" + (target.getDynamicProperty("wwg_name") || target.id.slice(0, 6));
  data[name] = {
    x: Math.floor(target.location.x),
    y: Math.floor(target.location.y),
    z: Math.floor(target.location.z),
    dim: target.dimension.id
  };
  saveData(data);
  target.nameTag = "§bWaystone: " + name;
  player.sendMessage(`§aRegistered waystone §f${name}§a.`);
}

// Chat command: !go <name> to teleport to a registered waystone
world.beforeEvents.chatSend.subscribe((ev) => {
  const msg = ev.message.trim();
  if (!msg.startsWith("!go ")) return;
  ev.cancel = true;
  const player = ev.sender;
  system.run(() => {
    const name = msg.slice(4).trim();
    const data = loadData();
    const w = data[name];
    if (!w) {
      player.sendMessage(`§cWaystone not found: ${name}`);
      return;
    }
    let dim = world.getDimension(w.dim);
    player.teleport({ x: w.x + 0.5, y: w.y + 1, z: w.z + 0.5 }, { dimension: dim });
    player.sendMessage(`§aTeleported to §f${name}§a.`);
  });
});

// ---------- Waystone crafting helper ----------
// Summon a waystone entity by right-clicking with the activator while sneaking
world.beforeEvents.itemUseOn.subscribe((ev) => {
  const player = ev.source;
  if (!player || player.typeId !== "minecraft:player") return;
  if (ev.itemStack?.typeId !== "wwg:waystone_activator") return;
  if (!player.isSneaking) return;

  system.run(() => {
    try {
      const block = ev.block;
      const above = { x: block.x + 0.5, y: block.y + 1, z: block.z + 0.5 };
      player.dimension.spawnEntity("wwg:waystone", above);
      player.sendMessage("§bWaystone placed. Use the activator near it (not sneaking) to register it.");
    } catch (e) {
      player.sendMessage(`§cCould not place waystone: ${e}`);
    }
  });
});
