import { ItemId } from './state';

export function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

export function outlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  rect(ctx, x, y, w, 1, color);
  rect(ctx, x, y + h - 1, w, 1, color);
  rect(ctx, x, y, 1, h, color);
  rect(ctx, x + w - 1, y, 1, h, color);
}

export function drawBitmap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rows: string[],
  palette: Record<string, string>,
  scale = 1,
): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = palette[ch];
      if (color) {
        rect(ctx, x + c * scale, y + r * scale, scale, scale, color);
      }
    }
  }
}

export function drawGoldBug(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, shimmer = 0): void {
  const rows = [
    '...g..g...',
    '..g.gg.g..',
    '...YYYY...',
    '..YdkkdY..',
    '.YYddddYY.',
    '.YYdYYdYY.',
    '.YYYYYYYY.',
    '..YYddYY..',
    '...YYYY...',
    '..g....g..',
  ];
  const hi = shimmer > 0.5 ? '#fff3a8' : '#f6c445';
  drawBitmap(
    ctx,
    x,
    y,
    rows,
    {
      Y: hi,
      d: '#9c6211',
      k: '#1a1106',
      g: '#6b4712',
    },
    scale,
  );
}

export function drawSkullIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, color = '#f2ecd8'): void {
  const rows = [
    '..WWWWWW..',
    '.WWWWWWWW.',
    '.WWWWWWWW.',
    '.WkkWWkkW.',
    '.WkkWWkkW.',
    '.WWWWWWWW.',
    '..WWkWWW..',
    '..WWWWWW..',
    '...WkWk...',
  ];
  drawBitmap(ctx, x, y, rows, { W: color, k: '#161820' }, scale);
}

export function drawGoatIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, color = '#e8d8b0'): void {
  const rows = [
    '.H......H.',
    '..H....H..',
    '..WWWWWW..',
    '.WkkWWkkW.',
    '.WWWWWWWW.',
    '..WWWWWW..',
    '...WWWW...',
    '...W..W...',
    '....WW....',
  ];
  drawBitmap(ctx, x, y, rows, { W: color, H: '#9c7d52', k: '#1c1814' }, scale);
}

export function drawTreeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const rows = [
    '...GGGG...',
    '..GGGGGG..',
    '.GGGGGGGG.',
    '.GGgGGgGG.',
    '..GGGGGG..',
    '....TT....',
    '....TT....',
    '...TTTT...',
    '..TT..TT..',
  ];
  drawBitmap(ctx, x, y, rows, { G: '#4a8c57', g: '#2f613b', T: '#7b502c' }, scale);
}

export function drawGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: 'tri' | 'dia' | 'star',
  x: number,
  y: number,
  scale = 1,
  color = '#5b2814',
): void {
  const maps: Record<'tri' | 'dia' | 'star', string[]> = {
    tri: [
      '....X....',
      '...X.X...',
      '..X...X..',
      '.X..X..X.',
      'X.......X',
      'XXXXXXXXX',
    ],
    dia: [
      '....X....',
      '...X.X...',
      '..X.X.X..',
      '.X..X..X.',
      '..X.X.X..',
      '...X.X...',
      '....X....',
    ],
    star: [
      '....X....',
      '.X..X..X.',
      '..XXXXX..',
      'XXX.X.XXX',
      '..XXXXX..',
      '.X..X..X.',
      '....X....',
    ],
  };
  drawBitmap(ctx, x, y, maps[glyph], { X: color }, scale);
}

export function drawDialIcon(ctx: CanvasRenderingContext2D, idx: number, x: number, y: number, scale = 1): void {
  if (idx === 0) drawSkullIcon(ctx, x, y, scale);
  else if (idx === 1) drawGoatIcon(ctx, x, y, scale);
  else drawTreeIcon(ctx, x, y, scale);
}

export function drawTelescopeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const rows = [
    '........BB',
    '......BBgB',
    '....BBgg..',
    '..BBgg....',
    '.Bgg......',
    'gg........',
  ];
  drawBitmap(ctx, x, y, rows, { B: '#d9a441', g: '#7a541b' }, scale);
}

export function drawRopeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const rows = [
    '..RRRRR...',
    '.RrrrrrR..',
    'RrRRRRrR..',
    'RrR..RrR..',
    'RrRRRRrR..',
    '.RrrrrrR..',
    '..RRRRR.R.',
    '........R.',
  ];
  drawBitmap(ctx, x, y, rows, { R: '#cfa163', r: '#8d6634' }, scale);
}

export function drawShovelIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const rows = [
    '.......HH.',
    '......H..H',
    '.....H....',
    '....H.....',
    '...H......',
    '..SS......',
    '.SSSS.....',
    '.SSSS.....',
    '..SS......',
  ];
  drawBitmap(ctx, x, y, rows, { H: '#9a6536', S: '#a8b7c9' }, scale);
}

export function drawParchmentIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  revealed: boolean,
  scale = 1,
): void {
  const rows = revealed
    ? [
        '.PPPPPPP.',
        'PpppppPpP',
        'PpRRRRpPP',
        'PpppppppP',
        'PpR.R.RpP',
        'PpppppppP',
        'PpGGpGGpP',
        '.PPPPPPP.',
      ]
    : [
        '.PPPPPPP.',
        'PpppppppP',
        'PpppppPpP',
        'PpppppppP',
        'PpPpppppP',
        'PpppppppP',
        'PpppppppP',
        '.PPPPPPP.',
      ];
  drawBitmap(
    ctx,
    x,
    y,
    rows,
    {
      P: '#9e804e',
      p: '#e5d19f',
      R: '#8f2e18',
      G: '#5c411d',
    },
    scale,
  );
}

export function drawSketchIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  const rows = [
    'PPPPPPPPPP',
    'PppBBpppPP',
    'PpBBBBppTP',
    'PppppppTTP',
    'Ppp----WTP',
    'PpppppppTP',
    'PPPPPPPPPP',
  ];
  drawBitmap(
    ctx,
    x,
    y,
    rows,
    {
      P: '#6c5838',
      p: '#dfd2b3',
      B: '#536275',
      T: '#3d6b47',
      W: '#ffffff',
      '-': '#9c3621',
    },
    scale,
  );
}

const iconCache = new Map<ItemId, string>();

export function getItemDataUrl(item: ItemId): string {
  const cached = iconCache.get(item);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;

  switch (item) {
    case 'gold_bug':
      drawGoldBug(ctx, 2, 2, 2, 1);
      break;
    case 'parchment_blank':
      drawParchmentIcon(ctx, 3, 4, false, 2);
      break;
    case 'parchment_revealed':
      drawParchmentIcon(ctx, 3, 4, true, 2);
      break;
    case 'rope':
      drawRopeIcon(ctx, 2, 4, 2);
      break;
    case 'telescope':
      drawTelescopeIcon(ctx, 2, 6, 2);
      break;
    case 'sketch':
      drawSketchIcon(ctx, 2, 5, 2);
      break;
    case 'shovel':
      drawShovelIcon(ctx, 2, 3, 2);
      break;
    case 'bug_line':
      rect(ctx, 11, 1, 2, 10, '#cfa163');
      drawGoldBug(ctx, 4, 9, 1.6, 1);
      break;
  }

  const url = c.toDataURL();
  iconCache.set(item, url);
  return url;
}
