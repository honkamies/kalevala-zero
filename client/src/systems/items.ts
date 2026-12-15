// Procedural Itemization, Affixes, Sockets & Runic Shards (*Riimukivet*)

export type ItemRarity = 'common' | 'augmented' | 'runic' | 'masterwork' | 'relic';
export type ItemSlot = 'mainHand' | 'weapon2' | 'weapon3' | 'weapon4' | 'weapon5' | 'offHand' | 'head' | 'chest' | 'legs' | 'relic';
export type DamageType = 'physical' | 'plasma' | 'frost' | 'shock' | 'void' | 'fire';
export type WeaponCategory = 'heavy_hammer' | 'vibro_blade' | 'plasma_sword' | 'rail_rifle' | 'scatter_shot' | 'runic_harp';

export interface Socket {
  type: 'fire' | 'frost' | 'shock' | 'void' | 'empty';
  filled: boolean;
  bonus?: string;
  element?: string;
}

export interface Item {
  id: string;
  name: string;
  slot?: ItemSlot;
  type: 'weapon' | 'armor' | 'socket_gem' | 'consumable' | 'material';
  weaponCategory?: WeaponCategory;
  rarity: ItemRarity;
  level: number;
  icon: string;
  damage?: number;
  damageType?: DamageType;
  attackSpeed?: number;
  armor?: number;
  healthMax?: number;
  shieldMax?: number;
  energyMax?: number;
  moveSpeed?: number;
  critChance?: number;
  affixes: string[];
  sockets: Socket[];
  description: string;
  naniteValue: number;
  quantity?: number;
  healAmount?: number;
  element?: string;
  bonus?: string;
  // WEAPON UPGRADE & OVERCLOCK SCALING PROPERTIES:
  upgradeLevel?: number;       // Current upgrade rank (0 to 10)
  bonusProjectiles?: number;   // Extra bullets/volleys per shot (+1 to +5)
  spreadAngleBonus?: number;   // Additional spread cone angle in radians (spreads further)
  rangeMultiplier?: number;    // Projectile flight distance and speed multiplier
  shieldDamageBonus?: number;  // Multiplier vs shields and barriers (+40% to +250%)
  areaRadiusBonus?: number;    // AoE splash shockwave radius on impact in meters
}

export class ItemGenerator {
  private static prefixes = [
    { name: 'Overclocked', damageMult: 1.15, type: 'plasma', affix: '+15% Overclocked Damage' },
    { name: 'Cryo-Infused', damageMult: 1.10, type: 'frost', affix: '+10% Frost Dmg & Chill' },
    { name: 'Void-Etched', damageMult: 1.12, type: 'void', affix: '+12% Void Siphon Amp' },
    { name: 'Tesla-Coiled', damageMult: 1.12, type: 'shock', affix: '+12% Shock Chain Dmg' },
    { name: 'Slag-Hardened', armorAdd: 4, affix: '+4 Armor & Fire Resist' },
    { name: 'Nanoweave', shieldAdd: 12, affix: '+12 Shield Capacity' },
    { name: 'Bionic', healthAdd: 16, affix: '+16 Max Vitality' },
    { name: 'Sonic-Harmonic', damageMult: 1.12, type: 'plasma', affix: '+12% Acoustic Resonator Burst' },
    { name: 'Hyper-Kinetic', critAdd: 6, affix: '+6% Critical Kinetic Velocity' },
    { name: 'Magma-Tempered', armorAdd: 6, affix: '+6 Armor & Lava Insulation' },
    { name: 'Astral-Polished', shieldAdd: 16, affix: '+16 Kirjokansi Shield Aegis' }
  ];

  private static suffixes = [
    { name: 'of Sisu', healthAdd: 14, armorAdd: 3, affix: '+14 Vitality & +3 Armor' },
    { name: 'of Väki', damageMult: 1.10, shieldAdd: 10, affix: '+10% Damage & +10 Shield' },
    { name: 'of Nokkela', speedAdd: 2, critAdd: 4, affix: '+4% Crit & Agility Boost' },
    { name: 'of Tieto', energyAdd: 15, affix: '+15 Max Energy & Processing' },
    { name: 'of the Forge', critAdd: 7, affix: '+7% Critical Strike Chance' },
    { name: 'of Tuonela', healthAdd: 12, affix: '+12 Vitality & Underworld Ward' },
    { name: 'of Pohjola', shieldAdd: 14, affix: '+14 Cryo-Shield Matrix' },
    { name: 'of Ilmarinen', armorAdd: 5, affix: '+5 Forged Plating Armor' },
    { name: 'of Ukko', damageMult: 1.12, affix: '+12% High-Voltage Arc Power' }
  ];

