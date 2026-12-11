import './style.css';
import { audio } from './audio';
import { getItemDataUrl } from './pixel';
import {
  drawParchmentModal,
  drawSketchModal,
  drawSkullCloseupModal,
  drawTelescopeModal,
  getSceneHotspots,
  renderScene,
} from './scenes';
import {
  addItem,
  clearSavedState,
  createInitialState,
  GameState,
  getNextHint,
  ITEM_META,
  ItemId,
  loadState,
  removeItem,
  saveState,
  SCENE_NAMES,
  SceneId,
  unlockScene,
} from './state';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const sceneTitleEl = document.getElementById('scene-title') as HTMLElement;
const sceneNavEl = document.getElementById('scene-nav') as HTMLElement;
const inventoryEl = document.getElementById('inventory-slots') as HTMLElement;
const bubbleEl = document.getElementById('bubble-toast') as HTMLElement;
const overlayEl = document.getElementById('overlay-layer') as HTMLElement;
const btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;

let state: GameState = loadState();
audio.muted = state.muted;

let hoveredHotspotId: string | null = null;
let bubbleTimer: number | null = null;
let activeModal: 'none' | 'parchment' | 'sketch' | 'telescope' | 'skull' | 'victory' = 'none';

function showBubble(text: string, duration = 2600): void {
  bubbleEl.textContent = text;
  bubbleEl.classList.remove('hidden');
  if (bubbleTimer !== null) window.clearTimeout(bubbleTimer);
  bubbleTimer = window.setTimeout(() => {
    bubbleEl.classList.add('hidden');
  }, duration);
}

function commit(): void {
  state.hintLevel = 0;
  saveState(state);
  syncUI();
}

function goScene(target: SceneId): void {
  if (!state.unlockedScenes.includes(target)) return;
  state.scene = target;
  state.selectedItem = null;
  hoveredHotspotId = null;
  closeModal();
  commit();
}

function syncUI(): void {
  sceneTitleEl.textContent = SCENE_NAMES[state.scene];
  btnMute.textContent = state.muted ? '音效:关' : '音效:开';

  // Scene nav dots
  const allScenes: SceneId[] = ['beach_cabin', 'cabin_desk', 'bishop_cliff', 'tulip_tree'];
  sceneNavEl.innerHTML = '';
  allScenes.forEach((sid, idx) => {
    const btn = document.createElement('button');
    btn.className = `scene-dot${state.scene === sid ? ' active' : ''}`;
    btn.textContent = `${idx + 1}`;
    btn.disabled = !state.unlockedScenes.includes(sid);
    btn.title = SCENE_NAMES[sid];
    btn.onclick = () => {
      audio.click();
      goScene(sid);
    };
    sceneNavEl.appendChild(btn);
  });

  // Inventory bar (6 fixed slots)
  const hint = state.hintLevel >= 1 ? getNextHint(state) : null;
  inventoryEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    if (!itemId) {
      slot.className = 'inv-slot empty';
      slot.disabled = true;
      inventoryEl.appendChild(slot);
      continue;
    }

    const meta = ITEM_META[itemId];
    const isSelected = state.selectedItem === itemId;
    const isHintItem = hint?.itemId === itemId;
    slot.className = `inv-slot${isSelected ? ' selected' : ''}${isHintItem ? ' hint-pulse' : ''}`;

    const img = document.createElement('img');
    img.src = getItemDataUrl(itemId);
    img.alt = meta.name;

    const label = document.createElement('span');
    label.textContent = meta.name;

    slot.appendChild(img);
    slot.appendChild(label);
    slot.onclick = () => handleInventoryClick(itemId);
    inventoryEl.appendChild(slot);
  }
}

function handleInventoryClick(itemId: ItemId): void {
  // Check item combination: rope + gold_bug -> bug_line
  if (
    (state.selectedItem === 'rope' && itemId === 'gold_bug') ||
    (state.selectedItem === 'gold_bug' && itemId === 'rope')
  ) {
    removeItem(state, 'rope');
    removeItem(state, 'gold_bug');
    addItem(state, 'bug_line');
    state.selectedItem = 'bug_line';
    audio.combine();
    showBubble('系成了甲虫垂线。');
    commit();
    return;
  }

  // Inspectable items open their modal when clicked again or directly if nothing else selected
  if (itemId === 'parchment_revealed' && state.selectedItem === 'parchment_revealed') {
    audio.click();
    openParchmentModal();
    return;
  }
  if (itemId === 'parchment_blank' && state.selectedItem === 'parchment_blank') {
    audio.click();
    openParchmentModal();
    return;
  }
  if (itemId === 'sketch') {
    audio.click();
    openSketchModal();
    return;
  }

  // Toggle selection
  audio.click();
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
  } else {
    state.selectedItem = itemId;
    if (itemId === 'parchment_revealed') {
      openParchmentModal();
    }
  }
  syncUI();
}

