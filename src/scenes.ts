import {
  drawDialIcon,
  drawGlyph,
  drawGoatIcon,
  drawGoldBug,
  drawRopeIcon,
  drawShovelIcon,
  drawSkullIcon,
  drawTelescopeIcon,
  drawTreeIcon,
  outlineRect,
  px,
  rect,
} from './pixel';
import { GameState } from './state';

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export function getSceneHotspots(state: GameState): Hotspot[] {
  switch (state.scene) {
    case 'beach_cabin': {
      const list: Hotspot[] = [];
      if (!state.driftwoodMoved) {
        list.push({ id: 'driftwood', x: 24, y: 124, w: 54, h: 24, label: '漂木' });
      } else if (!state.bugTaken) {
        list.push({ id: 'gold_bug', x: 42, y: 128, w: 22, h: 20, label: '金甲虫' });
      }
      if (!state.parchmentTaken) {
        list.push({ id: 'parchment', x: 96, y: 142, w: 24, h: 18, label: '沙中羊皮纸' });
      }
      if (!state.ropeTaken) {
        list.push({ id: 'rope', x: 274, y: 132, w: 26, h: 24, label: '绳卷' });
      }
      list.push({ id: 'fire_hook', x: 206, y: 82, w: 46, h: 66, label: '壁炉与挂钩' });
      list.push({ id: 'cabin_door', x: 164, y: 74, w: 30, h: 72, label: '木屋门' });
      return list;
    }

    case 'cabin_desk': {
      const list: Hotspot[] = [
        { id: 'plaque_1', x: 44, y: 26, w: 56, h: 30, label: '木牌' },
        { id: 'plaque_2', x: 132, y: 26, w: 56, h: 30, label: '木牌' },
        { id: 'plaque_3', x: 220, y: 26, w: 56, h: 30, label: '木牌' },
      ];
      if (!state.chestOpened) {
        list.push(
          { id: 'dial_0', x: 96, y: 100, w: 34, h: 34, label: '转盘 1' },
          { id: 'dial_1', x: 143, y: 100, w: 34, h: 34, label: '转盘 2' },
          { id: 'dial_2', x: 190, y: 100, w: 34, h: 34, label: '转盘 3' },
        );
      } else {
        list.push({ id: 'to_cliff', x: 272, y: 74, w: 38, h: 46, label: '前往主教峭壁' });
      }
      return list;
    }

    case 'bishop_cliff': {
      const list: Hotspot[] = [
        { id: 'rock_slot', x: 92, y: 86, w: 48, h: 38, label: state.telescopePlaced ? '望远镜' : '岩石凹槽' },
      ];
      if (state.treeFound) {
        list.push({ id: 'to_tree', x: 230, y: 36, w: 68, h: 52, label: '前往鹅掌楸树' });
      }
      return list;
    }

    case 'tulip_tree': {
      const list: Hotspot[] = [];
      if (!state.shovelTaken) {
        list.push({ id: 'shovel', x: 64, y: 112, w: 26, h: 42, label: '铁铲' });
      }
      list.push({ id: 'tree_skull', x: 132, y: 34, w: 38, h: 34, label: '枝头骷髅' });
      if (state.skullEye === 'wrong' && !state.wrongDug) {
        list.push({ id: 'dig_wrong', x: 162, y: 140, w: 38, h: 24, label: '脚印末端' });
      }
      if (state.skullEye === 'right' && !state.treasureDug) {
        list.push({ id: 'dig_right', x: 236, y: 140, w: 42, h: 26, label: '新脚印末端' });
      }
      if (state.treasureDug && !state.treasureOpened) {
        list.push({ id: 'treasure_chest', x: 236, y: 132, w: 42, h: 30, label: '宝箱' });
      }
      return list;
    }
  }
}