  private static baseWeapons = [
    // Plasma Blades & Swords
    { baseName: 'Väki Plasma Slicer', slot: 'mainHand' as ItemSlot, baseDmg: 18, type: 'plasma' as DamageType, icon: 'plasma_sword', weaponCategory: 'plasma_sword' as WeaponCategory },
    { baseName: 'Ukko Thunder-Katana', slot: 'mainHand' as ItemSlot, baseDmg: 20, type: 'shock' as DamageType, icon: 'thunder_blade', weaponCategory: 'plasma_sword' as WeaponCategory },
    { baseName: 'Hiisi Vibro-Dagger', slot: 'mainHand' as ItemSlot, baseDmg: 15, type: 'physical' as DamageType, icon: 'vibro_dagger', weaponCategory: 'vibro_blade' as WeaponCategory },
    { baseName: 'Louhi Frost-Fang Saber', slot: 'mainHand' as ItemSlot, baseDmg: 19, type: 'frost' as DamageType, icon: 'frost_saber', weaponCategory: 'plasma_sword' as WeaponCategory },
    { baseName: 'Tuoni Soul-Cleaver Scythe', slot: 'mainHand' as ItemSlot, baseDmg: 23, type: 'void' as DamageType, icon: 'void_scythe', weaponCategory: 'plasma_sword' as WeaponCategory },

    // Hammers & Kinetic Breakers
    { baseName: 'Slag War-Hammer', slot: 'mainHand' as ItemSlot, baseDmg: 26, type: 'fire' as DamageType, icon: 'slag_hammer', weaponCategory: 'heavy_hammer' as WeaponCategory },
    { baseName: 'Ilmarinen Runic Sledge', slot: 'mainHand' as ItemSlot, baseDmg: 28, type: 'fire' as DamageType, icon: 'runic_sledge', weaponCategory: 'heavy_hammer' as WeaponCategory },
    { baseName: 'Meteorite Kinetic Breaker', slot: 'mainHand' as ItemSlot, baseDmg: 24, type: 'physical' as DamageType, icon: 'kinetic_breaker', weaponCategory: 'heavy_hammer' as WeaponCategory },

    // Firearms & Rail-Guns
    { baseName: 'Scrap Rail-Rifle', slot: 'mainHand' as ItemSlot, baseDmg: 22, type: 'plasma' as DamageType, icon: 'rail_rifle', weaponCategory: 'rail_rifle' as WeaponCategory },
    { baseName: 'Pohjola Cryo-Cannon', slot: 'mainHand' as ItemSlot, baseDmg: 21, type: 'frost' as DamageType, icon: 'cryo_cannon', weaponCategory: 'scatter_shot' as WeaponCategory },
    { baseName: 'Väinö Sonic Pulse-Blaster', slot: 'mainHand' as ItemSlot, baseDmg: 20, type: 'plasma' as DamageType, icon: 'sonic_blaster', weaponCategory: 'rail_rifle' as WeaponCategory },
    { baseName: 'Tuonela Void-Mortar', slot: 'mainHand' as ItemSlot, baseDmg: 27, type: 'void' as DamageType, icon: 'void_mortar', weaponCategory: 'scatter_shot' as WeaponCategory },

    // Staves & Lyric Resonators
    { baseName: 'Runic Arc Scepter', slot: 'mainHand' as ItemSlot, baseDmg: 17, type: 'shock' as DamageType, icon: 'arc_scepter', weaponCategory: 'runic_harp' as WeaponCategory },
    { baseName: 'Virsikannel Lyric Harp', slot: 'mainHand' as ItemSlot, baseDmg: 19, type: 'plasma' as DamageType, icon: 'kantele_resonator', weaponCategory: 'runic_harp' as WeaponCategory },
    { baseName: 'Alinen Magma Staff', slot: 'mainHand' as ItemSlot, baseDmg: 22, type: 'fire' as DamageType, icon: 'magma_staff', weaponCategory: 'runic_harp' as WeaponCategory },
    { baseName: 'Tuonela Void-Spire', slot: 'mainHand' as ItemSlot, baseDmg: 26, type: 'void' as DamageType, icon: 'star_spire', weaponCategory: 'runic_harp' as WeaponCategory },
    { baseName: 'Celestial Star-Spire', slot: 'mainHand' as ItemSlot, baseDmg: 24, type: 'void' as DamageType, icon: 'star_spire', weaponCategory: 'runic_harp' as WeaponCategory },

    // Axes & Halberds
    { baseName: 'Ukonkirves Plasma Axe', slot: 'mainHand' as ItemSlot, baseDmg: 25, type: 'shock' as DamageType, icon: 'plasma_axe', weaponCategory: 'heavy_hammer' as WeaponCategory },
    { baseName: 'Kanteletar Runic Halberd', slot: 'mainHand' as ItemSlot, baseDmg: 23, type: 'physical' as DamageType, icon: 'runic_halberd', weaponCategory: 'plasma_sword' as WeaponCategory }
  ];

