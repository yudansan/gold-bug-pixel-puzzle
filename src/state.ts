export type SceneId = 'beach_cabin' | 'cabin_desk' | 'bishop_cliff' | 'tulip_tree';

export type ItemId =
  | 'gold_bug'
  | 'parchment_blank'
  | 'parchment_revealed'
  | 'rope'
  | 'telescope'
  | 'sketch'
  | 'shovel'
  | 'bug_line';

export interface ItemMeta {
  id: ItemId;
  name: string;
  inspectable?: boolean;
}

export const ITEM_META: Record<ItemId, ItemMeta> = {
  gold_bug: { id: 'gold_bug', name: '金甲虫' },
  parchment_blank: { id: 'parchment_blank', name: '旧羊皮纸', inspectable: true },
  parchment_revealed: { id: 'parchment_revealed', name: '密文羊皮纸', inspectable: true },
  rope: { id: 'rope', name: '绳卷' },
  telescope: { id: 'telescope', name: '望远镜' },
  sketch: { id: 'sketch', name: '观测草图', inspectable: true },
  shovel: { id: 'shovel', name: '铁铲' },
  bug_line: { id: 'bug_line', name: '甲虫垂线' },
};

export const SCENE_NAMES: Record<SceneId, string> = {
  beach_cabin: '1. 海滩与木屋',
  cabin_desk: '2. 符号密码箱',
  bishop_cliff: '3. 主教峭壁',
  tulip_tree: '4. 夜色鹅掌楸树',
};

export interface GameState {
  version: number;
  scene: SceneId;
  unlockedScenes: SceneId[];
  inventory: ItemId[];
  selectedItem: ItemId | null;
  driftwoodMoved: boolean;
  bugTaken: boolean;
  parchmentTaken: boolean;
  ropeTaken: boolean;
  parchmentHeated: boolean;
  lockDials: [number, number, number];
  chestOpened: boolean;
  telescopePlaced: boolean;
  telescopeX: number;
  telescopeY: number;
  treeFound: boolean;
  shovelTaken: boolean;
  skullEye: 'none' | 'wrong' | 'right';
  wrongDug: boolean;
  treasureDug: boolean;
  treasureOpened: boolean;
  muted: boolean;
  hintLevel: number;
}

const STORAGE_KEY = 'gold_bug_pixel_puzzle_v1';

export function createInitialState(): GameState {
  return {
    version: 1,
    scene: 'beach_cabin',
    unlockedScenes: ['beach_cabin'],
    inventory: [],
    selectedItem: null,
    driftwoodMoved: false,
    bugTaken: false,
    parchmentTaken: false,
    ropeTaken: false,
    parchmentHeated: false,
    lockDials: [1, 2, 0],
    chestOpened: false,
    telescopePlaced: false,
    telescopeX: 1,
    telescopeY: 1,
    treeFound: false,
    shovelTaken: false,
    skullEye: 'none',
    wrongDug: false,
    treasureDug: false,
    treasureOpened: false,
    muted: false,
    hintLevel: 0,
  };
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (parsed.version !== 1) return createInitialState();
    return {
      ...createInitialState(),
      ...parsed,
      hintLevel: 0,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, hintLevel: 0 }));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function addItem(state: GameState, item: ItemId): void {
  if (!state.inventory.includes(item)) {
    state.inventory.push(item);
  }
}

export function removeItem(state: GameState, item: ItemId): void {
  state.inventory = state.inventory.filter((id) => id !== item);
  if (state.selectedItem === item) {
    state.selectedItem = null;
  }
}

export function unlockScene(state: GameState, scene: SceneId): void {
  if (!state.unlockedScenes.includes(scene)) {
    state.unlockedScenes.push(scene);
  }
}

export interface HintTarget {
  scene: SceneId;
  hotspotId?: string;
  itemId?: ItemId;
  text: string;
}

export function getNextHint(state: GameState): HintTarget {
  if (!state.driftwoodMoved) {
    return { scene: 'beach_cabin', hotspotId: 'driftwood', text: '翻动海滩上的漂木' };
  }
  if (!state.bugTaken) {
    return { scene: 'beach_cabin', hotspotId: 'gold_bug', text: '拾取发光的金甲虫' };
  }
  if (!state.parchmentTaken) {
    return { scene: 'beach_cabin', hotspotId: 'parchment', text: '拾起沙中半埋的羊皮纸' };
  }
  if (!state.ropeTaken) {
    return { scene: 'beach_cabin', hotspotId: 'rope', text: '拿走木屋角落的绳卷' };
  }
  if (!state.parchmentHeated) {
    return {
      scene: 'beach_cabin',
      hotspotId: 'fire_hook',
      itemId: 'parchment_blank',
      text: '用羊皮纸靠近壁炉挂钩',
    };
  }
  if (!state.unlockedScenes.includes('cabin_desk') || state.scene === 'beach_cabin') {
    return { scene: 'beach_cabin', hotspotId: 'cabin_door', text: '点击木屋门进入密桌' };
  }
  if (!state.chestOpened) {
    return {
      scene: 'cabin_desk',
      hotspotId: 'lock_box',
      itemId: 'parchment_revealed',
      text: '对照木牌，拨出 骷髅·山羊·大树',
    };
  }
  if (state.scene === 'cabin_desk') {
    return { scene: 'cabin_desk', hotspotId: 'to_cliff', text: '前往右侧的主教峭壁' };
  }
  if (!state.telescopePlaced) {
    return {
      scene: 'bishop_cliff',
      hotspotId: 'rock_slot',
      itemId: 'telescope',
      text: '把望远镜放入岩石凹槽',
    };
  }
  if (!state.treeFound) {
    return { scene: 'bishop_cliff', hotspotId: 'rock_slot', text: '用望远镜找到树上的白骷髅' };
  }
  if (state.scene === 'bishop_cliff') {
    return { scene: 'bishop_cliff', hotspotId: 'to_tree', text: '点击远处的鹅掌楸树前往' };
  }
  if (!state.shovelTaken) {
    return { scene: 'tulip_tree', hotspotId: 'shovel', text: '拾起靠在树旁的铁铲' };
  }
  if (!state.inventory.includes('bug_line') && state.skullEye === 'none') {
    return {
      scene: 'tulip_tree',
      itemId: state.selectedItem === 'rope' ? 'gold_bug' : 'rope',
      text: '将绳卷与金甲虫组合成垂线',
    };
  }
  if (state.skullEye === 'none') {
    return {
      scene: 'tulip_tree',
      hotspotId: 'tree_skull',
      itemId: 'bug_line',
      text: '点击枝头骷髅穿入甲虫垂线',
    };
  }
  if (state.skullEye === 'wrong' && !state.wrongDug) {
    return {
      scene: 'tulip_tree',
      hotspotId: 'dig_wrong',
      itemId: 'shovel',
      text: '用铁铲挖掘脚印末端',
    };
  }
  if (state.skullEye === 'wrong' && state.wrongDug) {
    return {
      scene: 'tulip_tree',
      hotspotId: 'tree_skull',
      text: '点击骷髅，改穿另一只眼孔',
    };
  }
  if (state.skullEye === 'right' && !state.treasureDug) {
    return {
      scene: 'tulip_tree',
      hotspotId: 'dig_right',
      itemId: 'shovel',
      text: '用铁铲挖掘新的脚印末端',
    };
  }
  if (!state.treasureOpened) {
    return { scene: 'tulip_tree', hotspotId: 'treasure_chest', text: '点击打开宝箱' };
  }
  return { scene: 'tulip_tree', text: '找到了。' };
}