export function renderScene(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  t: number,
  hoveredId: string | null,
  hintHotspotId?: string,
): void {
  ctx.imageSmoothingEnabled = false;
  switch (state.scene) {
    case 'beach_cabin':
      renderBeachCabin(ctx, state, t);
      break;
    case 'cabin_desk':
      renderCabinDesk(ctx, state, t);
      break;
    case 'bishop_cliff':
      renderBishopCliff(ctx, state, t);
      break;
    case 'tulip_tree':
      renderTulipTree(ctx, state, t);
      break;
  }

  // Hover & hint highlight
  const hotspots = getSceneHotspots(state);
  const pulse = Math.sin(t * 6) * 0.5 + 0.5;
  for (const h of hotspots) {
    const isHint =
      state.hintLevel >= 1 &&
      (hintHotspotId === h.id || (hintHotspotId === 'lock_box' && h.id.startsWith('dial_')));
    if (isHint) {
      outlineRect(ctx, h.x - 1, h.y - 1, h.w + 2, h.h + 2, pulse > 0.45 ? '#fff3a8' : '#f6c445');
    } else if (hoveredId === h.id) {
      outlineRect(ctx, h.x, h.y, h.w, h.h, 'rgba(246, 196, 69, 0.72)');
    }
  }
}

function renderStars(ctx: CanvasRenderingContext2D, t: number, maxX: number, maxY: number): void {
  const stars = [
    [14, 14], [38, 26], [66, 12], [92, 30], [118, 18], [142, 10],
    [186, 16], [220, 22], [254, 12], [288, 24], [306, 14], [52, 42],
  ];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy] = stars[i];
    if (sx < maxX && sy < maxY) {
      const blink = Math.sin(t * 2.5 + i * 1.7) > 0.2;
      px(ctx, sx, sy, blink ? '#e8e4c9' : '#6c7c9c');
    }
  }
}

function renderBeachCabin(ctx: CanvasRenderingContext2D, state: GameState, t: number): void {
  // Left half: Beach dusk sky + sea + sand (0..154)
  rect(ctx, 0, 0, 156, 68, '#131d33');
  rect(ctx, 0, 44, 156, 24, '#1c2b48');
  renderStars(ctx, t, 152, 54);

  // Crescent moon
  rect(ctx, 22, 14, 10, 10, '#f0e5b8');
  rect(ctx, 25, 14, 8, 8, '#131d33');

  // Ocean + animated wave crest
  rect(ctx, 0, 68, 156, 36, '#173654');
  const waveShift = Math.floor(Math.sin(t * 2.2) * 3);
  for (let x = 4; x < 146; x += 22) {
    rect(ctx, x + waveShift, 78, 12, 2, '#2d5c82');
    rect(ctx, x - waveShift, 92, 14, 2, '#3d749c');
  }

  // Beach sand
  rect(ctx, 0, 104, 156, 76, '#b89a66');
  rect(ctx, 0, 104, 156, 4, '#d1b580');
  rect(ctx, 0, 156, 156, 24, '#9e8050');

  // Driftwood & Gold Bug
  if (!state.driftwoodMoved) {
    rect(ctx, 28, 130, 46, 12, '#6b492b');
    rect(ctx, 32, 127, 36, 4, '#855c37');
    rect(ctx, 26, 134, 8, 6, '#52361f');
    // Subtle gold glint peeking from under driftwood
    if (Math.sin(t * 5) > 0.1) {
      rect(ctx, 48, 141, 4, 2, '#f6c445');
    }
  } else {
    // Moved driftwood to the left
    rect(ctx, 6, 136, 30, 9, '#5e3f25');
    if (!state.bugTaken) {
      const shimmer = Math.sin(t * 6) * 0.5 + 0.5;
      drawGoldBug(ctx, 44, 130, 1.5, shimmer);
    }
  }

  // Half-buried Parchment in sand
  if (!state.parchmentTaken) {
    rect(ctx, 100, 146, 16, 10, '#e5d19f');
    rect(ctx, 102, 148, 12, 2, '#cbb482');
    rect(ctx, 98, 152, 20, 4, '#b89a66'); // sand covering bottom
  }

  // Divider wall between beach and cabin interior
  rect(ctx, 154, 0, 4, 180, '#2a1d13');

  // Right half: Sullivan's Island Cabin interior (158..320)
  rect(ctx, 158, 0, 162, 144, '#3a2719');
  for (let y = 12; y < 144; y += 16) {
    rect(ctx, 158, y, 162, 1, '#2b1c12');
  }
  // Wooden floor
  rect(ctx, 158, 144, 162, 36, '#4d331f');
  for (let x = 170; x < 320; x += 24) {
    rect(ctx, x, 144, 1, 36, '#362213');
  }

  // Cabin Door (unlocks scene 2)
  rect(ctx, 164, 74, 30, 72, '#5c3c22');
  outlineRect(ctx, 164, 74, 30, 72, '#28180d');
  rect(ctx, 168, 80, 22, 24, '#4d311b');
  rect(ctx, 168, 110, 22, 28, '#4d311b');
  rect(ctx, 186, 108, 4, 4, state.parchmentHeated ? '#f6c445' : '#857766');

  // Stone Fireplace (x: 204..254, y: 74..146)
  rect(ctx, 204, 74, 50, 72, '#5a5a62');
  rect(ctx, 202, 72, 54, 6, '#74747e'); // mantle
  rect(ctx, 212, 102, 34, 44, '#1a1210'); // firebox

  // Iron hook above fire
  rect(ctx, 228, 78, 2, 12, '#22242a');
  rect(ctx, 226, 89, 6, 3, '#3b414e');
  // Subtle parchment outline hint near hook
  if (!state.parchmentHeated) {
    outlineRect(ctx, 220, 88, 18, 14, 'rgba(232, 216, 176, 0.35)');
  }

  // Animated Fire & Warm Glow
  const flicker = Math.sin(t * 14) > 0 ? 1 : 0;
  rect(ctx, 218, 134, 22, 8, '#4a2a14'); // logs
  rect(ctx, 220, 124 - flicker * 2, 18, 14 + flicker * 2, '#d9531e');
  rect(ctx, 223, 128 - flicker, 12, 10 + flicker, '#f59c2b');
  rect(ctx, 226, 132, 6, 6, '#fff29c');

  // Sparks rising
  const sparkY = 122 - Math.floor((t * 18) % 24);
  px(ctx, 225 + (Math.floor(t * 5) % 7), sparkY, '#ffe07d');
  px(ctx, 232 - (Math.floor(t * 4) % 5), sparkY + 6, '#f59c2b');

  // If parchment was heated, show glowing emblem on mantle as visual proof
  if (state.parchmentHeated) {
    rect(ctx, 220, 88, 18, 14, '#e5d19f');
    rect(ctx, 223, 91, 12, 2, '#8f2e18');
    rect(ctx, 225, 95, 8, 2, '#8f2e18');
  }

  // Rope coil in right corner
  if (!state.ropeTaken) {
    drawRopeIcon(ctx, 278, 136, 2);
  }
}