  private static baseArmors = [
    // Headgear (Light armor, focuses on shield/sensors)
    { baseName: 'Cyber-Kypärä Visor', slot: 'head' as ItemSlot, baseArmor: 3, icon: 'cyber_visor' },
    { baseName: "Ilmarinen's Smelt-Helm", slot: 'head' as ItemSlot, baseArmor: 5, icon: 'smelt_helm' },
    { baseName: 'Tietäjä Neural Crown', slot: 'head' as ItemSlot, baseArmor: 3, icon: 'neural_crown' },
    { baseName: 'Stalker Optical Hood', slot: 'head' as ItemSlot, baseArmor: 4, icon: 'stalker_hood' },
    { baseName: 'Tuonela Death-Mask', slot: 'head' as ItemSlot, baseArmor: 4, icon: 'death_mask' },
    { baseName: 'Sampo Sensor Array', slot: 'head' as ItemSlot, baseArmor: 5, icon: 'sensor_array' },

    // Chest Armors (Primary armor & vitality plating)
    { baseName: 'Nanoweave Ballistic Carapace', slot: 'chest' as ItemSlot, baseArmor: 8, icon: 'ballistic_carapace' },
    { baseName: 'Väki Power Exoskeleton', slot: 'chest' as ItemSlot, baseArmor: 10, icon: 'power_exoskeleton' },
    { baseName: 'Kantele Resonator Trench-Coat', slot: 'chest' as ItemSlot, baseArmor: 7, icon: 'lyric_coat' },
    { baseName: 'Pohjola Frost Cuirass', slot: 'chest' as ItemSlot, baseArmor: 8, icon: 'frost_cuirass' },
    { baseName: 'Alinen Volcanic Plate', slot: 'chest' as ItemSlot, baseArmor: 9, icon: 'volcanic_plate' },
    { baseName: 'Astral Kirjokansi Mantle', slot: 'chest' as ItemSlot, baseArmor: 11, icon: 'kirjokansi_mantle' },

    // Boots & Greaves (Moderate armor & mobility)
    { baseName: 'Hydraulic Stalker Greaves', slot: 'legs' as ItemSlot, baseArmor: 5, icon: 'stalker_greaves' },
    { baseName: 'Mag-Lev Kinetic Treads', slot: 'legs' as ItemSlot, baseArmor: 4, icon: 'maglev_treads' },
    { baseName: 'Slag-Forged Iron Boots', slot: 'legs' as ItemSlot, baseArmor: 7, icon: 'iron_boots' },
    { baseName: 'Väki Warp Strats', slot: 'legs' as ItemSlot, baseArmor: 4, icon: 'warp_strats' },
    { baseName: 'Tuonela Ghost Walkers', slot: 'legs' as ItemSlot, baseArmor: 5, icon: 'ghost_walkers' },

    // Off-Hands & Shields (Shield generators & bucklers)
    { baseName: 'Frequency Deflector Aegis', slot: 'offHand' as ItemSlot, baseArmor: 6, icon: 'deflector_aegis' },
    { baseName: 'Runic Buckler of Ukko', slot: 'offHand' as ItemSlot, baseArmor: 8, icon: 'shock_buckler' },
    { baseName: 'Harmonic Nanite Dynamo', slot: 'offHand' as ItemSlot, baseArmor: 5, icon: 'nanite_dynamo' },
    { baseName: 'Tuonela Bone Totem', slot: 'offHand' as ItemSlot, baseArmor: 5, icon: 'bone_totem' },
    { baseName: 'Syntysanat Lyric Chime Module', slot: 'offHand' as ItemSlot, baseArmor: 6, icon: 'lyric_chime' },
    { baseName: 'Scrap Plasma Emitter', slot: 'offHand' as ItemSlot, baseArmor: 5, icon: 'plasma_emitter' },

    // Relics & Talismans (Runic resonance matrices)
    { baseName: 'Sampo Shard Matrix', slot: 'relic' as ItemSlot, baseArmor: 3, icon: 'sampo_matrix' },
    { baseName: 'Heart of Louhi', slot: 'relic' as ItemSlot, baseArmor: 4, icon: 'heart_of_louhi' },
    { baseName: "Väinämöinen's Primordial Spark", slot: 'relic' as ItemSlot, baseArmor: 2, icon: 'primordial_spark' },
    { baseName: 'Kantele Singularity Core', slot: 'relic' as ItemSlot, baseArmor: 3, icon: 'kantele_core' },
    { baseName: 'Tuoni Eye of Void', slot: 'relic' as ItemSlot, baseArmor: 4, icon: 'eye_of_void' },
    { baseName: 'Cybernetic Karhu Totem', slot: 'relic' as ItemSlot, baseArmor: 4, icon: 'karhu_totem' },
    { baseName: 'Otava Celestial Compass', slot: 'relic' as ItemSlot, baseArmor: 2, icon: 'celestial_compass' },
    { baseName: 'Iku-Turso Abyssal Pearl', slot: 'relic' as ItemSlot, baseArmor: 4, icon: 'abyssal_pearl' }
  ];

