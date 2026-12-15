// Authentic Hand-Drawn Kalevala Hero & Archetype Painterly Composite Renderer
// Renders the epic Akseli Gallen-Kallela drawn heroes with dynamic War Paint & Neural Implant overlays

import { CharacterAppearance } from '../entities/player';
import { AssetLoader } from './asset_loader';

export class HeroRenderer {
  private static imageCache: Map<string, HTMLImageElement> = new Map();
  private static transparentCache: Map<string, HTMLCanvasElement> = new Map();

  private static normalizeKey(arch: string): string {
    return (arch || 'soturi')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
  }

  static getHeroImage(arch: string): HTMLImageElement | null {
    const cleanArch = this.normalizeKey(arch);
    const key = `hero_${cleanArch}`;
    const cached = AssetLoader.getImage(key) || AssetLoader.getImage(`hero_${arch}`) || AssetLoader.getImage('hero_soturi');
    if (cached) return cached;

    const srcMap: Record<string, string> = {
      soturi: './assets/hero_soturi.jpg',
      runoseppa: './assets/hero_runoseppa.jpg',
      runoseppä: './assets/hero_runoseppa.jpg',
      tietaja: './assets/hero_tietaja.jpg',
      tietäjä: './assets/hero_tietaja.jpg',
      korvenraivaaja: './assets/hero_korvenraivaaja.jpg'
    };
    const src = srcMap[cleanArch] || srcMap[arch] || './assets/hero_soturi.jpg';
    if (this.imageCache.has(src)) {
      const img = this.imageCache.get(src)!;
      return img.complete && img.naturalWidth > 0 ? img : null;
    }
    const img = new Image();
    img.src = src;
    this.imageCache.set(src, img);
    img.onload = () => {
      this.processTransparency(src, img);
    };
    return null;
  }

  static preloadAll() {
    AssetLoader.preloadAll();
  }

  static getTransparentSprite(arch: string): HTMLCanvasElement | null {
    const cleanArch = this.normalizeKey(arch);
    const key = `hero_${cleanArch}`;
    const cached = AssetLoader.getTransparent(key) || AssetLoader.getTransparent(`hero_${arch}`) || AssetLoader.getTransparent('hero_soturi');
    if (cached) return cached;

    const srcMap: Record<string, string> = {
      soturi: './assets/hero_soturi.jpg',
      runoseppa: './assets/hero_runoseppa.jpg',
      runoseppä: './assets/hero_runoseppa.jpg',
      tietaja: './assets/hero_tietaja.jpg',
      tietäjä: './assets/hero_tietaja.jpg',
      korvenraivaaja: './assets/hero_korvenraivaaja.jpg'
    };
    const src = srcMap[cleanArch] || srcMap[arch] || './assets/hero_soturi.jpg';
    if (this.transparentCache.has(src)) {
      return this.transparentCache.get(src)!;
    }
    const img = this.getHeroImage(arch);
    if (img && img.complete && img.naturalWidth > 0) {
      return this.processTransparency(src, img);
    }
    return null;
  }

  private static processTransparency(src: string, img: HTMLImageElement): HTMLCanvasElement {
    const offscreen = document.createElement('canvas');
    const w = img.naturalWidth || 512;
    const h = img.naturalHeight || 512;
    offscreen.width = w;
    offscreen.height = h;

    const octx = offscreen.getContext('2d')!;
    octx.drawImage(img, 0, 0, w, h);

    try {
      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const maxVal = Math.max(r, g, b);

        if (maxVal < 24) {
          data[i + 3] = 0;
        } else if (maxVal < 55) {
          const factor = (maxVal - 24) / 31;
          data[i + 3] = Math.floor(factor * 255);
        }
      }
      octx.putImageData(imgData, 0, 0);
    } catch (e) {
      console.warn('Hero transparency extraction fallback:', e);
    }