function renderCabinDesk(ctx: CanvasRenderingContext2D, state: GameState, t: number): void {
  // Warm dark wooden wall
  rect(ctx, 0, 0, 320, 118, '#2b1e16');
  for (let x = 0; x < 320; x += 32) {
    rect(ctx, x, 0, 1, 118, '#20150f');
  }

  // Three wooden plaques on the wall (shuffled mapping!)
  // Plaque 1: ◈ ↔ 山羊
  // Plaque 2: △ ↔ 骷髅
  // Plaque 3: ❖ ↔ 大树
  const plaques: Array<{ x: number; glyph: 'dia' | 'tri' | 'star'; icon: number }> = [
    { x: 44, glyph: 'dia', icon: 1 },
    { x: 132, glyph: 'tri', icon: 0 },
    { x: 220, glyph: 'star', icon: 2 },
  ];

  for (const p of plaques) {
    rect(ctx, p.x, 26, 56, 30, '#5a3d25');
    outlineRect(ctx, p.x, 26, 56, 30, '#8c623d');
    rect(ctx, p.x + 26, 24, 4, 2, '#999'); // nail
    drawGlyph(ctx, p.glyph, p.x + 6, 34, 1.8, '#f0be4a');
    rect(ctx, p.x + 25, 40, 6, 2, '#d8c5a0');
    drawDialIcon(ctx, p.icon, p.x + 34, 32, 1.8);
  }

  // Desk surface
  rect(ctx, 0, 118, 320, 62, '#4a311e');
  rect(ctx, 0, 118, 320, 4, '#6b482c');

  // Candle on left side of desk
  rect(ctx, 26, 98, 10, 26, '#ebe3ce');
  const fl = Math.sin(t * 12) > 0 ? 1 : 0;
  rect(ctx, 29, 90 - fl, 4, 7 + fl, '#f6c445');
  rect(ctx, 30, 92, 2, 4, '#fff8c9');

  // Central wooden lockbox
  if (!state.chestOpened) {
    rect(ctx, 82, 82, 156, 68, '#3d2515');
    outlineRect(ctx, 82, 82, 156, 68, '#8a6236');
    rect(ctx, 82, 92, 156, 3, '#24140a'); // lid seam

    // 3 rotatable symbol dials
    const dialXs = [96, 143, 190];
    for (let i = 0; i < 3; i++) {
      const dx = dialXs[i];
      rect(ctx, dx, 100, 34, 34, '#1a1410');
      outlineRect(ctx, dx, 100, 34, 34, '#c29242');
      drawDialIcon(ctx, state.lockDials[i], dx + 7, 107, 2);
    }
  } else {
    // Open box
    rect(ctx, 82, 98, 156, 52, '#3d2515');
    rect(ctx, 86, 102, 148, 22, '#1f120a');
    rect(ctx, 82, 72, 156, 26, '#57361f'); // opened lid
    outlineRect(ctx, 82, 72, 156, 78, '#c29242');

    // Right arrow exit to Bishop's Cliff
    const bob = Math.floor(Math.sin(t * 5) * 2);
    rect(ctx, 276 + bob, 92, 18, 8, '#f6c445');
    rect(ctx, 294 + bob, 86, 4, 20, '#f6c445');
    rect(ctx, 298 + bob, 90, 4, 12, '#f6c445');
    rect(ctx, 302 + bob, 94, 4, 4, '#f6c445');
  }
}