  static generateRandomLoot(itemLevel: number = 1, forceRarity?: ItemRarity): Item {
    // Determine Rarity - tuned down so high tiers are rare achievements
    let rarity: ItemRarity = forceRarity || 'common';
    if (!forceRarity) {
      const roll = Math.random();
      if (roll > 0.99 && itemLevel >= 5) rarity = 'relic';
      else if (roll > 0.94 && itemLevel >= 3) rarity = 'masterwork';
      else if (roll > 0.80) rarity = 'runic';
      else if (roll > 0.50) rarity = 'augmented';
      else rarity = 'common';
    }

    // 60% gear, 20% socket gem, 20% consumable
    const categoryRoll = Math.random();

    if (categoryRoll < 0.2) {
      // Consumables
      const consumables = [
        {
          name: 'Hyper-Nanite Repair Injector',
          heal: 50 + itemLevel * 8,
          icon: 'potion_heal',
          desc: 'Advanced bio-nanites that rapidly regenerate operative vital HP.'
        },
        {
          name: 'Väki Overclock Stimulant',
          heal: 38 + itemLevel * 6,
          icon: 'potion_overclock',
          desc: 'Surges neuro-connectors to overcharge weapons and abilities.'
        },
        {
          name: 'Cryo-Coolant Flask',
          heal: 42 + itemLevel * 7,
          icon: 'potion_coolant',
          desc: 'Absorbs thermal friction to regenerate operative vital HP.'
        },
        {
          name: 'Sampo Scrap Flux Elixir',
          heal: 30 + itemLevel * 5,
          icon: 'potion_scrap',
          desc: 'Infuses operative magnetics, restoring vitality and focus.'
        },
        {
          name: 'Syntysanat Lyric Tonic',
          heal: 45 + itemLevel * 7,
          icon: 'potion_lyric',
          desc: 'Harmonizes runic acoustic matrices to mend bio-circuitry.'
        }
      ];
      const pot = consumables[Math.floor(Math.random() * consumables.length)];

      return {
        id: 'pot_' + Math.random().toString(36).substring(2, 9),
        name: pot.name,
        type: 'consumable',
        rarity: rarity === 'common' ? 'augmented' : rarity,
        level: itemLevel,
        quantity: 1,
        healAmount: pot.heal,
        affixes: [],
        sockets: [],
        icon: pot.icon,
        naniteValue: Math.max(4, Math.round(6 * itemLevel)),
        description: pot.desc
      };
    }

    if (categoryRoll < 0.35) {
      // Socket Gem (Riimukivi)
      const elements: ('frost' | 'fire' | 'shock' | 'void')[] = ['frost', 'fire', 'shock', 'void'];
      const elem = elements[Math.floor(Math.random() * elements.length)];
      const names = {
        frost: 'Pohjola Cryo-Shard',
        fire: "Ilmarinen's Slag-Core",
        shock: "Ukko's Spark Shard",
        void: 'Tuoni Void Resonance Gem'
      };
      const bonuses = {
        frost: '+12 Frost Damage & 20% Chill',
        fire: '+15 Corrupted Burn Proc',
        shock: '+14 Tesla Lightning Arc',
        void: '+10 Void Siphon on Hit'
      };

      return {
        id: 'gem_' + Math.random().toString(36).substring(2, 9),
        name: names[elem],
        type: 'socket_gem',
        rarity: rarity === 'common' ? 'augmented' : rarity,
        level: itemLevel,
        element: elem,
        bonus: bonuses[elem],
        affixes: [bonuses[elem]],
        sockets: [],
        icon: 'gem',
        naniteValue: Math.max(8, Math.round(12 * itemLevel)),
        description: 'A socketable Runic Shard (*Riimukivi*). Infuse into an open socket at the Forge.'
      };
    }

    // Generate Gear (Weapon or Armor)
    const isWeapon = Math.random() > 0.5;
    const affixes: string[] = [];
    let name = '';
    const sockets: Socket[] = [];

    // Socket generation based on rarity
    const maxSockets = rarity === 'relic' ? 3 : rarity === 'masterwork' ? 2 : rarity === 'runic' ? 1 : 0;
    for (let s = 0; s < maxSockets; s++) {
      sockets.push({ type: 'empty', filled: false });
    }

    const rarityMult =
      rarity === 'relic' ? 1.38 :
      rarity === 'masterwork' ? 1.25 :
      rarity === 'runic' ? 1.15 :
      rarity === 'augmented' ? 1.07 : 1.0;

    if (isWeapon) {
      const base = this.baseWeapons[Math.floor(Math.random() * this.baseWeapons.length)];
      let damage = Math.round((base.baseDmg + itemLevel * 2.6) * rarityMult);
      let damageType = base.type;
      let critChance = 5 + (rarity === 'relic' ? 8 : rarity === 'masterwork' ? 4 : 0);
      let armorBonus = 0;
      let healthMax = 0;
      let shieldMax = 0;

      let prefixName = '';
      let suffixName = '';

      if (rarity !== 'common') {
        const p = this.prefixes[Math.floor(Math.random() * this.prefixes.length)];
        prefixName = p.name + ' ';
        affixes.push(p.affix);
        if (p.type) damageType = p.type as DamageType;
        if (p.damageMult) damage = Math.round(damage * p.damageMult);
        if (p.critAdd) critChance += p.critAdd;
        if (p.armorAdd) armorBonus += p.armorAdd;
        if (p.healthAdd) healthMax += p.healthAdd;
        if (p.shieldAdd) shieldMax += p.shieldAdd;
      }

      if (rarity === 'masterwork' || rarity === 'relic' || rarity === 'runic') {
        const s = this.suffixes[Math.floor(Math.random() * this.suffixes.length)];
        suffixName = ' ' + s.name;
        affixes.push(s.affix);
        if (s.damageMult) damage = Math.round(damage * s.damageMult);
        if (s.critAdd) critChance += s.critAdd;
        if (s.armorAdd) armorBonus += s.armorAdd;
        if (s.healthAdd) healthMax += s.healthAdd;
        if (s.shieldAdd) shieldMax += s.shieldAdd;
      }

      name = `${prefixName}${base.baseName}${suffixName}`;

      return {
        id: 'item_' + Math.random().toString(36).substring(2, 9),
        name,
        slot: base.slot,
        type: 'weapon',
        weaponCategory: base.weaponCategory,
        rarity,
        level: itemLevel,
        damage,
        damageType,
        critChance,
        armor: armorBonus > 0 ? armorBonus : undefined,
        healthMax: healthMax > 0 ? healthMax : undefined,
        shieldMax: shieldMax > 0 ? shieldMax : undefined,
        affixes,
        sockets,
        icon: base.icon,
        naniteValue: Math.max(10, Math.round(15 * itemLevel * (rarity === 'relic' ? 3 : rarity === 'masterwork' ? 2 : rarity === 'runic' ? 1.5 : 1))),
        description: `High-grade ${rarity} armament engineered for cosmic wasteland combat.`
      };
    } else {
      const base = this.baseArmors[Math.floor(Math.random() * this.baseArmors.length)];
      let armor = Math.round((base.baseArmor + itemLevel * 1.15) * rarityMult);
      let healthMax = 0;
      let shieldMax = 0;
      let energyMax = 0;
      let moveSpeed = 0;
      let critChance = 0;

      // Slot-specialized base vitals (prevents all 5 armor pieces from stacking massive HP + Shield simultaneously)
      if (rarity !== 'common') {
        if (base.slot === 'chest') {
          healthMax = Math.round((8 + itemLevel * 4.5) * rarityMult);
        } else if (base.slot === 'legs') {
          healthMax = Math.round((5 + itemLevel * 3.0) * rarityMult);
          moveSpeed = 1;
        } else if (base.slot === 'head') {
          shieldMax = Math.round((6 + itemLevel * 3.5) * rarityMult);
        } else if (base.slot === 'offHand') {
          shieldMax = Math.round((8 + itemLevel * 4.5) * rarityMult);
        } else if (base.slot === 'relic') {
          shieldMax = Math.round((5 + itemLevel * 3.0) * rarityMult);
          energyMax = Math.round((8 + itemLevel * 3.0) * rarityMult);
        }
      }

      let prefixName = '';
      let suffixName = '';

      if (rarity !== 'common') {
        const p = this.prefixes[Math.floor(Math.random() * this.prefixes.length)];
        prefixName = p.name + ' ';
        affixes.push(p.affix);
        if (p.armorAdd) armor += p.armorAdd;
        if (p.healthAdd) healthMax += p.healthAdd;
        if (p.shieldAdd) shieldMax += p.shieldAdd;
        if (p.critAdd) critChance += p.critAdd;
      }

      if (rarity === 'masterwork' || rarity === 'relic' || rarity === 'runic') {
        const s = this.suffixes[Math.floor(Math.random() * this.suffixes.length)];
        suffixName = ' ' + s.name;
        affixes.push(s.affix);
        if (s.armorAdd) armor += s.armorAdd;
        if (s.healthAdd) healthMax += s.healthAdd;
        if (s.shieldAdd) shieldMax += s.shieldAdd;
        if (s.energyAdd) energyMax += s.energyAdd;
        if (s.speedAdd) moveSpeed += s.speedAdd;
        if (s.critAdd) critChance += s.critAdd;
      }

      name = `${prefixName}${base.baseName}${suffixName}`;

      return {
        id: 'item_' + Math.random().toString(36).substring(2, 9),
        name,
        slot: base.slot,
        type: 'armor',
        rarity,
        level: itemLevel,
        armor,
        healthMax: healthMax > 0 ? healthMax : undefined,
        shieldMax: shieldMax > 0 ? shieldMax : undefined,
        energyMax: energyMax > 0 ? energyMax : undefined,
        moveSpeed: moveSpeed > 0 ? moveSpeed : undefined,
        critChance: critChance > 0 ? critChance : undefined,
        affixes,
        sockets,
        icon: base.icon,
        naniteValue: Math.max(8, Math.round(12 * itemLevel * (rarity === 'relic' ? 3 : rarity === 'masterwork' ? 2 : rarity === 'runic' ? 1.5 : 1))),
        description: `Protective ${rarity} cybernetic apparel offering tactical mitigation.`
      };
    }
  }
}

