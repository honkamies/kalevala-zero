// Pixel-Art Health Orb Drop & Pickup System
// Dropped randomly by defeated enemies to replace automatic healing with active tactical recovery.

import { Player } from './player';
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

export class PickupManager {
  public pickups: HealthPickup[] = [];
  private idCounter: number = 0;

  clear() {
    this.pickups.length = 0;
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

  update(dt: number, player: Player | null, isWall?: (x: number, y: number) => boolean) {
    if (this.pickups.length === 0) return;

    const needsHealth = player !== null && !player.isDead && !player.isDying && player.health < player.maxHealth;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      p.bobPhase += dt * 4.5;

      if (p.life <= 0 || p.collected) {
        this.pickups.splice(i, 1);
        continue;
      }

      // Parabolic pop & bounce physics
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
        // Ground friction
        p.vx *= Math.max(0, 1 - 6.0 * dt);
        p.vy *= Math.max(0, 1 - 6.0 * dt);
      }

      // Apply horizontal velocity with wall safety
      if (Math.abs(p.vx) > 0.01 || Math.abs(p.vy) > 0.01) {
        const nx = p.x + p.vx * dt;
        const ny = p.y + p.vy * dt;
        if (!isWall || !isWall(nx, p.y)) p.x = nx;
        if (!isWall || !isWall(p.x, ny)) p.y = ny;
      }

      // Magnetic pull & pickup when player needs health
      if (needsHealth && player) {
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 0.55 * 0.55) {
          // Collect!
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
  }
}

export const pickupManager = new PickupManager();