function renderBishopCliff(ctx: CanvasRenderingContext2D, state: GameState, t: number): void {
  // Twilight blue-grey sky
  rect(ctx, 0, 0, 320, 110, '#1e2c44');
  rect(ctx, 0, 72, 320, 38, '#2d415e');
  renderStars(ctx, t, 318, 60);

  // Distant forest hills
  rect(ctx, 0, 96, 320, 34, '#1a2e28');
  for (let x = 0; x < 320; x += 14) {
    const h = 10 + ((x * 7) % 14);
    rect(ctx, x, 96 - h, 12, h, '#223b32');
  }

  // Highlighted Giant Tulip Tree in distance once found
  if (state.treeFound) {
    rect(ctx, 240, 44, 48, 38, '#172536');
    outlineRect(ctx, 240, 44, 48, 38, '#f6c445');
    drawTreeIcon(ctx, 250, 50, 3);
    drawSkullIcon(ctx, 266, 52, 1, '#ffffff');
  }

  // Bishop's Mitre shaped cliff on left/bottom
  rect(ctx, 0, 124, 320, 56, '#39414f');
  rect(ctx, 18, 84, 56, 50, '#4a5568');
  rect(ctx, 28, 62, 36, 24, '#59667a');
  rect(ctx, 38, 48, 16, 16, '#69788f'); // mitre peak
  rect(ctx, 74, 108, 92, 34, '#465061'); // devil's seat ledge

  // Telescope rock slot
  rect(ctx, 98, 106, 36, 8, '#282f3b');
  if (!state.telescopePlaced) {
    outlineRect(ctx, 100, 94, 32, 12, 'rgba(246, 196, 69, 0.55)');
  } else {
    drawTelescopeIcon(ctx, 104, 92, 2.4);
  }
}

