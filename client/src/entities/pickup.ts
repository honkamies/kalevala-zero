// Pixel-Art Health Orb & Runic Cipher Shard Drop/Pickup System
// - Health Orbs: randomly dropped by defeated enemies (active tactical recovery)
// - Runic Cipher Shards: dropped by defeated Rune Carriers (never expire, must be collected!)

import { Player } from './player';
import { RuneCipherShard } from './puzzle';
import { soundEngine } from '../engine/audio';
import { particleSystem } from '../engine/particles';
import { combatEngine } from '../systems/combat';

export type HealthOrbTier = 'small' | 'large' | 'vitality';

export interface HealthPickup {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  healAmount: number;
  tier: HealthOrbTier;
  life: number;
  maxLife: number;
  bobPhase: number;
  collected: boolean;
}

export interface RuneShardPickup {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  shard: RuneCipherShard;
  bobPhase: number;
  collected: boolean;
}

export class PickupManager {
  public pickups: HealthPickup[] = [];
  public runePickups: RuneShardPickup[] = [];
  private idCounter: number = 0;

  clear() {
    this.pickups.length = 0;
    this.runePickups.length = 0;
  }

  /**
   * Drops a glowing Runic Cipher Shard onto the ground when a Rune Carrier is defeated.
   * Never expires so the player can never soft-lock the sector puzzle.
   */
  spawnRuneShard(x: number, y: number, shard: RuneCipherShard) {
    // Prevent duplicate drops for the same shard
    if (shard.isCollected || this.runePickups.some(r => r.shard === shard)) return;

    this.idCounter++;
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.2 + Math.random() * 0.8;
    this.runePickups.push({
      id: `rune_shard_${this.idCounter}`,
      x,
      y,
      z: 0.35,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      vz: 3.4,
      shard,
      bobPhase: Math.random() * Math.PI * 2,
      collected: false
    });

    particleSystem.emitSparks(x, y, 0.5, '#f59e0b', 10);
    particleSystem.emitRunicGlyph(x, y, '#fde047');
  }

  /**
   * Randomly spawns health orb(s) when an enemy dies.
   * - Standard enemy: 26% chance for a Small Health Orb (~16% max HP, min 18)
   * - Elite enemy:    55% chance for a Large Health Orb (~25% max HP, min 30)
   * - Boss enemy:     100% drops 2-3 Vitality Cores (~28% max HP each, min 35)
   */
  spawnFromEnemy(
    x: number,
    y: number,
    isBoss: boolean,
    isElite: boolean,
    playerMaxHealth: number
  ): boolean {
    if (this.pickups.length >= 40) return false;

    if (isBoss) {
      const count = 2 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const spd = 1.6 + Math.random() * 1.2;
        const healAmount = Math.max(35, Math.round(playerMaxHealth * 0.28));
        this.spawnOrb(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 3.2 + Math.random() * 0.8, healAmount, 'vitality');
      }
      return true;
    }

    const dropChance = isElite ? 0.55 : 0.26;
    if (Math.random() > dropChance) return false;

    const ang = Math.random() * Math.PI * 2;
    const spd = 1.1 + Math.random() * 1.1;
    const tier: HealthOrbTier = isElite ? 'large' : 'small';
    const healAmount = isElite
      ? Math.max(30, Math.round(playerMaxHealth * 0.25))
      : Math.max(18, Math.round(playerMaxHealth * 0.16));

