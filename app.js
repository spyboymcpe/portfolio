const DEFAULT_MODS = [
  // MCPE & Minecraft Mods (25 Items)
  { id: "mod-01", name: "OptiFine HD", game: "Minecraft", category: "Mods", subcategory: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://optifine.net/downloads", developer: "sp614x" },
  { id: "mod-02", name: "Sodium", game: "Minecraft", category: "Mods", subcategory: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/sodium", developer: "JellySquid" },
  { id: "mod-03", name: "Iris Shaders", game: "Minecraft", category: "Mods", subcategory: "Graphics", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/iris", developer: "Coderbot" },
  { id: "mod-04", name: "Just Enough Items (JEI)", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/jei", developer: "mezz" },
  { id: "mod-05", name: "JourneyMap", game: "Minecraft", category: "Mods", subcategory: "Map", version: "1.21", status: "Active", featured: false, downloadUrl: "https://journeymap.info/Download", developer: "techbrew" },
  { id: "mod-06", name: "Biomes O' Plenty", game: "Minecraft", category: "Mods", subcategory: "Worldgen", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/biomes-oplenty", developer: "Forstride" },
  { id: "mod-07", name: "Create", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.20.1", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/create", developer: "simibubi" },
  { id: "mod-08", name: "Applied Energistics 2", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://appliedenergistics.org/", developer: "TeamAE" },
  { id: "mod-09", name: "Twilight Forest", game: "Minecraft", category: "Mods", subcategory: "Adventure", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/the-twilight-forest", developer: "Benimatic" },
  { id: "mod-10", name: "Iron's Spells 'n Spellbooks", game: "Minecraft", category: "Mods", subcategory: "Magic", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/irons-spells-n-spellbooks", developer: "Iron431" },
  { id: "mod-11", name: "Litematica", game: "Minecraft", category: "Mods", subcategory: "Building", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/litematica", developer: "masady" },
  { id: "mod-12", name: "Mouse Tweaks", game: "Minecraft", category: "Mods", subcategory: "QoL", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/mouse-tweaks", developer: "YaLTeR" },
  { id: "mod-13", name: "Waystones", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/waystones", developer: "BlayTheNinth" },
  { id: "mod-14", name: "Iron Chests", game: "Minecraft", category: "Mods", subcategory: "Storage", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/iron-chests", developer: "ProgWML6" },
  { id: "mod-15", name: "Botania", game: "Minecraft", category: "Mods", subcategory: "Magic", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://botaniamod.net/", developer: "Vazkii" },
  { id: "mod-16", name: "Chisels & Bits", game: "Minecraft", category: "Mods", subcategory: "Building", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/chisels-bits", developer: "AlgorithmX2" },
  { id: "mod-17", name: "Pam's HarvestCraft 2", game: "Minecraft", category: "Mods", subcategory: "Food", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/pams-harvestcraft-2-food-core", developer: "MatrexsVigil" },
  { id: "mod-18", name: "Storage Drawers", game: "Minecraft", category: "Mods", subcategory: "Storage", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/storage-drawers", developer: "Texelsaur" },
  { id: "mod-19", name: "SecurityCraft", game: "Minecraft", category: "Mods", subcategory: "Security", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/securitycraft", developer: "Geforce132" },
  { id: "mod-20", name: "Farmer's Delight", game: "Minecraft", category: "Mods", subcategory: "Food", version: "1.21", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/farmers-delight", developer: "vectorwing" },
  { id: "mod-21", name: "Curios API", game: "Minecraft", category: "Mods", subcategory: "Library", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/curios", developer: "TheIllusiveC4" },
  { id: "mod-22", name: "Terralith", game: "Minecraft", category: "Mods", subcategory: "Worldgen", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/terralith", developer: "Starmute" },
  { id: "mod-23", name: "Alex's Mobs", game: "Minecraft", category: "Mods", subcategory: "Mobs", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/alexs-mobs", developer: "AlexThe666" },
  { id: "mod-24", name: "Create: Above and Beyond", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.18.2", status: "Active", featured: false, downloadUrl: "https://www.modrinth.com/modpack/create-above-and-beyond", developer: "Simibubi" },
  { id: "mod-25", name: "JEHG (Just Enough HarvestCraft)", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/jehg", developer: "ModDev" },

  // Shaders (20 Items)
  { id: "shader-01", name: "BSL Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "v8.2", status: "Active", featured: true, downloadUrl: "https://bitslablab.com/", developer: "Capttatsu" },
  { id: "shader-02", name: "Complementary Reimagined", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "r5.2", status: "Active", featured: true, downloadUrl: "https://www.complementary.dev/reimagined/", developer: "EminGT" },
  { id: "shader-03", name: "Sildur's Vibrant Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "v1.50", status: "Active", featured: false, downloadUrl: "https://sildurs-shaders.github.io/downloads/", developer: "Sildur" },
  { id: "shader-04", name: "SEUS Renewed", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "v1.0.1", status: "Active", featured: false, downloadUrl: "https://www.sonicether.com/seus/", developer: "Sonic Ether" },
  { id: "shader-05", name: "SEUS PTGI HRR", game: "Minecraft", category: "Shaders", subcategory: "Raytracing", version: "v3", status: "Active", featured: true, downloadUrl: "https://www.patreon.com/sonicether", developer: "Sonic Ether" },
  { id: "shader-06", name: "Apollo RT", game: "Minecraft", category: "Shaders", subcategory: "Raytracing", version: "1.0", status: "Active", featured: false, downloadUrl: "https://www.patreon.com/RRe36", developer: "RRe36" },
  { id: "shader-07", name: "Kappa Shader", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "5.1", status: "Active", featured: false, downloadUrl: "https://www.kappashaders.net/", developer: "RRe36" },
  { id: "shader-08", name: "Continuum Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "2.0.5", status: "Active", featured: false, downloadUrl: "https://continuum.graphics/", developer: "Continuum Team" },
  { id: "shader-09", name: "Chocapic13' Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "9", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/customization/chocapic13-shaders", developer: "Chocapic13" },
  { id: "shader-10", name: "ProjectLUMA", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "1.42", status: "Active", featured: false, downloadUrl: "https://dedelner.net/projectluma/", developer: "deDelner" },
  { id: "shader-11", name: "Lagless Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/lagless", developer: "FPSBooster" },
  { id: "shader-12", name: "Astral Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "2.1", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/astral", developer: "FilipMiljenovic" },
  { id: "shader-13", name: "Tea Shaders", game: "Minecraft", category: "Shaders", subcategory: "Cozy", version: "1.1", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/tea-shaders", developer: "e1emi5" },
  { id: "shader-14", name: "Potato Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/potato-shaders", developer: "Zing" },
  { id: "shader-15", name: "RedHat Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/redhat", developer: "RedHat" },
  { id: "shader-16", name: "Insanity Shader", game: "Minecraft", category: "Shaders", subcategory: "Dark", version: "3.2", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/insanity-shader", developer: "Hezzer" },
  { id: "shader-17", name: "Vanilla Plus Shader", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "2.5", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/vanilla-plus", developer: "Belmu" },
  { id: "shader-18", name: "KUDA Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "v6.5.56", status: "Active", featured: false, downloadUrl: "https://dedelner.net/kuda-shaders/", developer: "DeDelner" },
  { id: "shader-19", name: "Naelego's Cel Shaders", game: "Minecraft", category: "Shaders", subcategory: "Stylized", version: "1.0", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/customization/naelegos-cel-shaders", developer: "Naelego" },
  { id: "shader-20", name: "Ebin Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "1.2", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/ebin", developer: "Cr0a5t" },

  // Skin Packs (15 Items)
  { id: "skin-01", name: "Technoblade Memorial Pack", game: "Minecraft", category: "Skins", subcategory: "PvP", version: "v1", status: "Active", featured: true, downloadUrl: "https://www.minecraftskins.com/", developer: "Community" },
  { id: "skin-02", name: "Dream SMP Members", game: "Minecraft", category: "Skins", subcategory: "Roleplay", version: "v5", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "SkinMasters" },
  { id: "skin-03", name: "Anime Heroes Pack", game: "Minecraft", category: "Skins", subcategory: "Anime", version: "v3", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "OtakuSkins" },
  { id: "skin-04", name: "Cyberpunk 2077 Pack", game: "Minecraft", category: "Skins", subcategory: "Futuristic", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "CyberTeam" },
  { id: "skin-05", name: "Agent & Hitman Pack", game: "Minecraft", category: "Skins", subcategory: "Tactical", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Stealth" },
  { id: "skin-06", name: "Neon Hoodie Boys", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Streetwear" },
  { id: "skin-07", name: "E-Girl Aesthetic Pack", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v4", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Aesthetic" },
  { id: "skin-08", name: "Fantasy Knights & Kings", game: "Minecraft", category: "Skins", subcategory: "Fantasy", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "RoyalForge" },
  { id: "skin-09", name: "Space Astronauts", game: "Minecraft", category: "Skins", subcategory: "Futuristic", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "NASA_Fan" },
  { id: "skin-10", name: "Mob Hybrids Pack", game: "Minecraft", category: "Skins", subcategory: "Monsters", version: "v3", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "MonsterSkin" },
  { id: "skin-11", name: "Halloween Horrors", game: "Minecraft", category: "Skins", subcategory: "Monsters", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "SpookyTeam" },
  { id: "skin-12", name: "Christmas Festive Pack", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Santa" },
  { id: "skin-13", name: "Streamer Legacy Pack", game: "Minecraft", category: "Skins", subcategory: "Roleplay", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "FanArt" },
  { id: "skin-14", name: "Pro PvP Capes Pack", game: "Minecraft", category: "Skins", subcategory: "PvP", version: "v5", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "PvP_God" },
  { id: "skin-15", name: "Gods of Olympus", game: "Minecraft", category: "Skins", subcategory: "Fantasy", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Mythos" },

  // Texture Packs (15 Items)
  { id: "tex-01", name: "Bare Bones Texture Pack", game: "Minecraft", category: "Texture Packs", subcategory: "Clean", version: "v1.20", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/bare-bones", developer: "RobotPantaloons" },
  { id: "tex-02", name: "Faithful 32x", game: "Minecraft", category: "Texture Packs", subcategory: "Default+", version: "1.21", status: "Active", featured: true, downloadUrl: "https://faithful.team/", developer: "Faithful Team" },
  { id: "tex-03", name: "John Smith Legacy", game: "Minecraft", category: "Texture Packs", subcategory: "Medieval", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.johnsmithlegacy.co.uk/", developer: "JohnSmith Team" },
  { id: "tex-04", name: "Sphax PureBDcraft", game: "Minecraft", category: "Texture Packs", subcategory: "Cartoon", version: "1.21", status: "Active", featured: false, downloadUrl: "https://bdcraft.net/", developer: "Sphax" },
  { id: "tex-05", name: "Rodrigo's 8x8 Pack", game: "Minecraft", category: "Texture Packs", subcategory: "Performance", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/rodrigos-8x8-pack", developer: "Rodrigo" },
  { id: "tex-06", name: "Tightfault Revamp", game: "Minecraft", category: "Texture Packs", subcategory: "PvP", version: "1.8.9", status: "Active", featured: true, downloadUrl: "https://www.mediafire.com/", developer: "Tight" },
  { id: "tex-07", name: "Defscape 64x", game: "Minecraft", category: "Texture Packs", subcategory: "HD", version: "1.12", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/defscape", developer: "Duddle" },
  { id: "tex-08", name: "Epic Adventures", game: "Minecraft", category: "Texture Packs", subcategory: "Realistic", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/epic-adventures", developer: "Tempic" },
  { id: "tex-09", name: "Nightshade 16x", game: "Minecraft", category: "Texture Packs", subcategory: "PvP", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "Nightshade" },
  { id: "tex-10", name: "Depixel", game: "Minecraft", category: "Texture Packs", subcategory: "Default+", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/depixel", developer: "Exzipon" },
  { id: "tex-11", name: "ModernArch Realism", game: "Minecraft", category: "Texture Packs", subcategory: "Realistic", version: "1.20", status: "Active", featured: false, downloadUrl: "https://modernarch.net/", developer: "Packmaster" },
  { id: "tex-12", name: "Winthorig", game: "Minecraft", category: "Texture Packs", subcategory: "RPG", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/winthorig-pack", developer: "Thordy" },
  { id: "tex-13", name: "Dokucraft Light", game: "Minecraft", category: "Texture Packs", subcategory: "RPG", version: "1.20", status: "Active", featured: false, downloadUrl: "https://dokucraft.co.uk/", developer: "Dokucraft Team" },
  { id: "tex-14", name: "SenseCraft", game: "Minecraft", category: "Texture Packs", subcategory: "Clean", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/sensecraft", developer: "Sense" },
  { id: "tex-15", name: "FurfSky Reborn", game: "Minecraft", category: "Texture Packs", subcategory: "Hypixel", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://furfsky.net/", developer: "FurfSky Team" },

  // Clients (10 Items)
  { id: "client-01", name: "Lunar Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v3.1.2", status: "Active", featured: true, downloadUrl: "https://lunarclient.com/", developer: "Moonsworth" },
  { id: "client-02", name: "Badlion Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v3.17", status: "Active", featured: true, downloadUrl: "https://client.badlion.net/", developer: "Badlion" },
  { id: "client-03", name: "Fabric Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "0.16.0", status: "Active", featured: true, downloadUrl: "https://fabricmc.net/", developer: "Fabric Team" },
  { id: "client-04", name: "Forge Mod Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "47.2.20", status: "Active", featured: false, downloadUrl: "https://files.minecraftforge.net/", developer: "Forge Team" },
  { id: "client-05", name: "Feather Client", game: "Minecraft", category: "Clients", subcategory: "All-in-one", version: "v2.5", status: "Active", featured: false, downloadUrl: "https://featherclient.gg/", developer: "Feather" },
  { id: "client-06", name: "Hyperium Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v9.4", status: "Active", featured: false, downloadUrl: "https://hyperium.cc/", developer: "Hyperium" },
  { id: "client-07", name: "PvPLounge Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v2.1", status: "Active", featured: false, downloadUrl: "https://pvplounge.net/", developer: "PvPLounge" },
  { id: "client-08", name: "Labymod 4", game: "Minecraft", category: "Clients", subcategory: "All-in-one", version: "4.2.0", status: "Active", featured: false, downloadUrl: "https://labymod.net/", developer: "LabyMedia" },
  { id: "client-09", name: "Salwyrr Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v1.0", status: "Active", featured: false, downloadUrl: "https://salwyrr.com/", developer: "Salwyrr" },
  { id: "client-10", name: "Quilt Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "0.23.0", status: "Active", featured: false, downloadUrl: "https://quiltmc.org/", developer: "Quilt Team" },

  // MC Worlds (15 Items)
  { id: "world-01", name: "Survival Mega Base", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: true, downloadUrl: "https://www.mediafire.com/", developer: "BuilderPro" },
  { id: "world-02", name: "Skyblock Ultimate", game: "Minecraft", category: "Worlds", subcategory: "Skyblock", version: "1.21", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/worlds/skyblock", developer: "NoobCrew" },
  { id: "world-03", name: "Modern City Map", game: "Minecraft", category: "Worlds", subcategory: "City", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "CityBuilder" },
  { id: "world-04", name: "Parkour Paradise", game: "Minecraft", category: "Worlds", subcategory: "Parkour", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "JumpMaster" },
  { id: "world-05", name: "One Block Survival", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/worlds/one-block", developer: "IJAMinecraft" },
  { id: "world-06", name: "Custom Terrain - Alpine", game: "Minecraft", category: "Worlds", subcategory: "Adventure", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Terraform" },
  { id: "world-07", name: "Medieval Kingdom Map", game: "Minecraft", category: "Worlds", subcategory: "Roleplay", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Kingdoms" },
  { id: "world-08", name: "Bedwars Practice Map", game: "Minecraft", category: "Worlds", subcategory: "Minigames", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "PvPer" },
  { id: "world-09", name: "Escape Room: Mystery", game: "Minecraft", category: "Worlds", subcategory: "Puzzle", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.minecraftmaps.com/", developer: "PuzzleMaster" },
  { id: "world-10", name: "Prison Server Spawn", game: "Minecraft", category: "Worlds", subcategory: "Server Hub", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.mc-market.org/", developer: "BuildTeam" },
  { id: "world-11", name: "Redstone Testing World", game: "Minecraft", category: "Worlds", subcategory: "Redstone", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "RedstonePro" },
  { id: "world-12", name: "Space Station Survival", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.minecraftmaps.com/", developer: "Cosmo" },
  { id: "world-13", name: "Zombie Apocalypse City", game: "Minecraft", category: "Worlds", subcategory: "Adventure", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Survivor" },
  { id: "world-14", name: "Creative Plot World", game: "Minecraft", category: "Worlds", subcategory: "Creative", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.spigotmc.org/", developer: "ServerOwner" },
  { id: "world-15", name: "Mega Rollercoaster Park", game: "Minecraft", category: "Worlds", subcategory: "Minigames", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "CoasterFan" }
];

async function seedDefaultMods(db, mods = DEFAULT_MODS) {
  const { collection, doc, setDoc, serverTimestamp } = await import(
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"
  );
  const colRef = collection(db, "mods");

  for (const mod of mods) {
    await setDoc(
      doc(colRef, mod.id),
      { ...mod, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }
}

function renderModsList(container, mods = DEFAULT_MODS, filterCategory = "All") {
  if (!container) return;
  const filtered = filterCategory === "All" 
    ? mods 
    : mods.filter(m => m.category.toLowerCase() === filterCategory.toLowerCase());

  container.innerHTML = filtered
    .map(
      (m) => `
      <div class="mod-card" data-id="${m.id}" data-category="${m.category}">
        <span class="mod-cat-badge">${m.category} - ${m.subcategory}</span>
        <strong>${m.name}</strong>
        <span>Game: ${m.game} • Version: ${m.version}</span>
        <small>Developed by: ${m.developer}</small>
        <a href="${m.downloadUrl}" target="_blank" rel="noopener noreferrer" class="btn-download">Direct Download</a>
      </div>
    `
    )
    .join("");
}
