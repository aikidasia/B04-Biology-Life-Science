import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import {
  initAudioAssets,
  isAudioMuted,
  playClickSfx,
  playHintSfx,
  playLockSfx,
  playMismatchSfx,
  playPickupSfx,
  playVictorySfx,
  toggleAudioMute,
  unlockAndStartBgm,
} from './audio/sfx';
import { SPECIMENS, TRAITS } from './data/biology';
import { LEVELS } from './data/levels';
import {
  computeStars,
  diagnoseSpecimenPlacement,
  diagnoseTraitPlacement,
  evaluateBoard,
  getEffectiveSpecimen,
  getNextHint,
} from './game/parsimony';
import { BoardRenderer, type Particle, type RingPulse } from './render/boardRenderer';
import { drawFossilDiagram } from './render/fossilArt';
import type {
  CuratorFeedback,
  DragPayload,
  GameStateSnapshot,
  LevelDef,
  SaveData,
  SelectedItem,
  SpecimenId,
  TraitId,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  levels: {},
  lastLevelIndex: 0,
};

class CladogramGame {
  private canvas: HTMLCanvasElement;
  private renderer: BoardRenderer;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private placedTraits: Record<string, TraitId> = {};
  private placedSpecimens: Record<string, SpecimenId> = {};
  private mistakes = 0;
  private hintsUsed = 0;
  private score = 0;
  private isLevelComplete = false;
  private victoryAnim = 0;

  private hoveredHashId: string | null = null;
  private hoveredTipId: string | null = null;
  private hintSlotId: string | null = null;
  private selected: SelectedItem | null = null;
  private drag: DragPayload | null = null;
  private inspectedSpecimen: SpecimenId | null = null;
  private feedback: CuratorFeedback | null = null;

  private particles: Particle[] = [];
  private rings: RingPulse[] = [];
  private time = 0;
  private paused = false;
  private lastRafTime = 0;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;

  // Cached DOM references
  private titleOverlay: HTMLElement;
  private levelSelectEl: HTMLElement;
  private levelTitleEl: HTMLElement;
  private levelSubtitleEl: HTMLElement;
  private progressPillEl: HTMLElement;
  private starsDisplayEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private curatorBannerEl: HTMLElement;
  private curatorTitleEl: HTMLElement;
  private curatorMsgEl: HTMLElement;
  private traitTrayEl: HTMLElement;
  private specimenTrayEl: HTMLElement;
  private specimenSectionEl: HTMLElement;
  private inspectorModalEl: HTMLElement;
  private victoryBannerEl: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('cladogram-canvas') as HTMLCanvasElement;
    this.renderer = new BoardRenderer(this.canvas);

    this.titleOverlay = document.getElementById('title-overlay') as HTMLElement;
    this.levelSelectEl = document.getElementById('level-tabs') as HTMLElement;
    this.levelTitleEl = document.getElementById('hud-level-title') as HTMLElement;
    this.levelSubtitleEl = document.getElementById('hud-level-subtitle') as HTMLElement;
    this.progressPillEl = document.getElementById('hud-progress') as HTMLElement;
    this.starsDisplayEl = document.getElementById('hud-stars') as HTMLElement;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.curatorBannerEl = document.getElementById('curator-banner') as HTMLElement;
    this.curatorTitleEl = document.getElementById('curator-title') as HTMLElement;
    this.curatorMsgEl = document.getElementById('curator-msg') as HTMLElement;
    this.traitTrayEl = document.getElementById('trait-tray') as HTMLElement;
    this.specimenTrayEl = document.getElementById('specimen-tray') as HTMLElement;
    this.specimenSectionEl = document.getElementById('specimen-section') as HTMLElement;
    this.inspectorModalEl = document.getElementById('inspector-modal') as HTMLElement;
    this.victoryBannerEl = document.getElementById('victory-banner') as HTMLElement;