function closeModal(): void {
  activeModal = 'none';
  overlayEl.classList.add('hidden');
  overlayEl.innerHTML = '';
}

function openParchmentModal(): void {
  activeModal = 'parchment';
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card parchment-card';

  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = state.parchmentHeated ? '显影羊皮纸' : '旧羊皮纸';

  const mc = document.createElement('canvas');
  mc.width = 180;
  mc.height = state.wrongDug ? 142 : 114;
  mc.style.width = '300px';
  mc.style.height = state.wrongDug ? '236px' : '190px';
  mc.className = 'modal-canvas';
  drawParchmentModal(mc, state);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'px-btn';
  closeBtn.textContent = '收起';
  closeBtn.onclick = () => {
    audio.click();
    closeModal();
  };

  card.append(title, mc, closeBtn);
  overlayEl.appendChild(card);
}

function openSketchModal(): void {
  activeModal = 'sketch';
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card parchment-card';

  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = '观测草图';

  const mc = document.createElement('canvas');
  mc.width = 180;
  mc.height = 110;
  mc.style.width = '300px';
  mc.style.height = '184px';
  mc.className = 'modal-canvas';
  drawSketchModal(mc);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'px-btn';
  closeBtn.textContent = '收起';
  closeBtn.onclick = () => {
    audio.click();
    closeModal();
  };

  card.append(title, mc, closeBtn);
  overlayEl.appendChild(card);
}

function openTelescopeModal(): void {
  activeModal = 'telescope';
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card';

  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = `望远镜视野 (${state.telescopeX + 1}, ${state.telescopeY + 1})`;

  const mc = document.createElement('canvas');
  mc.width = 160;
  mc.height = 128;
  mc.style.width = '280px';
  mc.style.height = '224px';
  mc.className = 'modal-canvas';
  drawTelescopeModal(mc, state);

  const controls = document.createElement('div');
  controls.className = 'telescope-controls';

  const move = (dx: number, dy: number) => {
    const nx = Math.max(0, Math.min(4, state.telescopeX + dx));
    const ny = Math.max(0, Math.min(2, state.telescopeY + dy));
    if (nx === state.telescopeX && ny === state.telescopeY) {
      audio.error();
      return;
    }
    state.telescopeX = nx;
    state.telescopeY = ny;
    audio.dial();
    title.textContent = `望远镜视野 (${state.telescopeX + 1}, ${state.telescopeY + 1})`;
    if (state.telescopeX === 3 && state.telescopeY === 1 && !state.treeFound) {
      state.treeFound = true;
      unlockScene(state, 'tulip_tree');
      audio.lockOn();
      showBubble('锁定了树上的骷髅！');
      commit();
    } else {
      saveState(state);
    }
    drawTelescopeModal(mc, state);
  };

  const mkBtn = (label: string, dx: number, dy: number) => {
    const b = document.createElement('button');
    b.className = 'dpad-btn';
    b.textContent = label;
    b.onclick = () => move(dx, dy);
    return b;
  };

  const closeBtn = document.createElement('button');
  closeBtn.className = 'px-btn';
  closeBtn.textContent = '离开镜头';
  closeBtn.onclick = () => {
    audio.click();
    closeModal();
  };

  controls.append(mkBtn('← 左', -1, 0), mkBtn('↑ 上', 0, -1), mkBtn('↓ 下', 0, 1), mkBtn('右 →', 1, 0));
  card.append(title, mc, controls, closeBtn);
  overlayEl.appendChild(card);
}