    this.spawnOrb(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 2.6 + Math.random() * 0.6, healAmount, tier);
    return true;
  }

  private spawnOrb(
    x: number,
    y: number,
    vx: number,
    vy: number,
    vz: number,
    healAmount: number,
    tier: HealthOrbTier
  ) {
    this.idCounter++;
    this.pickups.push({
      id: `hp_orb_${this.idCounter}`,
      x,
      y,
      z: 0.25,
      vx,
      vy,
      vz,
      healAmount,
      tier,
      life: 45.0,
      maxLife: 45.0,
      bobPhase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  update(
    dt: number,
    player: Player | null,
    isWall?: (x: number, y: number) => boolean,
    onRuneCollected?: (shard: RuneCipherShard, x: number, y: number) => void
  ) {
    const playerAlive = player !== null && !player.isDead && !player.isDying;
    const needsHealth = playerAlive && player!.health < player!.maxHealth;

    // 1. Update Health Orbs
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      p.bobPhase += dt * 4.5;

      if (p.life <= 0 || p.collected) {
        this.pickups.splice(i, 1);
        continue;
      }

      this.stepPhysics(p, dt, isWall);

      if (needsHealth && player) {
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 0.55 * 0.55) {
          const before = player.health;
          player.health = Math.min(player.maxHealth, player.health + p.healAmount);
          const actualHeal = Math.round(player.health - before);
          p.collected = true;

          soundEngine.playScrapPickup();
          particleSystem.spawn(player.x, player.y, 10, '#10b981');
          combatEngine.addFloatingText(player.x, player.y - 0.5, `+${actualHeal > 0 ? actualHeal : p.healAmount} HP`, 'heal');
          this.pickups.splice(i, 1);
          continue;
        } else if (distSq < 2.6 * 2.6) {
          const dist = Math.sqrt(distSq);
          const pullSpeed = 5.5 + (2.6 - dist) * 2.5;
          p.x += (dx / dist) * pullSpeed * dt;
          p.y += (dy / dist) * pullSpeed * dt;
        }
      }
    }

    // 2. Update Dropped Runic Cipher Shards (never expire!)
    for (let i = this.runePickups.length - 1; i >= 0; i--) {
      const r = this.runePickups[i];
      r.bobPhase += dt * 3.8;

      if (r.collected || r.shard.isCollected) {
        this.runePickups.splice(i, 1);
        continue;
      }

      this.stepPhysics(r, dt, isWall);

      if (playerAlive && player) {
        const dx = player.x - r.x;
        const dy = player.y - r.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 0.78 * 0.78) {
          r.collected = true;
          r.shard.isCollected = true;
          const cx = r.x;
          const cy = r.y;
          this.runePickups.splice(i, 1);
          if (onRuneCollected) {
            onRuneCollected(r.shard, cx, cy);
          }
          continue;
        } else if (distSq < 2.8 * 2.8) {
          const dist = Math.sqrt(distSq);
          const pullSpeed = 5.0 + (2.8 - dist) * 2.8;
          r.x += (dx / dist) * pullSpeed * dt;
          r.y += (dy / dist) * pullSpeed * dt;
        }
      }
    }
  }

  private stepPhysics(
    p: { x: number; y: number; z: number; vx: number; vy: number; vz: number },
    dt: number,
    isWall?: (x: number, y: number) => boolean
  ) {
    if (p.z > 0 || p.vz > 0) {
      p.vz -= 9.8 * dt;
      p.z += p.vz * dt;
      if (p.z <= 0) {
        p.z = 0;
        if (Math.abs(p.vz) > 0.8) {
          p.vz = -p.vz * 0.42;
          p.vx *= 0.65;
          p.vy *= 0.65;
        } else {
          p.vz = 0;
          p.vx = 0;
          p.vy = 0;
        }
      }
    } else {
      p.vx *= Math.max(0, 1 - 6.0 * dt);
      p.vy *= Math.max(0, 1 - 6.0 * dt);
    }

    if (Math.abs(p.vx) > 0.01 || Math.abs(p.vy) > 0.01) {
      const nx = p.x + p.vx * dt;
      const ny = p.y + p.vy * dt;
      if (!isWall || !isWall(nx, p.y)) p.x = nx;
      if (!isWall || !isWall(p.x, ny)) p.y = ny;
    }
  }
}

export const pickupManager = new PickupManager();