export function getWeaponCategory(item?: Item | null): WeaponCategory {
  if (!item) return 'plasma_sword';
  if (item.weaponCategory) return item.weaponCategory;
  const n = ((item.name || '') + ' ' + (item.icon || '')).toLowerCase();
  if (n.includes('hammer') || n.includes('sledge') || n.includes('breaker') || n.includes('axe')) return 'heavy_hammer';
  if (n.includes('dagger') || n.includes('vibro')) return 'vibro_blade';
  if (n.includes('cannon') || n.includes('mortar') || n.includes('scatter') || n.includes('shotgun')) return 'scatter_shot';
  if (n.includes('rifle') || n.includes('blaster') || n.includes('rail')) return 'rail_rifle';
  if (n.includes('harp') || n.includes('scepter') || n.includes('staff') || n.includes('spire') || n.includes('kantele')) return 'runic_harp';
  return 'plasma_sword';
}

export function getWeaponCategoryMeta(category: WeaponCategory): {
  badge: string;
  name: string;
  description: string;
  isCloseQuarters: boolean;
} {
  switch (category) {
    case 'heavy_hammer':
      return {
        badge: '🔨 HEAVY HAMMER',
        name: 'Heavy Hammer & Breaker',
        description: 'Colossal 360° seismic ground quake. Devastating close-up impact (+proximity multiplier).',
        isCloseQuarters: true
      };
    case 'vibro_blade':
      return {
        badge: '🗡️ VIBRO-BLADE',
        name: 'Vibro-Blade & Dagger',
        description: 'Ultra-fast flurry slices with heightened critical strike velocity.',
        isCloseQuarters: true
      };
    case 'plasma_sword':
      return {
        badge: '⚡ PLASMA SWORD',
        name: 'Plasma Blade & Halberd',
        description: 'Sweeping energy blade arc launching piercing kinetic crescent waves.',
        isCloseQuarters: true
      };
    case 'rail_rifle':
      return {
        badge: '🎯 RAIL-RIFLE',
        name: 'Scrap Rail-Rifle',
        description: 'Hyper-velocity linear armor-piercing slug across extreme range.',
        isCloseQuarters: false
      };
    case 'scatter_shot':
      return {
        badge: '💥 SCATTER-CANNON',
        name: 'Scatter-Cannon / Shotgun',
        description: '5-pellet shotgun fan. Moderate range spread, lethal catastrophic point-blank burst.',
        isCloseQuarters: true
      };
    case 'runic_harp':
      return {
        badge: '🎵 LYRIC RESONATOR',
        name: 'Runic Harp & Staves',
        description: 'Harmonic singing verse runes radiating outward with homing/piercing frequencies.',
        isCloseQuarters: false
      };
    default:
      return {
        badge: '⚔️ WEAPON',
        name: 'Standard Armament',
        description: 'Standard combat gear.',
        isCloseQuarters: false
      };
  }
}