function openSkullModal(): void {
  activeModal = 'skull';
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card';

  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = '枝头骷髅';

  const mc = document.createElement('canvas');
  mc.width = 160;
  mc.height = 120;
  mc.style.width = '280px';
  mc.style.height = '210px';
  mc.className = 'modal-canvas';
  drawSkullCloseupModal(mc, state);

  const actions = document.createElement('div');
  actions.className = 'skull-eye-actions';

  const hasLine = state.inventory.includes('bug_line') || state.skullEye !== 'none';

  const btnLeftSide = document.createElement('button');
  btnLeftSide.className = 'px-btn';
  btnLeftSide.textContent = '穿入左侧眼孔';
  btnLeftSide.onclick = () => {
    if (!hasLine) {
      audio.error();
      showBubble('需要甲虫垂线。');
      return;
    }
    removeItem(state, 'bug_line');
    state.skullEye = 'wrong';
    audio.pickup();
    showBubble('金甲虫落在了地上。');
    commit();
    closeModal();
  };

  const btnRightSide = document.createElement('button');
  btnRightSide.className = 'px-btn';
  btnRightSide.textContent = '穿入右侧眼孔';
  btnRightSide.onclick = () => {
    if (!hasLine) {
      audio.error();
      showBubble('需要甲虫垂线。');
      return;
    }
    removeItem(state, 'bug_line');
    if (!state.wrongDug) {
      // Preserve Poe's classic first-try misjudgment unless already corrected
      state.skullEye = 'wrong';
      audio.pickup();
      showBubble('金甲虫落在了地上。');
    } else {
      state.skullEye = 'right';
      audio.lockOn();
      showBubble('落点偏移了！');
    }
    commit();
    closeModal();
  };

  const closeBtn = document.createElement('button');
  closeBtn.className = 'px-btn';
  closeBtn.textContent = '返回';
  closeBtn.onclick = () => {
    audio.click();
    closeModal();
  };

  actions.append(btnLeftSide, btnRightSide);
  card.append(title, mc, actions, closeBtn);
  overlayEl.appendChild(card);
}

function openVictoryModal(): void {
  activeModal = 'victory';
  overlayEl.classList.remove('hidden');
  overlayEl.innerHTML = '';

  const card = document.createElement('div');
  card.className = 'modal-card';

  const title = document.createElement('div');
  title.className = 'victory-title';
  title.textContent = '找到了。';

  const sub = document.createElement('div');
  sub.className = 'victory-sub';
  sub.textContent = '《金甲虫：骷髅之眼》 · 第一版试玩通关';

  const replayBtn = document.createElement('button');
  replayBtn.className = 'px-btn';
  replayBtn.textContent = '再玩一次';
  replayBtn.onclick = () => {
    audio.click();
    resetGame();
  };

  card.append(title, sub, replayBtn);
  overlayEl.appendChild(card);
}