function renderTulipTree(ctx: CanvasRenderingContext2D, state: GameState, t: number): void {
  // Deep midnight sky
  rect(ctx, 0, 0, 320, 126, '#0b101d');
  renderStars(ctx, t, 318, 90);

  // Full pale moon
  rect(ctx, 266, 16, 20, 20, '#ebe5c5');
  rect(ctx, 270, 20, 5, 5, '#d5cea8');

  // Ground
  rect(ctx, 0, 126, 320, 54, '#1a2b22');
  rect(ctx, 0, 126, 320, 4, '#243c2f');

  // Giant Tulip Tree trunk & canopy
  rect(ctx, 88, 34, 36, 104, '#3d281a');
  rect(ctx, 94, 34, 8, 104, '#4f3523');
  // Canopy
  rect(ctx, 30, 0, 168, 44, '#142b1d');
  rect(ctx, 52, 24, 134, 24, '#1b3a27');
  // 7th branch extending right
  rect(ctx, 120, 46, 58, 9, '#3d281a');
  rect(ctx, 152, 40, 26, 6, '#3d281a');

  // White Skull perched on the branch
  drawSkullIcon(ctx, 141, 41, 2, '#f5f1e3');

  // Tree root peg marker
  rect(ctx, 104, 136, 4, 8, '#e8d8b0');

  // Shovel leaning on tree
  if (!state.shovelTaken) {
    drawShovelIcon(ctx, 68, 118, 2.4);
  }

  // Hanging gold bug line + drop point + footprints
  if (state.skullEye === 'wrong') {
    const dropX = 147;
    rect(ctx, dropX, 53, 1, 83, '#cfa163');
    drawGoldBug(ctx, dropX - 5, 134, 1, 1);
    // 5 footprints from root (106) through drop (147) to wrong dig spot (180)
    for (let i = 0; i < 5; i++) {
      const fx = 148 + i * 7;
      rect(ctx, fx, 148 + (i % 2) * 2, 4, 2, '#8fa694');
    }
    if (!state.wrongDug) {
      outlineRect(ctx, 172, 144, 18, 14, '#e6882e');
    }
  }

  // Show dug empty pit if wrong spot was dug
  if (state.wrongDug) {
    rect(ctx, 168, 146, 26, 12, '#17110d');
    outlineRect(ctx, 168, 146, 26, 12, '#59422f');
  }

  if (state.skullEye === 'right') {
    const dropX = 155;
    rect(ctx, dropX, 53, 1, 83, '#cfa163');
    drawGoldBug(ctx, dropX - 5, 134, 1, 1);
    // 5 bright footprints further right to real treasure (252)
    for (let i = 0; i < 5; i++) {
      const fx = 166 + i * 17;
      rect(ctx, fx, 148 + (i % 2) * 2, 5, 3, '#f6c445');
    }
    if (!state.treasureDug) {
      outlineRect(ctx, 244, 144, 22, 16, '#f6c445');
    }
  }

  // Dug treasure chest
  if (state.treasureDug) {
    rect(ctx, 240, 140, 32, 20, '#5e391b');
    outlineRect(ctx, 240, 140, 32, 20, '#f6c445');
    rect(ctx, 240, 148, 32, 2, '#d49a2a');
    rect(ctx, 254, 146, 4, 6, '#f6c445');
    if (state.treasureOpened) {
      rect(ctx, 243, 134, 26, 8, '#f6c445');
      rect(ctx, 247, 132, 18, 4, '#fff4a3');
    }
  }

  // Ambient fireflies
  for (let i = 0; i < 6; i++) {
    const fx = 40 + i * 48 + Math.sin(t * 1.4 + i) * 8;
    const fy = 82 + Math.cos(t * 1.9 + i * 2) * 14;
    if (Math.sin(t * 4 + i) > -0.2) {
      px(ctx, fx, fy, '#f6e37a');
    }
  }
}

// --- Modal canvas renderers ---