// ============================================================================
// ARCHETYPE SIGNATURE STARTER WEAPONS
// ============================================================================
export function getStarterWeaponForArchetype(archetype: string): Item {
  switch (archetype) {
    case 'soturi':
      return {
        id: 'starter_soturi_hammer',
        name: 'Slag War-Hammer',
        slot: 'mainHand',
        type: 'weapon',
        weaponCategory: 'heavy_hammer',
        rarity: 'common',
        level: 1,
        damage: 28,
        damageType: 'fire',
        critChance: 8,
        upgradeLevel: 0,
        bonusProjectiles: 0,
        spreadAngleBonus: 0,
        rangeMultiplier: 1.0,
        shieldDamageBonus: 0.40, // High barrier pulverization
        areaRadiusBonus: 1.2,
        affixes: ['+8 Armor & Fire Resist', '+40% Barrier Pulverization Impact'],
        sockets: [{ type: 'empty', filled: false }],
        icon: 'slag_hammer',
        naniteValue: 40,
        description: 'A heavy forged slag sledge. Unstoppable close-quarters seismic quake impact that pulverizes armor and barriers.'
      };
    case 'korvenraivaaja':
      return {
        id: 'starter_korpi_rifle',
        name: 'Scrap Rail-Rifle',
        slot: 'mainHand',
        type: 'weapon',
        weaponCategory: 'rail_rifle',
        rarity: 'common',
        level: 1,
        damage: 25,
        damageType: 'plasma',
        critChance: 16,
        upgradeLevel: 0,
        bonusProjectiles: 0,
        spreadAngleBonus: 0,
        rangeMultiplier: 1.25, // Naturally extreme range & velocity
        shieldDamageBonus: 0.25,
        areaRadiusBonus: 0.3,
        affixes: ['+16% Critical Kinetic Velocity', '+25% Extended Range & Piercing'],
        sockets: [{ type: 'empty', filled: false }],
        icon: 'rail_rifle',
        naniteValue: 40,
        description: 'Precision magnetic rail rifle capable of extreme-range linear armor piercing slugs with elevated critical strike velocity.'
      };
    case 'tietäjä':
      return {
        id: 'starter_tietaja_spire',
        name: 'Tuonela Void-Spire',
        slot: 'mainHand',
        type: 'weapon',
        weaponCategory: 'runic_harp',
        rarity: 'common',
        level: 1,
        damage: 26,
        damageType: 'void',
        critChance: 10,
        upgradeLevel: 0,
        bonusProjectiles: 0,
        spreadAngleBonus: 0,
        rangeMultiplier: 1.12,
        shieldDamageBonus: 0.35,
        areaRadiusBonus: 1.0,
        affixes: ['+25 Void Siphon on Hit', '+35% Barrier Shredding & Death Ray Channel'],
        sockets: [{ type: 'empty', filled: false }],
        icon: 'star_spire',
        naniteValue: 40,
        description: 'A shadowy void spire channeled from the rivers of Tuonela. Projects a continuous death-ray beam that siphons vitality and shields from foes.'
      };
    case 'runoseppä':
    default:
      return {
        id: 'starter_runo_resonator',
        name: 'Virsikannel Lyric Resonator',
        slot: 'mainHand',
        type: 'weapon',
        weaponCategory: 'runic_harp',
        rarity: 'common',
        level: 1,
        damage: 23,
        damageType: 'shock',
        critChance: 10,
        upgradeLevel: 0,
        bonusProjectiles: 0,
        spreadAngleBonus: 0.16,
        rangeMultiplier: 1.10,
        shieldDamageBonus: 0.35,
        areaRadiusBonus: 0.8,
        affixes: ['+30 Nanite Shield Matrix', 'Harmonic Acoustic Shock Resonance'],
        sockets: [{ type: 'empty', filled: false }],
        icon: 'kantele_resonator',
        naniteValue: 40,
        description: 'Poetry-forged acoustic kantele that projects singing harmonic lyric rune chords, rippling through enemy defenses with chaining shock pulses.'
      };
  }
}