    this.transparentCache.set(src, offscreen);
    return offscreen;
  }

  // Draw Hero in Portrait / UI View
  static drawPortrait(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    appearance: CharacterAppearance
  ) {
    ctx.save();
    ctx.translate(cx, cy);

    const arch = appearance.archetype || 'soturi';
    const warPaint = appearance.warPaint || 'ukko_spark';
    const implant = appearance.implant || 'neural_loom';

    const archColors = {
      soturi: { glow: '#38bdf8', aura: 'rgba(56, 189, 248, 0.4)' },
      runoseppä: { glow: '#f97316', aura: 'rgba(249, 115, 22, 0.4)' },
      tietäjä: { glow: '#c084fc', aura: 'rgba(192, 132, 252, 0.4)' },
      korvenraivaaja: { glow: '#10b981', aura: 'rgba(16, 185, 129, 0.4)' }
    }[arch] || { glow: '#38bdf8', aura: 'rgba(56, 189, 248, 0.4)' };

    // 1. Ambient Background Aura
    const half = size / 2;
    const radGrad = ctx.createRadialGradient(0, 0, half * 0.3, 0, 0, half * 0.95);
    radGrad.addColorStop(0, archColors.aura);
    radGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radGrad;
    ctx.fillRect(-half, -half, size, size);

    // 2. Draw Authentic Hand-Drawn Hero Portrait
    const img = this.getHeroImage(arch);
    if (img) {
      ctx.save();
      // Rounded corner clip
      ctx.beginPath();
      ctx.roundRect(-half + 4, -half + 4, size - 8, size - 8, [6]);
      ctx.clip();
      ctx.drawImage(img, -half + 4, -half + 4, size - 8, size - 8);
      ctx.restore();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-half, -half, size, size);
    }

    // 3. War Paint / Cyber-Rune Overlays on Drawn Hero
    this.drawWarPaintOverlays(ctx, 0, -half * 0.15, size * 0.007, warPaint);

    // 4. Neural Implant Overlays on Drawn Hero
    this.drawImplantOverlays(ctx, 0, -half * 0.15, size * 0.007, implant);

    // 5. Heroic Archetype Outer Frame & Runic Corners
    ctx.strokeStyle = archColors.glow;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-half + 4, -half + 4, size - 8, size - 8);

    ctx.restore();
  }

  // Draw Hero in Isometric World Gameplay with Full Procedural Pixel Animation Rig
  static drawInGameHero(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    appearance: CharacterAppearance,
    options?: {
      isMoving?: boolean;
      walkTimer?: number;
      idleTimer?: number;
      isHurt?: boolean;
      isFacingLeft?: boolean;
      isCharging?: boolean;
      isDying?: boolean;
      attackSwingProgress?: number;
      isDodging?: boolean;
    }
  ) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));

    const isMoving = !!options?.isMoving;
    const walkT = options?.walkTimer || 0;
    const idleT = options?.idleTimer || (performance.now() * 0.001);
    const swingP = options?.attackSwingProgress || 0;
    const isAttacking = swingP > 0 && swingP < 1;

    if (options?.isDying) {
      const jitterX = Math.round((Math.random() - 0.5) * 6 * scale);
      const jitterY = Math.round((Math.random() - 0.5) * 6 * scale);
      ctx.translate(jitterX, jitterY);
    }

    if (options?.isFacingLeft) {
      ctx.scale(-1, 1);
    }

    const arch = appearance.archetype || 'soturi';
    const warPaint = appearance.warPaint || 'ukko_spark';
    const implant = appearance.implant || 'neural_loom';

    const sprite = this.getTransparentSprite(arch) || this.getHeroImage(arch);
    const spriteSize = Math.max(42, Math.round(72 * scale));
    const hx = Math.round(-spriteSize / 2);
    const hy = Math.round(-spriteSize * 0.85);
    const px = Math.max(1, Math.round(2 * scale));

    // --- PROCEDURAL SQUASH, STRETCH & GAIT KINEMATICS ---
    let bodyScaleX = 1.0;
    let bodyScaleY = 1.0;
    let bodyTilt = 0;
    let bodyOffsetX = 0;
    let bodyOffsetY = 0;

    if (isMoving && !options?.isDodging && !options?.isDying) {
      const stride = Math.sin(walkT);
      const stepBounce = Math.abs(Math.cos(walkT));
      // Squash slightly on footplant, stretch at push-off
      bodyScaleX = 1.0 + (1 - stepBounce) * 0.065 - stepBounce * 0.04;
      bodyScaleY = 1.0 - (1 - stepBounce) * 0.055 + stepBounce * 0.055;
      bodyTilt = stride * 0.085 + 0.04; // slight forward run lean
      bodyOffsetY = Math.round(-stepBounce * 3.5 * scale);
    } else if (!options?.isDying) {
      // Organic idle breathing
      const breath = Math.sin(idleT * 2.8);
      bodyScaleY = 1.0 + breath * 0.028;
      bodyScaleX = 1.0 - breath * 0.018;
    }

    if (options?.isCharging) {
      // Coiled power crouch
      bodyScaleX *= 1.08;
      bodyScaleY *= 0.91;
      bodyOffsetY += Math.round(3 * scale);
    }

    if (isAttacking) {
      // Dynamic attack lunge & torso twist
      const swingCurve = Math.sin(swingP * Math.PI);
      bodyOffsetX += Math.round(swingCurve * 6 * scale);
      bodyTilt += swingCurve * 0.16;
      bodyScaleX *= 1.0 + swingCurve * 0.10;
      bodyScaleY *= 1.0 - swingCurve * 0.06;
    }

    if (options?.isHurt) {
      // Crisp hit knockback recoil
      bodyTilt -= 0.14;
      bodyOffsetX -= Math.round(3 * scale);
      bodyScaleX *= 0.92;
      bodyScaleY *= 1.08;
    }

    const cloakColors: Record<string, { main: string; trim: string }> = {
      soturi: { main: '#1e3a5f', trim: '#38bdf8' },
      'runoseppä': { main: '#5c240a', trim: '#f59e0b' },
      'tietäjä': { main: '#3b1566', trim: '#c084fc' },
      korvenraivaaja: { main: '#0c4a38', trim: '#10b981' }
    };
    const cPal = cloakColors[arch] || cloakColors.soturi;

    // 0A. Animated Trailing Pixel Cloak / Scarf (drawn behind torso)
    if (!options?.isDying && !options?.isDodging) {
      const flutter = isMoving
        ? Math.sin(walkT * 1.5) * 4 * scale
        : Math.sin(idleT * 3.2) * 2 * scale;
      const trailLen = (isMoving ? 14 : 8) * scale;
      const shoulderX = Math.round(-spriteSize * 0.18);
      const shoulderY = Math.round(hy + spriteSize * 0.42 + bodyOffsetY);

      ctx.fillStyle = cPal.main;
      ctx.fillRect(Math.round(shoulderX - trailLen * 0.55), shoulderY, Math.round(trailLen * 0.65), px * 3);
      ctx.fillRect(Math.round(shoulderX - trailLen), Math.round(shoulderY + px * 2 + flutter * 0.45), Math.round(trailLen * 0.6), px * 3);
      ctx.fillStyle = cPal.trim;
      ctx.fillRect(Math.round(shoulderX - trailLen), Math.round(shoulderY + px * 4 + flutter * 0.45), Math.round(trailLen * 0.55), px);
    }

    // 0B. Animated Pixel Boots / Striding Legs (grounded beneath sprite!)
    if (!options?.isDying && !options?.isDodging) {
      const legSwing = isMoving ? Math.sin(walkT) * 7 * scale : 0;
      const leftLift = isMoving ? Math.max(0, Math.sin(walkT)) * 4.5 * scale : 0;
      const rightLift = isMoving ? Math.max(0, -Math.sin(walkT)) * 4.5 * scale : 0;
      const hipY = Math.round(-6 * scale);

      // Back leg
      const bx = Math.round(-5 * scale - legSwing);
      const by = Math.round(hipY - rightLift);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx - px, by - px * 2, px * 3, px * 3);
      ctx.fillStyle = cPal.trim;
      ctx.fillRect(bx - px, by, px * 3, px);

      // Front leg
      const fx = Math.round(4 * scale + legSwing);
      const fy = Math.round(hipY - leftLift);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(fx - px, fy - px * 2, px * 3, px * 3);
      ctx.fillStyle = cPal.trim;
      ctx.fillRect(fx - px, fy, px * 3, px);
    }

    // 1. Draw Animated Hero Body Sprite (anchored at feet for natural squash/tilt)
    ctx.save();
    ctx.translate(bodyOffsetX, bodyOffsetY);
    ctx.rotate(bodyTilt);
    ctx.scale(bodyScaleX, bodyScaleY);

    if (sprite) {
      ctx.drawImage(sprite, hx, hy, spriteSize, spriteSize);

      // Fast GPU-friendly Hurt / Dying Flash (NO ctx.filter software stall!)
      if (options?.isHurt || options?.isDying) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = options?.isDying ? 0.55 : 0.48;
        ctx.drawImage(sprite, hx, hy, spriteSize, spriteSize);
        ctx.restore();
      }

      if (options?.isDying) {
        for (let a = 0; a < 4; a++) {
          ctx.beginPath();
          ctx.moveTo(hx + Math.random() * spriteSize, hy + Math.random() * spriteSize);
          ctx.lineTo(hx + Math.random() * spriteSize, hy + Math.random() * spriteSize);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = Math.max(1, Math.round(1.8 * scale));
          ctx.stroke();
        }
      }
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(-12 * scale), Math.round(-34 * scale), Math.round(24 * scale), Math.round(28 * scale));
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(1, Math.round(2 * scale));
      ctx.strokeRect(Math.round(-12 * scale), Math.round(-34 * scale), Math.round(24 * scale), Math.round(28 * scale));
    }

    // 2. War Paint & Neural Implant Overlays (attached to animated torso!)
    const headY = hy + spriteSize * 0.35;
    this.drawWarPaintOverlays(ctx, 0, headY, scale * 0.65, warPaint);
    this.drawImplantOverlays(ctx, 0, headY, scale * 0.65, implant);

    // 3. Animated Held Pixel Weapon (bobs with stride, swings on attack!)
    if (!options?.isDying && !options?.isDodging) {
      const handX = Math.round(spriteSize * 0.24);
      const handY = Math.round(hy + spriteSize * 0.56);
      const wBob = isMoving ? Math.sin(walkT + 0.8) * 2.5 * scale : Math.sin(idleT * 2.4) * 1.2 * scale;
      const wRot = isAttacking
        ? -0.9 + swingP * 2.1
        : (isMoving ? Math.sin(walkT) * 0.18 : Math.sin(idleT * 2.0) * 0.05);

      ctx.save();
      ctx.translate(handX, Math.round(handY + wBob));
      ctx.rotate(wRot);
      if (arch === 'soturi') {
        // Runic Plasma Blade
        ctx.fillStyle = '#475569';
        ctx.fillRect(-px, -px * 2, px * 2, px * 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-px * 0.5, -px * 10, px * 1.5, px * 8);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(0, -px * 10, Math.max(1, px * 0.6), px * 7);
      } else if (arch === 'runoseppä') {
        // Forged Ukonvasara Cyber-Hammer
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-px * 0.5, -px * 7, px, px * 9);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-px * 3, -px * 9, px * 6, px * 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-px * 2, -px * 8.5, px * 4, px);
      } else if (arch === 'tietäjä') {
        // Runic Void Crystal Staff
        ctx.fillStyle = '#581c87';
        ctx.fillRect(-px * 0.5, -px * 8, px, px * 11);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-px * 1.5, -px * 10, px * 3, px * 3);
        ctx.fillStyle = '#f3e8ff';
        ctx.fillRect(-px * 0.5, -px * 9.5, px, px);
      } else {
        // Korvenraivaaja Rail-Carbine
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-px * 2, -px * 1.5, px * 8, px * 2.5);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(px * 2, -px, px * 4, px);
      }
      ctx.restore();
    }

    ctx.restore(); // end torso transform

    // 4. Runoseppä Specific: Orbiting Lyrical Poetry Symbols (NO shadowBlur!)
    if (arch === 'runoseppä' && !options?.isDying) {
      const now = performance.now() * 0.0025;
      const runes = ['⌘', '⚡', '☼', '☽', '★', '۞'];
      ctx.save();
      ctx.font = `bold ${Math.max(8, Math.floor(8.5 * scale))}px "Share Tech Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let idx = 0; idx < runes.length; idx++) {
        const ang = now * 1.6 + (idx * (Math.PI * 2 / runes.length));
        const rx = Math.round(Math.cos(ang) * (20 * scale));
        const ry = Math.round(hy + spriteSize * 0.5 + Math.sin(ang) * (9 * scale));
        ctx.fillStyle = idx % 2 === 0 ? '#fde047' : '#34d399';
        ctx.fillText(runes[idx], rx, ry);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Dedicated War Paint Overlay Generator
  private static drawWarPaintOverlays(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    s: number,
    warPaint: string
  ) {
    ctx.save();
    ctx.translate(ox, oy);

    if (warPaint === 'ukko_spark') {
      // Ukko's Spark: Twin Electric-Cyan Lightning Streaks
      ctx.beginPath();
      ctx.moveTo(-9 * s, -12 * s);
      ctx.lineTo(-6 * s, -2 * s);
      ctx.lineTo(-10 * s, 8 * s);

      ctx.moveTo(9 * s, -12 * s);
      ctx.lineTo(6 * s, -2 * s);
      ctx.lineTo(10 * s, 8 * s);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4 * s;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 0;
      ctx.stroke();

      // White hot bolt core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1 * s;
      ctx.stroke();
      ctx.shadowBlur = 0;

    } else if (warPaint === 'otava_constellation') {
      // Otava Seven Stars: 7 Gold Constellation Points
      const stars = [
        { x: -8 * s, y: -10 * s },
        { x: -3 * s, y: -12 * s },
        { x: 3 * s, y: -12 * s },
        { x: 8 * s, y: -9 * s },
        { x: 6 * s, y: -2 * s },
        { x: 0 * s, y: 1 * s },
        { x: -6 * s, y: 3 * s }
      ];

      // Connecting lines
      ctx.beginPath();
      stars.forEach((st, idx) => {
        if (idx === 0) ctx.moveTo(st.x, st.y);
        else ctx.lineTo(st.x, st.y);
      });
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();

      // Glowing star nodes
      stars.forEach(st => {
        ctx.beginPath();
        ctx.arc(st.x, st.y, 2.2 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#facc15';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 0;
        ctx.fill();
      });
      ctx.shadowBlur = 0;

    } else if (warPaint === 'tuoni_brand') {
      // Tuoni Brand: Necrotic Purple Eye Sigil
      ctx.beginPath();
      ctx.arc(-6 * s, -2 * s, 6 * s, 0, Math.PI * 2);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.2 * s;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6 * s, -11 * s);
      ctx.lineTo(-6 * s, 7 * s);
      ctx.stroke();
      ctx.shadowBlur = 0;

    } else if (warPaint === 'kipina_crest') {
      // Kipinä Crest: Blazing Thermal Forehead Flame
      ctx.beginPath();
      ctx.moveTo(-8 * s, -6 * s);
      ctx.lineTo(0, -16 * s);
      ctx.lineTo(8 * s, -6 * s);
      ctx.lineTo(0, -9 * s);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-4 * s, -6 * s);
      ctx.lineTo(0, -13 * s);
      ctx.lineTo(4 * s, -6 * s);
      ctx.closePath();
      ctx.fillStyle = '#fef08a';
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // Dedicated Neural Implant Overlay Generator
  private static drawImplantOverlays(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    s: number,
    implant: string
  ) {
    ctx.save();
    ctx.translate(ox, oy);

    if (implant === 'optic_hud') {
      // Cybernetic Optic HUD: Laser Monocle with Rotating Reticle
      ctx.beginPath();
      ctx.arc(-6 * s, -2 * s, 6.5 * s, 0, Math.PI * 2);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2 * s;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Crosshair Reticle
      ctx.beginPath();
      ctx.moveTo(-10 * s, -2 * s);
      ctx.lineTo(-2 * s, -2 * s);
      ctx.moveTo(-6 * s, -6 * s);
      ctx.lineTo(-6 * s, 2 * s);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();
      ctx.shadowBlur = 0;

    } else if (implant === 'neural_loom') {
      // Neural Loom: Fiber-optic cyber-conduits pulsing down the neck
      const loomColors = ['#38bdf8', '#818cf8', '#38bdf8'];
      loomColors.forEach((col, idx) => {
        const xOffset = (idx - 1) * 5 * s;
        ctx.beginPath();
        ctx.moveTo(xOffset + 4 * s, 6 * s);
        ctx.quadraticCurveTo(xOffset + 10 * s, 14 * s, xOffset + 6 * s, 22 * s);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2 * s;
        ctx.shadowColor = col;
        ctx.shadowBlur = 0;
        ctx.stroke();
      });
      ctx.shadowBlur = 0;

    } else if (implant === 'bionic_chassis') {
      // Titanium Bionic Chassis: Reinforced Jaw Exoskeleton Plate & Status LEDs
      ctx.beginPath();
      ctx.moveTo(-12 * s, 3 * s);
      ctx.lineTo(-8 * s, 13 * s);
      ctx.lineTo(8 * s, 13 * s);
      ctx.lineTo(12 * s, 3 * s);
      ctx.closePath();
      ctx.fillStyle = 'rgba(71, 85, 105, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8 * s;
      ctx.stroke();

      // Status LEDs
      ctx.beginPath();
      ctx.arc(-5 * s, 8 * s, 1.8 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(5 * s, 8 * s, 1.8 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 0;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }
}