function handleHotspotClick(id: string): void {
  switch (state.scene) {
    case 'beach_cabin':
      if (id === 'driftwood') {
        state.driftwoodMoved = true;
        audio.click();
        showBubble('漂木下有什么在发光。');
        commit();
      } else if (id === 'gold_bug') {
        state.bugTaken = true;
        addItem(state, 'gold_bug');
        audio.pickup();
        showBubble('拾取了金甲虫。');
        commit();
      } else if (id === 'parchment') {
        state.parchmentTaken = true;
        addItem(state, 'parchment_blank');
        audio.pickup();
        showBubble('纸上似乎藏着什么。');
        commit();
      } else if (id === 'rope') {
        state.ropeTaken = true;
        addItem(state, 'rope');
        audio.pickup();
        showBubble('拾取了绳卷。');
        commit();
      } else if (id === 'fire_hook') {
        if (state.parchmentHeated) {
          audio.click();
          openParchmentModal();
          return;
        }
        if (state.selectedItem === 'parchment_blank') {
          state.parchmentHeated = true;
          removeItem(state, 'parchment_blank');
          addItem(state, 'parchment_revealed');
          unlockScene(state, 'cabin_desk');
          audio.fireReveal();
          showBubble('受热显出了密文！');
          commit();
          openParchmentModal();
        } else {
          audio.error();
          showBubble('挂钩正对着温暖的炉火。');
        }
      } else if (id === 'cabin_door') {
        if (state.parchmentHeated) {
          audio.click();
          goScene('cabin_desk');
        } else {
          audio.error();
          showBubble('先看看羊皮纸的秘密。');
        }
      }
      break;

    case 'cabin_desk':
      if (id.startsWith('plaque_')) {
        audio.click();
        showBubble('墙上刻着符号对照。');
      } else if (id.startsWith('dial_')) {
        const idx = Number(id.split('_')[1]) as 0 | 1 | 2;
        state.lockDials[idx] = (state.lockDials[idx] + 1) % 3;
        audio.dial();
        // Solution: △ -> ◈ -> ❖ => 骷髅(0), 山羊(1), 大树(2)
        if (state.lockDials[0] === 0 && state.lockDials[1] === 1 && state.lockDials[2] === 2) {
          state.chestOpened = true;
          addItem(state, 'telescope');
          addItem(state, 'sketch');
          unlockScene(state, 'bishop_cliff');
          audio.unlock();
          showBubble('密码箱弹开了！');
        }
        commit();
      } else if (id === 'to_cliff') {
        audio.click();
        goScene('bishop_cliff');
      }
      break;

    case 'bishop_cliff':
      if (id === 'rock_slot') {
        if (!state.telescopePlaced) {
          if (state.selectedItem === 'telescope') {
            state.telescopePlaced = true;
            removeItem(state, 'telescope');
            audio.pickup();
            commit();
            openTelescopeModal();
          } else {
            audio.error();
            showBubble('凹槽适合架设望远镜。');
          }
        } else {
          audio.click();
          openTelescopeModal();
        }
      } else if (id === 'to_tree') {
        audio.click();
        goScene('tulip_tree');
      }
      break;

    case 'tulip_tree':
      if (id === 'shovel') {
        state.shovelTaken = true;
        addItem(state, 'shovel');
        audio.pickup();
        showBubble('拾取了铁铲。');
        commit();
      } else if (id === 'tree_skull') {
        audio.click();
        openSkullModal();
      } else if (id === 'dig_wrong') {
        if (state.selectedItem === 'shovel') {
          state.wrongDug = true;
          audio.digEmpty();
          showBubble('是空的……换一只眼。', 3200);
          commit();
        } else {
          audio.error();
          showBubble('这里需要用铁铲挖掘。');
        }
      } else if (id === 'dig_right') {
        if (state.selectedItem === 'shovel') {
          state.treasureDug = true;
          audio.digTreasure();
          showBubble('碰到了坚硬的木箱！');
          commit();
        } else {
          audio.error();
          showBubble('用铁铲挖开这里。');
        }
      } else if (id === 'treasure_chest') {
        state.treasureOpened = true;
        audio.victory();
        commit();
        openVictoryModal();
      }
      break;
  }
}

function getCanvasCoords(ev: PointerEvent): { x: number; y: number } {
  const rectBox = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rectBox.left) / rectBox.width) * canvas.width,
    y: ((ev.clientY - rectBox.top) / rectBox.height) * canvas.height,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  if (activeModal !== 'none') return;
  const { x, y } = getCanvasCoords(ev);
  const hotspots = getSceneHotspots(state);
  const hit = hotspots.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  hoveredHotspotId = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  if (activeModal !== 'none') return;
  const { x, y } = getCanvasCoords(ev);
  const hotspots = getSceneHotspots(state);
  const hit = hotspots.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (hit) {
    handleHotspotClick(hit.id);
  }
});

btnHint.addEventListener('click', () => {
  audio.click();
  const hint = getNextHint(state);
  if (hint.scene !== state.scene && state.unlockedScenes.includes(hint.scene)) {
    showBubble(`先回到：${SCENE_NAMES[hint.scene]}`);
    return;
  }
  state.hintLevel = state.hintLevel === 0 ? 1 : 2;
  if (state.hintLevel >= 2) {
    showBubble(hint.text, 3200);
  } else {
    showBubble('已高亮关键位置。', 1800);
  }
  syncUI();
});

btnMute.addEventListener('click', () => {
  state.muted = !state.muted;
  audio.muted = state.muted;
  saveState(state);
  syncUI();
});

function resetGame(): void {
  clearSavedState();
  state = createInitialState();
  audio.muted = state.muted;
  closeModal();
  syncUI();
  showBubble('重新开始探索。', 1800);
}

btnReset.addEventListener('click', () => {
  audio.click();
  if (window.confirm('确定清空进度并重新开始吗？')) {
    resetGame();
  }
});

// Close modal when clicking backdrop
overlayEl.addEventListener('click', (ev) => {
  if (ev.target === overlayEl && activeModal !== 'victory') {
    audio.click();
    closeModal();
  }
});

function loop(now: number): void {
  const t = now / 1000;
  const hint = state.hintLevel >= 1 ? getNextHint(state) : null;
  renderScene(ctx, state, t, hoveredHotspotId, hint?.scene === state.scene ? hint.hotspotId : undefined);
  requestAnimationFrame(loop);
}

syncUI();
requestAnimationFrame(loop);