export function isBaseWeaponMatchingArchetype(weapon: Item | undefined | null, archetype: string): boolean {
  if (!weapon || !weapon.id) return false;
  if (weapon.id === 'starter_blade') return false;

  switch (archetype) {
    case 'soturi':
      return weapon.id === 'starter_soturi_hammer' ||
             weapon.weaponCategory === 'heavy_hammer' ||
             weapon.name === 'Slag War-Hammer';
    case 'korvenraivaaja':
      return weapon.id === 'starter_korpi_rifle' ||
             weapon.weaponCategory === 'rail_rifle' ||
             weapon.name === 'Scrap Rail-Rifle';
    case 'tietäjä':
      return weapon.id === 'starter_tietaja_spire' ||
             weapon.id === 'starter_tietaja_staff' ||
             weapon.name === 'Tuonela Void-Spire' ||
             (weapon.damageType === 'void' && weapon.weaponCategory === 'runic_harp');
    case 'runoseppä':
      return weapon.id === 'starter_runo_resonator' ||
             weapon.id === 'starter_runo_slicer' ||
             weapon.name === 'Virsikannel Lyric Resonator' ||
             (weapon.damageType === 'shock' && weapon.weaponCategory === 'runic_harp');
    default:
      return false;
  }
}

// ============================================================================
// WEAPON UPGRADE & OVERCLOCK PROGRESSION SYSTEM
// ============================================================================
export const MAX_WEAPON_UPGRADE_LEVEL = 10;

export function getWeaponUpgradeCost(currentUpgradeLevel: number = 0): number {
  // Tuned upgrade costs requiring deliberate resource investment
  const costs = [95, 175, 280, 420, 600, 820, 1100, 1450, 1900, 2500];
  const idx = Math.min(costs.length - 1, Math.max(0, currentUpgradeLevel));
  return costs[idx];
}

export interface SectorUpgradeCap {
  maxLevel: number;
  sectorName: string;
  nextSectorName?: string;
}

export function getMaxWeaponUpgradeLevelForSector(sectorId?: string): SectorUpgradeCap {
  const sId = sectorId || 'ilman_luominen';
  switch (sId) {
    case 'ilman_luominen':
      return { maxLevel: 1, sectorName: 'Ilman Luominen (Map 1)', nextSectorName: 'Väinölä Wastes' };
    case 'vainola':
      return { maxLevel: 3, sectorName: 'Väinölä Wastes (Map 2)', nextSectorName: 'Pohjola Expanse' };
    case 'pohjola':
      return { maxLevel: 5, sectorName: 'Pohjola Expanse (Map 3)', nextSectorName: 'Tuonela Sub-Levels' };
    case 'tuonela':
      return { maxLevel: 7, sectorName: 'Tuonela Sub-Levels (Map 4)', nextSectorName: 'Alinen Abyss' };
    case 'alinen':
      return { maxLevel: 8, sectorName: 'Alinen Abyss (Map 5)', nextSectorName: 'Ylinen Celestial Forge' };
    case 'ylinen':
    case 'void_dimension':
    default:
      return { maxLevel: 10, sectorName: 'Ylinen Celestial Realm', nextSectorName: undefined };
  }
}

export interface WeaponUpgradePreview {
  currentLevel: number;
  nextLevel: number;
  isMaxLevel: boolean;
  isSectorCapped: boolean;
  sectorCapLevel: number;
  sectorCapMessage?: string;
  cost: number;
  canAfford: boolean;
  damageCurrent: number;
  damageNext: number;
  bulletsCurrent: number;
  bulletsNext: number;
  spreadArcDegCurrent: number;
  spreadArcDegNext: number;
  rangeMultPctCurrent: number;
  rangeMultPctNext: number;
  shieldBonusPctCurrent: number;
  shieldBonusPctNext: number;
  areaRadiusMCurrent: number;
  areaRadiusMNext: number;
}