export function drawParchmentModal(canvas: HTMLCanvasElement, state: GameState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  rect(ctx, 0, 0, canvas.width, canvas.height, '#e5d19f');
  outlineRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, '#9e804e');

  if (!state.parchmentHeated) {
    // Blank aged paper with faint smudges
    rect(ctx, 36, 48, 80, 10, '#d8c28e');
    rect(ctx, 50, 74, 60, 8, '#d8c28e');
    return;
  }

  // Top: Skull
  drawSkullIcon(ctx, 74, 12, 2.5, '#6e2313');
  // Middle: 3 abstract glyphs in sequence: △ -> ◈ -> ❖
  drawGlyph(ctx, 'tri', 22, 52, 2.6, '#5b2814');
  rect(ctx, 54, 59, 10, 3, '#7a4b24');
  drawGlyph(ctx, 'dia', 74, 50, 2.6, '#5b2814');
  rect(ctx, 106, 59, 10, 3, '#7a4b24');
  drawGlyph(ctx, 'star', 124, 50, 2.6, '#5b2814');

  // Bottom: Goat
  drawGoatIcon(ctx, 74, 82, 2.5, '#6e2313');

  // If wrong pit was dug, show glowing mirror eye-swap hint!
  if (state.wrongDug) {
    rect(ctx, 12, 108, 156, 26, '#d3bc86');
    outlineRect(ctx, 12, 108, 156, 26, '#8f2e18');
    // Left eye crossed, arrow right, right eye glowing
    rect(ctx, 32, 116, 10, 10, '#3a2214');
    rect(ctx, 34, 118, 6, 6, '#b83722');
    rect(ctx, 72, 119, 34, 4, '#8f2e18');
    rect(ctx, 100, 115, 6, 12, '#8f2e18');
    rect(ctx, 134, 116, 10, 10, '#f6c445');
  }
}

export function drawSketchModal(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  rect(ctx, 0, 0, canvas.width, canvas.height, '#dfd2b3');
  outlineRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, '#6c5838');

  // Bishop rock on left
  rect(ctx, 16, 68, 32, 26, '#4a5568');
  rect(ctx, 24, 52, 16, 16, '#59667a');
  // Sightline dashes
  for (let x = 52; x < 118; x += 10) {
    rect(ctx, x, 58 - Math.floor((x - 52) * 0.25), 6, 2, '#9c3621');
  }
  // Forked Tulip Tree + white skull on right
  drawTreeIcon(ctx, 118, 36, 4.5);
  drawSkullIcon(ctx, 144, 38, 1.8, '#ffffff');
}

export function drawTelescopeModal(canvas: HTMLCanvasElement, state: GameState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width;
  const H = canvas.height;
  rect(ctx, 0, 0, W, H, '#080b12');

  // Circular clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 56, 0, Math.PI * 2);
  ctx.clip();

  // Panorama shifts based on (telescopeX, telescopeY)
  const ox = (2 - state.telescopeX) * 44;
  const oy = (1 - state.telescopeY) * 32;

  rect(ctx, 0, 0, W, H, '#1b2c44');
  rect(ctx, 0, 62 + oy, W, 90, '#162922');

  // Ordinary trees
  drawTreeIcon(ctx, 26 + ox, 44 + oy, 3);
  drawTreeIcon(ctx, 84 + ox, 48 + oy, 2.5);
  drawTreeIcon(ctx, 168 + ox, 50 + oy, 2.5);

  // Target Giant Tulip Tree at (telescopeX = 3, telescopeY = 1) -> centered at W/2, H/2
  const tx = 114 + ox;
  const ty = 26 + oy;
  drawTreeIcon(ctx, tx, ty, 5);
  drawSkullIcon(ctx, tx + 24, ty + 14, 1.6, '#ffffff');

  // Crosshair
  rect(ctx, W / 2 - 14, H / 2, 28, 1, 'rgba(246, 196, 69, 0.7)');
  rect(ctx, W / 2, H / 2 - 14, 1, 28, 'rgba(246, 196, 69, 0.7)');
  ctx.restore();

  // Brass circular frame
  ctx.strokeStyle = state.treeFound ? '#f6c445' : '#8f6930';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 56, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawSkullCloseupModal(canvas: HTMLCanvasElement, state: GameState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  rect(ctx, 0, 0, canvas.width, canvas.height, '#121826');
  // Branch underneath
  rect(ctx, 0, 96, canvas.width, 24, '#3d281a');
  // Large front-facing skull
  drawSkullIcon(ctx, 30, 12, 10, '#f2ecd8');

  // Highlight active eye
  if (state.skullEye === 'wrong') {
    rect(ctx, 50, 42, 20, 20, '#e6882e');
    rect(ctx, 59, 60, 2, 58, '#cfa163');
  } else if (state.skullEye === 'right') {
    rect(ctx, 90, 42, 20, 20, '#f6c445');
    rect(ctx, 99, 60, 2, 58, '#cfa163');
  }
}