    this.bindUI();
    this.bindCanvasEvents();
    this.bindKeyboard();
    this.registerWindowHandle();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.loadLevel(0, false);
    this.updateMuteButton();
    void this.bootstrapAsync();

    this.lastRafTime = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private async bootstrapAsync(): Promise<void> {
    await Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      initAudioAssets(),
      this.hydrateSave(),
    ]);
    this.renderLevelTabs();
    this.updateStarsHUD();
    this.syncWindowState();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>('cladogram_save_v1', DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          schemaVersion: 1,
          levels: raw.levels && typeof raw.levels === 'object' ? { ...raw.levels } : {},
          lastLevelIndex:
            typeof raw.lastLevelIndex === 'number' &&
            raw.lastLevelIndex >= 0 &&
            raw.lastLevelIndex < LEVELS.length
              ? raw.lastLevelIndex
              : 0,
        };
      }
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({ cladogram_save_v1: this.saveData }),
        { intervalMs: 12000 },
      );
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }
  }

  private getCurrentLevel(): LevelDef {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  private bindUI(): void {
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    startBtn.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    document.getElementById('btn-hint')?.addEventListener('click', () => {
      unlockAndStartBgm();
      this.triggerHint();
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      unlockAndStartBgm();
      playClickSfx();
      this.loadLevel(this.levelIndex, true);
    });

    this.muteBtn.addEventListener('click', () => {
      toggleAudioMute();
      this.updateMuteButton();
    });

    document.getElementById('btn-close-inspector')?.addEventListener('click', () => {
      playClickSfx();
      this.closeInspector();
    });

    this.inspectorModalEl.addEventListener('click', (e) => {
      if (e.target === this.inspectorModalEl) {
        playClickSfx();
        this.closeInspector();
      }
    });

    document.getElementById('btn-next-level')?.addEventListener('click', () => {
      unlockAndStartBgm();
      playClickSfx();
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(next, true);
    });

    document.getElementById('btn-replay-level')?.addEventListener('click', () => {
      unlockAndStartBgm();
      playClickSfx();
      this.loadLevel(this.levelIndex, true);
    });
  }

  private startGame(): void {
    unlockAndStartBgm();
    playLockSfx(2);
    this.screen = 'playing';
    document.body.classList.remove('on-title');
    this.titleOverlay.classList.add('hidden');
    this.handleResize();
    this.syncWindowState();
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'Escape') {
        this.closeInspector();
        this.selected = null;
        this.renderTrays();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const level = this.getCurrentLevel();
        const items: SelectedItem[] = [
          ...level.availableTraits.map((id) => ({
            kind: 'trait' as const,
            id,
            sourceSlotId: null,
          })),
          ...level.availableSpecimens.map((id) => ({
            kind: 'specimen' as const,
            id,
            sourceSlotId: null,
          })),
        ];
        if (items.length > 0) {
          const curIdx = this.selected
            ? items.findIndex((it) => it.kind === this.selected?.kind && it.id === this.selected?.id)
            : -1;
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (curIdx + dir + items.length) % items.length;
          this.selected = items[nextIdx];
          this.renderTrays();
          this.syncWindowState();
        }
      } else if (e.key.toLowerCase() === 'h') {
        this.triggerHint();
      } else if (e.key.toLowerCase() === 'r') {
        this.loadLevel(this.levelIndex, true);
      } else if (e.key.toLowerCase() === 'm') {
        toggleAudioMute();
        this.updateMuteButton();
      } else if (e.key >= '1' && e.key <= String(LEVELS.length)) {
        this.loadLevel(Number(e.key) - 1, true);
      }
    });
  }

  private bindCanvasEvents(): void {
    const getCanvasCoords = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing') return;
      unlockAndStartBgm();
      const { x, y } = getCanvasCoords(e);
      const level = this.getCurrentLevel();

      // 1. Check specimen inspect badge ("i") first
      const inspectTip = this.renderer.hitTestTipInspectBadge(level, x, y);
      if (inspectTip) {
        const specId = getEffectiveSpecimen(level, inspectTip.id, this.placedSpecimens);
        if (specId) {
          playClickSfx();
          this.openInspector(specId);
          return;
        }
      }

      // 2. Check hash-mark slot click/drag
      const hitHash = this.renderer.hitTestHashSlot(level, x, y);
      if (hitHash) {
        if (hitHash.fixedTrait) {
          // Clicking a fixed museum clue highlights its clade & explains it
          playClickSfx();
          const trait = TRAITS[hitHash.fixedTrait];
          this.setFeedback({
            tone: 'info',
            title: `Museum Clue · ${trait.name}`,
            message: `${trait.description}`,
            timestamp: performance.now(),
          });
          return;
        }

        // If player has a trait selected, place it immediately!
        if (this.selected && this.selected.kind === 'trait') {
          this.placeTraitOnSlot(hitHash.id, this.selected.id as TraitId, this.selected.sourceSlotId);
          this.selected = null;
          this.renderTrays();
          return;
        }

        // If slot already has a trait, pick it up to drag or return
        const existing = this.placedTraits[hitHash.id];
        if (existing) {
          playPickupSfx();
          this.drag = {
            kind: 'trait',
            id: existing,
            sourceSlotId: hitHash.id,
            x,
            y,
            startX: x,
            startY: y,
            isDragging: false,
          };
          this.canvas.setPointerCapture(e.pointerId);
        }
        return;
      }

      // 3. Check tip slot click/drag
      const hitTip = this.renderer.hitTestTipSlot(level, x, y);
      if (hitTip) {
        // If player has a specimen selected and tip is editable, place it!
        if (!hitTip.fixed && this.selected && this.selected.kind === 'specimen') {
          this.placeSpecimenOnSlot(
            hitTip.id,
            this.selected.id as SpecimenId,
            this.selected.sourceSlotId,
          );
          this.selected = null;
          this.renderTrays();
          return;
        }

        const existingSpec = getEffectiveSpecimen(level, hitTip.id, this.placedSpecimens);
        if (hitTip.fixed && existingSpec) {
          // Clicking a fixed specimen opens its inspector dossier!
          playClickSfx();
          this.openInspector(existingSpec);
          return;
        }

        if (!hitTip.fixed && existingSpec) {
          playPickupSfx();
          this.drag = {
            kind: 'specimen',
            id: existingSpec,
            sourceSlotId: hitTip.id,
            x,
            y,
            startX: x,
            startY: y,
            isDragging: false,
          };
          this.canvas.setPointerCapture(e.pointerId);
        }
        return;
      }

      // Clicked blank canvas -> deselect
      if (this.selected) {
        this.selected = null;
        this.renderTrays();
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const level = this.getCurrentLevel();

      if (this.drag) {
        this.drag.x = x;
        this.drag.y = y;
        const dist = Math.hypot(x - this.drag.startX, y - this.drag.startY);
        if (dist > 6) {
          this.drag.isDragging = true;
        }
      }

      const insideCanvas = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (insideCanvas) {
        const hh = this.renderer.hitTestHashSlot(level, x, y);
        const ht = hh ? null : this.renderer.hitTestTipSlot(level, x, y);
        this.hoveredHashId = hh?.id ?? null;
        this.hoveredTipId = ht?.id ?? null;
        this.canvas.style.cursor = this.drag?.isDragging
          ? 'grabbing'
          : hh || ht
            ? 'pointer'
            : 'default';
      } else {
        this.hoveredHashId = null;
        this.hoveredTipId = null;
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.drag) return;
      const activeDrag = this.drag;
      this.drag = null;

      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const level = this.getCurrentLevel();

      if (!activeDrag.isDragging) {
        // Treat as tap/click on a placed board item -> return to tray or inspect
        if (activeDrag.sourceSlotId) {
          if (activeDrag.kind === 'trait') {
            delete this.placedTraits[activeDrag.sourceSlotId];
            playClickSfx();
            this.afterBoardChange();
          } else {
            // Clicking a placed movable specimen opens inspector; or if already selected, returns it
            this.openInspector(activeDrag.id as SpecimenId);
          }
        }
        return;
      }

      // Drop onto board slot
      if (activeDrag.kind === 'trait') {
        const hitHash = this.renderer.hitTestHashSlot(level, x, y);
        if (hitHash && !hitHash.fixedTrait) {
          this.placeTraitOnSlot(hitHash.id, activeDrag.id as TraitId, activeDrag.sourceSlotId);
        } else if (activeDrag.sourceSlotId) {
          // Dropped outside valid slot -> return to tray
          delete this.placedTraits[activeDrag.sourceSlotId];
          playClickSfx();
          this.afterBoardChange();
        }
      } else {
        const hitTip = this.renderer.hitTestTipSlot(level, x, y);
        if (hitTip && !hitTip.fixed) {
          this.placeSpecimenOnSlot(hitTip.id, activeDrag.id as SpecimenId, activeDrag.sourceSlotId);
        } else if (activeDrag.sourceSlotId) {
          // Dropped outside valid slot -> return to tray
          delete this.placedSpecimens[activeDrag.sourceSlotId];
          playClickSfx();
          this.afterBoardChange();
        }
      }
    });
  }

  public loadLevel(index: number, showBriefing = true): void {
    const safeIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    this.levelIndex = safeIndex;
    const level = this.getCurrentLevel();

    this.placedTraits = {};
    this.placedSpecimens = {};
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.isLevelComplete = false;
    this.victoryAnim = 0;
    this.selected = null;
    this.drag = null;
    this.hintSlotId = null;
    this.hoveredHashId = null;
    this.hoveredTipId = null;
    this.particles = [];
    this.rings = [];
    this.victoryBannerEl.classList.add('hidden');
    this.closeInspector();

    this.levelTitleEl.textContent = level.title;
    this.levelSubtitleEl.textContent = level.subtitle;

    if (showBriefing) {
      this.setFeedback({
        tone: 'info',
        title: level.title,
        message: level.briefing,
        timestamp: performance.now(),
      });
    } else {
      this.setFeedback({
        tone: 'info',
        title: 'Museum Field Brief',
        message: level.briefing,
        timestamp: performance.now(),
      });
    }

    this.saveData.lastLevelIndex = safeIndex;
    this.renderLevelTabs();
    this.renderTrays();
    this.updateProgressHUD();
    this.syncWindowState();
  }

  private placeTraitOnSlot(
    targetHashId: string,
    traitId: TraitId,
    sourceSlotId: string | null,
  ): void {
    const level = this.getCurrentLevel();
    const targetSlot = level.hashSlots.find((h) => h.id === targetHashId);
    if (!targetSlot || targetSlot.fixedTrait) return;

    // Remove trait from any previous slot
    for (const [k, v] of Object.entries(this.placedTraits)) {
      if (v === traitId) delete this.placedTraits[k];
    }

    // If target already had a different trait and we dragged from another slot, swap!
    const displaced = this.placedTraits[targetHashId];
    if (displaced && sourceSlotId && sourceSlotId !== targetHashId) {
      this.placedTraits[sourceSlotId] = displaced;
    }

    this.placedTraits[targetHashId] = traitId;
    this.hintSlotId = null;

    const fb = diagnoseTraitPlacement(level, targetSlot, traitId, this.placedSpecimens);
    this.setFeedback(fb);

    const screenPt = this.renderer.toScreen(targetSlot.x, targetSlot.y);
    if (fb.tone === 'success') {
      const evalNow = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
      playLockSfx(evalNow.validCount);
      this.spawnBurst(screenPt.x, screenPt.y, '#E8CA7A', 14);
      this.score += 100;
    } else {
      this.mistakes++;
      playMismatchSfx();
      this.spawnRing(screenPt.x, screenPt.y, '#E06C5A', 42);
    }

    this.afterBoardChange();
  }

  private placeSpecimenOnSlot(
    targetTipId: string,
    specimenId: SpecimenId,
    sourceSlotId: string | null,
  ): void {
    const level = this.getCurrentLevel();
    const targetTip = level.tipSlots.find((t) => t.id === targetTipId);
    if (!targetTip || targetTip.fixed) return;

    // Remove specimen from any previous slot
    for (const [k, v] of Object.entries(this.placedSpecimens)) {
      if (v === specimenId) delete this.placedSpecimens[k];
    }

    const displaced = this.placedSpecimens[targetTipId];
    if (displaced && sourceSlotId && sourceSlotId !== targetTipId) {
      this.placedSpecimens[sourceSlotId] = displaced;
    }

    this.placedSpecimens[targetTipId] = specimenId;
    this.hintSlotId = null;

    const fb = diagnoseSpecimenPlacement(level, targetTipId, specimenId);
    this.setFeedback(fb);

    const screenPt = this.renderer.toScreen(targetTip.x, targetTip.y);
    if (fb.tone === 'success') {
      const evalNow = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
      playLockSfx(evalNow.validCount);
      this.spawnBurst(screenPt.x, screenPt.y, '#8AF0BE', 16);
      this.score += 120;
    } else {
      this.mistakes++;
      playMismatchSfx();
      this.spawnRing(screenPt.x, screenPt.y, '#E06C5A', 54);
    }

    this.afterBoardChange();
  }

  private afterBoardChange(): void {
    const level = this.getCurrentLevel();
    const evalResult = evaluateBoard(level, this.placedTraits, this.placedSpecimens);

    this.renderTrays();
    this.updateProgressHUD();

    if (evalResult.allComplete && !this.isLevelComplete) {
      this.handleLevelComplete();
    }
    this.syncWindowState();
  }

  private handleLevelComplete(): void {
    this.isLevelComplete = true;
    this.victoryAnim = 0.01;
    const level = this.getCurrentLevel();
    const stars = computeStars(this.mistakes, this.hintsUsed);
    const bonus = stars * 250;
    this.score += bonus;

    playVictorySfx();

    // Celebratory bursts at every tip!
    for (const tip of level.tipSlots) {
      const pt = this.renderer.toScreen(tip.x, tip.y);
      this.spawnBurst(pt.x, pt.y, '#F3D78B', 18);
    }

    const prev = this.saveData.levels[level.id];
    this.saveData.levels[level.id] = {
      completed: true,
      stars: Math.max(prev?.stars ?? 0, stars),
      bestScore: Math.max(prev?.bestScore ?? 0, this.score),
    };
    void saveState('cladogram_save_v1', this.saveData);

    this.setFeedback({
      tone: 'success',
      title: 'Clade Verified!',
      message: `All shared derived traits and homologous lineages locked with maximum parsimony (${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}).`,
      timestamp: performance.now(),
    });

    const starsEl = document.getElementById('victory-stars');
    const summaryEl = document.getElementById('victory-summary');
    const nextBtn = document.getElementById('btn-next-level');
    if (starsEl) starsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    if (summaryEl) {
      summaryEl.textContent =
        this.mistakes === 0 && this.hintsUsed === 0
          ? 'Flawless Parsimony! Zero mismatches.'
          : `${this.mistakes} mismatch${this.mistakes === 1 ? '' : 'es'} · ${this.hintsUsed} hint${this.hintsUsed === 1 ? '' : 's'} used`;
    }
    if (nextBtn) {
      nextBtn.textContent =
        this.levelIndex < LEVELS.length - 1 ? 'Next Exhibit →' : 'Exhibit I →';
    }

    this.victoryBannerEl.classList.remove('hidden');
    this.renderLevelTabs();
    this.updateStarsHUD();
    this.syncWindowState();
  }

  private triggerHint(): void {
    if (this.isLevelComplete) return;
    const level = this.getCurrentLevel();
    const hint = getNextHint(level, this.placedTraits, this.placedSpecimens);
    if (!hint) return;

    this.hintsUsed++;
    this.hintSlotId = hint.targetSlotId;
    playHintSfx();
    this.setFeedback(hint.feedback);

    const hashSlot = level.hashSlots.find((h) => h.id === hint.targetSlotId);
    const tipSlot = level.tipSlots.find((t) => t.id === hint.targetSlotId);
    const target = hashSlot ?? tipSlot;
    if (target) {
      const pt = this.renderer.toScreen(target.x, target.y);
      this.spawnRing(pt.x, pt.y, '#FFE082', 60);
    }
    this.syncWindowState();
  }

  private openInspector(specimenId: SpecimenId): void {
    const spec = SPECIMENS[specimenId];
    this.inspectedSpecimen = specimenId;

    const nameEl = document.getElementById('insp-name');
    const sciEl = document.getElementById('insp-sci');
    const cladeEl = document.getElementById('insp-clade');
    const eraEl = document.getElementById('insp-era');
    const noteEl = document.getElementById('insp-note');
    const featuresEl = document.getElementById('insp-features');
    const artCanvas = document.getElementById('insp-canvas') as HTMLCanvasElement | null;

    if (nameEl) nameEl.textContent = spec.name;
    if (sciEl) sciEl.textContent = spec.scientificName;
    if (cladeEl) cladeEl.textContent = spec.cladeLabel;
    if (eraEl) eraEl.textContent = spec.era;
    if (noteEl) noteEl.textContent = spec.curatorNote;

    if (featuresEl) {
      featuresEl.innerHTML = '';
      for (const f of spec.features) {
        const li = document.createElement('li');
        li.className = f.present ? 'feat-yes' : 'feat-no';
        li.innerHTML = `<span class="feat-mark">${f.present ? '✓' : '✕'}</span><span>${f.label}</span>`;
        featuresEl.appendChild(li);
      }
    }

    if (artCanvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      artCanvas.width = 220 * dpr;
      artCanvas.height = 140 * dpr;
      const ctx = artCanvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, 220, 140);
        drawFossilDiagram(ctx, specimenId, 110, 70, 128, {
          color: '#F4EFE6',
          accent: '#E8CA7A',
          glow: true,
        });
      }
    }

    this.inspectorModalEl.classList.remove('hidden');
    this.syncWindowState();
  }

  private closeInspector(): void {
    this.inspectedSpecimen = null;
    this.inspectorModalEl.classList.add('hidden');
    this.syncWindowState();
  }

  private setFeedback(fb: CuratorFeedback): void {
    this.feedback = fb;
    this.curatorBannerEl.dataset.tone = fb.tone;
    this.curatorTitleEl.textContent = fb.title;
    this.curatorMsgEl.textContent = fb.message;
  }

  private renderLevelTabs(): void {
    this.levelSelectEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const progress = this.saveData.levels[lvl.id];
      btn.className =
        'level-tab' +
        (idx === this.levelIndex ? ' active' : '') +
        (progress?.completed ? ' completed' : '');
      const starMark = progress?.completed ? ` ${'★'.repeat(progress.stars)}` : '';
      btn.textContent = `${idx + 1}${starMark}`;
      btn.title = `${lvl.title}`;
      btn.addEventListener('click', () => {
        unlockAndStartBgm();
        playClickSfx();
        this.loadLevel(idx, true);
      });
      this.levelSelectEl.appendChild(btn);
    });
  }

  private renderTrays(): void {
    const level = this.getCurrentLevel();

    // 1. Traits tray
    this.traitTrayEl.innerHTML = '';
    const placedTraitSet = new Set(Object.values(this.placedTraits));

    for (const traitId of level.availableTraits) {
      const trait = TRAITS[traitId];
      const isPlaced = placedTraitSet.has(traitId);
      const isSelected =
        this.selected?.kind === 'trait' && this.selected.id === traitId;

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className =
        'tray-chip trait-chip' +
        (isPlaced ? ' placed' : '') +
        (isSelected ? ' selected' : '');
      chip.textContent = trait.shortName;
      chip.title = trait.description;

      chip.addEventListener('pointerdown', (e) => {
        if (this.screen !== 'playing') return;
        unlockAndStartBgm();
        playPickupSfx();

        // Start drag from tray
        const rect = this.canvas.getBoundingClientRect();
        this.drag = {
          kind: 'trait',
          id: traitId,
          sourceSlotId: null,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          startX: e.clientX - rect.left,
          startY: e.clientY - rect.top,
          isDragging: false,
        };
      });

      chip.addEventListener('click', () => {
        if (this.screen !== 'playing') return;
        unlockAndStartBgm();
        if (isSelected) {
          this.selected = null;
        } else {
          this.selected = { kind: 'trait', id: traitId, sourceSlotId: null };
          this.setFeedback({
            tone: 'info',
            title: `Selected Trait · ${trait.name}`,
            message: `${trait.description} Tap any pulsing hash-mark on the cladogram to place it.`,
            timestamp: performance.now(),
          });
        }
        this.renderTrays();
      });

      this.traitTrayEl.appendChild(chip);
    }

    // 2. Specimens tray (only shown on mixed levels)
    if (level.availableSpecimens.length === 0) {
      this.specimenSectionEl.classList.add('hidden');
    } else {
      this.specimenSectionEl.classList.remove('hidden');
      this.specimenTrayEl.innerHTML = '';
      const placedSpecSet = new Set(Object.values(this.placedSpecimens));

      for (const specId of level.availableSpecimens) {
        const spec = SPECIMENS[specId];
        const isPlaced = placedSpecSet.has(specId);
        const isSelected =
          this.selected?.kind === 'specimen' && this.selected.id === specId;

        const wrap = document.createElement('div');
        wrap.className =
          'tray-chip specimen-chip' +
          (isPlaced ? ' placed' : '') +
          (isSelected ? ' selected' : '');

        const thumb = document.createElement('canvas');
        thumb.width = 56;
        thumb.height = 36;
        thumb.className = 'specimen-thumb';
        const tctx = thumb.getContext('2d');
        if (tctx) {
          drawFossilDiagram(tctx, specId, 28, 18, 34, {
            color: '#F4EFE6',
            accent: '#E8CA7A',
          });
        }

        const label = document.createElement('span');
        label.className = 'specimen-chip-name';
        label.textContent = spec.name;

        const infoBtn = document.createElement('button');
        infoBtn.type = 'button';
        infoBtn.className = 'chip-inspect-btn';
        infoBtn.textContent = 'i';
        infoBtn.title = `Inspect ${spec.name}`;
        infoBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          unlockAndStartBgm();
          playClickSfx();
          this.openInspector(specId);
        });

        wrap.appendChild(thumb);
        wrap.appendChild(label);
        wrap.appendChild(infoBtn);

        wrap.addEventListener('pointerdown', (e) => {
          if ((e.target as HTMLElement).classList.contains('chip-inspect-btn')) return;
          if (this.screen !== 'playing') return;
          unlockAndStartBgm();
          playPickupSfx();

          const rect = this.canvas.getBoundingClientRect();
          this.drag = {
            kind: 'specimen',
            id: specId,
            sourceSlotId: null,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            startX: e.clientX - rect.left,
            startY: e.clientY - rect.top,
            isDragging: false,
          };
        });

        wrap.addEventListener('click', (e) => {
          if ((e.target as HTMLElement).classList.contains('chip-inspect-btn')) return;
          if (this.screen !== 'playing') return;
          unlockAndStartBgm();
          if (isSelected) {
            this.selected = null;
          } else {
            this.selected = { kind: 'specimen', id: specId, sourceSlotId: null };
            this.setFeedback({
              tone: 'info',
              title: `Selected Specimen · ${spec.name}`,
              message: `${spec.curatorNote} Tap a branch tip slot to place it.`,
              timestamp: performance.now(),
            });
          }
          this.renderTrays();
        });

        this.specimenTrayEl.appendChild(wrap);
      }
    }
  }

  private updateProgressHUD(): void {
    const level = this.getCurrentLevel();
    const evalResult = evaluateBoard(level, this.placedTraits, this.placedSpecimens);
    this.progressPillEl.textContent = `${evalResult.validCount}/${evalResult.totalInteractive} Locked`;
  }

  private getTotalStars(): number {
    return Object.values(this.saveData.levels).reduce((acc, p) => acc + (p.stars || 0), 0);
  }

  private updateStarsHUD(): void {
    const total = this.getTotalStars();
    this.starsDisplayEl.textContent = `★ ${total}/${LEVELS.length * 3}`;
  }

  private updateMuteButton(): void {
    const muted = isAudioMuted();
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.title = muted ? 'Unmute Audio (M)' : 'Mute Audio (M)';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute Audio' : 'Mute Audio');
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    this.spawnRing(x, y, color, 48);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 40 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        size: 1.8 + Math.random() * 2.4,
        color,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, maxRadius: number): void {
    this.rings.push({
      x,
      y,
      radius: 8,
      maxRadius,
      life: 0.5,
      maxLife: 0.5,
      color,
    });
  }

  private handleResize(): void {
    const container = document.getElementById('board-stage');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.renderer.resize(rect.width, rect.height);
    }
  }

  private step(dt: number): void {
    const clamped = Math.min(0.05, Math.max(0, dt));
    this.time += clamped;
    this.renderer.updateDust(clamped);

    if (this.isLevelComplete && this.victoryAnim < 1) {
      this.victoryAnim = Math.min(1, this.victoryAnim + clamped * 1.4);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= clamped;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= clamped;
      if (r.life <= 0) this.rings.splice(i, 1);
    }

    const level = this.getCurrentLevel();
    const evaluation = evaluateBoard(level, this.placedTraits, this.placedSpecimens);

    // Live inheritance highlight whenever hovering a hash-mark OR dragging a trait over one
    let activeInheritanceHashId: string | null = this.hoveredHashId;
    if (!activeInheritanceHashId && this.hintSlotId) {
      if (level.hashSlots.some((h) => h.id === this.hintSlotId)) {
        activeInheritanceHashId = this.hintSlotId;
      }
    }

    this.renderer.render({
      level,
      placedTraits: this.placedTraits,
      placedSpecimens: this.placedSpecimens,
      evaluation,
      hoveredHashId: this.hoveredHashId,
      hoveredTipId: this.hoveredTipId,
      activeInheritanceHashId,
      hintSlotId: this.hintSlotId,
      selected: this.selected,
      drag: this.drag,
      time: this.time,
      victoryAnim: this.victoryAnim,
      particles: this.particles,
      rings: this.rings,
    });
  }

  private loop(now: number): void {
    const dt = (now - this.lastRafTime) / 1000;
    this.lastRafTime = now;
    if (!this.paused) {
      this.step(dt);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const level = this.getCurrentLevel();
    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelId: level.id,
      levelTitle: level.title,
      score: this.score,
      lives: Math.max(0, 3 - this.mistakes),
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      placedTraits: { ...this.placedTraits },
      placedSpecimens: { ...this.placedSpecimens },
      isLevelComplete: this.isLevelComplete,
      totalStars: this.getTotalStars(),
      player: {
        selectedKind: this.selected?.kind ?? null,
        selectedId: this.selected?.id ?? null,
        inspectedSpecimen: this.inspectedSpecimen,
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastRafTime = performance.now();
      },
      loadLevel: (index: number) => {
        this.loadLevel(index, true);
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CladogramGame();
});