export function getWeaponUpgradePreview(item: Item, playerScrap: number, sectorId?: string): WeaponUpgradePreview {
  const currentLevel = item.upgradeLevel || 0;
  const isMaxLevel = currentLevel >= MAX_WEAPON_UPGRADE_LEVEL;
  const sectorCap = getMaxWeaponUpgradeLevelForSector(sectorId);
  const isSectorCapped = !isMaxLevel && currentLevel >= sectorCap.maxLevel;
  const nextLevel = Math.min(MAX_WEAPON_UPGRADE_LEVEL, currentLevel + 1);
  const cost = (isMaxLevel || isSectorCapped) ? 0 : getWeaponUpgradeCost(currentLevel);
  const canAfford = playerScrap >= cost && !isMaxLevel && !isSectorCapped;
  const sectorCapMessage = isSectorCapped
    ? `Forge Resonance Cap (+${sectorCap.maxLevel}) reached in ${sectorCap.sectorName}. Advance to ${sectorCap.nextSectorName || 'deeper realms'} to unlock higher overclocks.`
    : undefined;

  const damageCurrent = item.damage || 20;
  const damageNext = isMaxLevel ? damageCurrent : Math.round(damageCurrent * 1.14);

  const isScatter = item.weaponCategory === 'scatter_shot';
  const baseBullets = isScatter ? 5 : 1;
  const bulletsCurrent = baseBullets + (item.bonusProjectiles || Math.floor(currentLevel / 2) * (isScatter ? 2 : 1));
  const bulletsNext = isMaxLevel
    ? bulletsCurrent
    : baseBullets + (Math.floor(nextLevel / 2) * (isScatter ? 2 : 1));

  const spreadArcDegCurrent = Math.round(((item.spreadAngleBonus || (currentLevel * 0.06)) * 180) / Math.PI);
  const spreadArcDegNext = isMaxLevel
    ? spreadArcDegCurrent
    : Math.round(((item.spreadAngleBonus || 0) + 0.08) * 180 / Math.PI);

  const rangeMultPctCurrent = Math.round(((item.rangeMultiplier || (1.0 + currentLevel * 0.12)) - 1.0) * 100);
  const rangeMultPctNext = isMaxLevel
    ? rangeMultPctCurrent
    : Math.round(((item.rangeMultiplier || 1.0) + 0.12 - 1.0) * 100);

  const shieldBonusPctCurrent = Math.round((item.shieldDamageBonus || (currentLevel * 0.20)) * 100);
  const shieldBonusPctNext = isMaxLevel
    ? shieldBonusPctCurrent
    : Math.round(((item.shieldDamageBonus || 0) + 0.20) * 100);

  const areaRadiusMCurrent = Number(((item.areaRadiusBonus || (currentLevel > 0 ? 0.6 + currentLevel * 0.25 : 0))).toFixed(1));
  const areaRadiusMNext = isMaxLevel
    ? areaRadiusMCurrent
    : Number(((item.areaRadiusBonus || 0.6) + 0.25).toFixed(1));

  return {
    currentLevel,
    nextLevel,
    isMaxLevel,
    isSectorCapped,
    sectorCapLevel: sectorCap.maxLevel,
    sectorCapMessage,
    cost,
    canAfford,
    damageCurrent,
    damageNext,
    bulletsCurrent,
    bulletsNext,
    spreadArcDegCurrent,
    spreadArcDegNext,
    rangeMultPctCurrent,
    rangeMultPctNext,
    shieldBonusPctCurrent,
    shieldBonusPctNext,
    areaRadiusMCurrent,
    areaRadiusMNext
  };
}

export function upgradeWeapon(item: Item, playerScrap: number, sectorId?: string): { success: boolean; newScrap: number; error?: string } {
  if (item.type !== 'weapon') {
    return { success: false, newScrap: playerScrap, error: 'Only weapons can be enhanced in the Overclock Anvil.' };
  }

  const currentLevel = item.upgradeLevel || 0;
  if (currentLevel >= MAX_WEAPON_UPGRADE_LEVEL) {
    return { success: false, newScrap: playerScrap, error: 'Weapon is already at maximum overclock (+10).' };
  }

  const sectorCap = getMaxWeaponUpgradeLevelForSector(sectorId);
  if (currentLevel >= sectorCap.maxLevel) {
    return {
      success: false,
      newScrap: playerScrap,
      error: `Forge Realm Resonance limit (+${sectorCap.maxLevel}) reached in ${sectorCap.sectorName}. Advance to ${sectorCap.nextSectorName || 'deeper realms'} to unlock higher overclocks.`
    };
  }

  const cost = getWeaponUpgradeCost(currentLevel);
  if (playerScrap < cost) {
    return { success: false, newScrap: playerScrap, error: `Insufficient Nanite Scrap. Requires ${cost} Scrap.` };
  }

  const nextLevel = currentLevel + 1;
  const isScatter = item.weaponCategory === 'scatter_shot';

  // 1. Upgrade Level
  item.upgradeLevel = nextLevel;
  item.level = (item.level || 1) + 1;

  // 2. Damage Scaling (+14% per rank)
  item.damage = Math.round((item.damage || 20) * 1.14);

  // 3. Bullets / Volleys (+1 projectile at milestones, +2 for scatter-cannons)
  const addBullet = nextLevel % 2 === 0 || nextLevel === 10;
  item.bonusProjectiles = (item.bonusProjectiles || 0) + (addBullet ? (isScatter ? 2 : 1) : 0);

  // 4. Spread Arc (Spreads further to blanket wide rooms)
  item.spreadAngleBonus = Number(((item.spreadAngleBonus || 0) + 0.08).toFixed(3));

  // 5. Range & Projectile Speed (Shoots further)
  item.rangeMultiplier = Number(((item.rangeMultiplier || 1.0) + 0.12).toFixed(3));

  // 6. Shield Shredding & Area Damage (Areal shield damage)
  item.shieldDamageBonus = Number(((item.shieldDamageBonus || 0) + 0.20).toFixed(2));
  item.areaRadiusBonus = Number(((item.areaRadiusBonus || 0.6) + 0.25).toFixed(2));

  // 7. Critical Strike Chance
  item.critChance = (item.critChance || 5) + 2;

  // 8. Nanite Salvage Value
  item.naniteValue = Math.round((item.naniteValue || 40) + cost * 0.55);

  // 9. Update Weapon Name (strip old +N and append new +N)
  const cleanName = item.name.replace(/\s*\+\d+$/, '').trim();
  item.name = `${cleanName} +${nextLevel}`;

  // 10. Update Affixes
  item.affixes = item.affixes.filter(a => !a.startsWith('[+'));
  const rangePct = Math.round((item.rangeMultiplier - 1.0) * 100);
  const shieldPct = Math.round(item.shieldDamageBonus * 100);
  item.affixes.unshift(`[+${nextLevel} Overclock: +${item.bonusProjectiles} Bullets, +${rangePct}% Range, +${shieldPct}% Shield Shred, ${item.areaRadiusBonus}m AoE]`);

  return {
    success: true,
    newScrap: playerScrap - cost
  };
}
