import {
  ABILITY_CONFIGS,
  ANTIGEN_ORDER,
  BARRIER_COST,
  BARRIER_REPAIR_COST,
  UNIT_CONFIGS,
  VACCINATE_COST,
  WAVES,
} from './config';
import type {
  AbilityType,
  AntigenMemoryState,
  AntigenShape,
  DeploySelection,
  GameSnapshot,
  PlacedBarrierState,
  PlacedUnitState,
  SaveRecord,
} from './types';

export interface UICallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onLaunchWave: () => void;
  onSelectDeploy: (sel: DeploySelection | null) => void;
  onSelectAbility: (ability: AbilityType | null) => void;
  onVaccinate: () => void;
  onToggleSpeed: () => void;
  onToggleMute: () => void;
  onCancelAction: () => void;
  onUpgradeSelected: () => void;
  onSellSelected: () => void;
  onCloseInspector: () => void;
}

export class GameUI {
  private callbacks: UICallbacks;

  private hudRoot = document.getElementById('hud-root') as HTMLElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private endOverlay = document.getElementById('end-overlay') as HTMLElement;
  private titleRecord = document.getElementById('title-record') as HTMLElement;
  private endBadge = document.getElementById('end-badge') as HTMLElement;
  private endTitle = document.getElementById('end-title') as HTMLElement;
  private endSummary = document.getElementById('end-summary') as HTMLElement;

  private healthEl = document.getElementById('hud-health') as HTMLElement;
  private atpEl = document.getElementById('hud-atp') as HTMLElement;
  private waveEl = document.getElementById('hud-wave') as HTMLElement;
  private scoreEl = document.getElementById('hud-score') as HTMLElement;

  private btnWave = document.getElementById('btn-wave') as HTMLButtonElement;
  private btnVaccinate = document.getElementById('btn-vaccinate') as HTMLButtonElement;
  private vaccinateCostEl = document.getElementById('vaccinate-cost') as HTMLElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private toastContainer = document.getElementById('toast-container') as HTMLElement;
  private actionHint = document.getElementById('action-hint') as HTMLElement;
  private actionHintText = document.getElementById('action-hint-text') as HTMLElement;

  private inspectorCard = document.getElementById('inspector-card') as HTMLElement;
  private inspTitle = document.getElementById('insp-title') as HTMLElement;
  private inspStats = document.getElementById('insp-stats') as HTMLElement;
  private inspUpgrade = document.getElementById('insp-upgrade') as HTMLButtonElement;
  private inspSell = document.getElementById('insp-sell') as HTMLButtonElement;

  private unitButtons: Map<DeploySelection, HTMLButtonElement> = new Map();
  private abilityButtons: Map<AbilityType, HTMLButtonElement> = new Map();
  private memorySlots: Map<AntigenShape, HTMLElement> = new Map();

  private isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.bindElements();
  }

  private bindElements(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.callbacks.onStartGame();
    });
    this.titleOverlay.addEventListener('click', () => {
      if (!this.titleOverlay.classList.contains('hidden')) {
        this.callbacks.onStartGame();
      }
    });
    document.getElementById('btn-restart-game')?.addEventListener('click', () => {
      this.callbacks.onRestartGame();
    });
    this.btnWave.addEventListener('click', () => this.callbacks.onLaunchWave());
    this.btnVaccinate.addEventListener('click', () => this.callbacks.onVaccinate());
    this.btnSpeed.addEventListener('click', () => this.callbacks.onToggleSpeed());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    document.getElementById('btn-cancel-action')?.addEventListener('click', () => {
      this.callbacks.onCancelAction();
    });
    document.getElementById('insp-close')?.addEventListener('click', () => {
      this.callbacks.onCloseInspector();
    });
    this.inspUpgrade.addEventListener('click', () => this.callbacks.onUpgradeSelected());
    this.inspSell.addEventListener('click', () => this.callbacks.onSellSelected());

    document.querySelectorAll<HTMLButtonElement>('.unit-card').forEach((btn) => {
      const unit = btn.dataset.unit as DeploySelection;
      this.unitButtons.set(unit, btn);
      btn.addEventListener('click', () => this.callbacks.onSelectDeploy(unit));
    });

    document.querySelectorAll<HTMLButtonElement>('.ability-btn').forEach((btn) => {
      const ability = btn.dataset.ability as AbilityType;
      this.abilityButtons.set(ability, btn);
      btn.addEventListener('click', () => this.callbacks.onSelectAbility(ability));
    });

    document.querySelectorAll<HTMLElement>('.memory-slot').forEach((slot) => {
      const antigen = slot.dataset.antigen as AntigenShape;
      this.memorySlots.set(antigen, slot);
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      if (!this.titleOverlay.classList.contains('hidden')) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.callbacks.onStartGame();
        }
        return;
      }
      if (ev.key === '1') this.callbacks.onSelectDeploy('barrier');
      else if (ev.key === '2') this.callbacks.onSelectDeploy('macrophage');
      else if (ev.key === '3') this.callbacks.onSelectDeploy('bcell');
      else if (ev.key === '4') this.callbacks.onSelectDeploy('tcell');
      else if (ev.key.toLowerCase() === 'q') this.callbacks.onSelectAbility('fever');
      else if (ev.key.toLowerCase() === 'w') this.callbacks.onSelectAbility('chemical');
      else if (ev.key.toLowerCase() === 'e') this.callbacks.onSelectAbility('lymph');
      else if (ev.key.toLowerCase() === 'v') this.callbacks.onVaccinate();
      else if (ev.key === ' ') {
        ev.preventDefault();
        this.callbacks.onLaunchWave();
      } else if (ev.key === 'Escape') {
        this.callbacks.onCancelAction();
      }
    });
  }

  public setRecord(record: SaveRecord): void {
    if (record.highScore > 0) {
      this.titleRecord.textContent = `Best Score: ${record.highScore}  •  Best Wave: ${record.bestWave}/${WAVES.length}`;
    } else {
      this.titleRecord.textContent = '';
    }
    this.updateMute(record.muted);
  }

  public updateMute(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    this.btnMute.classList.toggle('active', !muted);
  }

  public setScreen(screen: 'title' | 'playing' | 'gameover' | 'victory', summaryText = ''): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudRoot.classList.toggle('hidden', screen !== 'playing');
    const isEnd = screen === 'gameover' || screen === 'victory';
    this.endOverlay.classList.toggle('hidden', !isEnd);

    if (isEnd) {
      this.hideInspector();
      this.setActionHint(null);
      if (screen === 'victory') {
        this.endBadge.textContent = 'Body Tissues Protected';
        this.endTitle.textContent = 'IMMUNITY ACHIEVED!';
      } else {
        this.endBadge.textContent = 'Infection Overwhelmed Tissue';
        this.endTitle.textContent = 'TISSUE COMPROMISED';
      }
      this.endSummary.textContent = summaryText;
    }
  }

  public updateHUD(
    snap: GameSnapshot,
    memory: Record<AntigenShape, AntigenMemoryState>,
    abilityCooldowns: Record<AbilityType, number>,
    selectedDeploy: DeploySelection | null,
    selectedAbility: AbilityType | null
  ): void {
    this.healthEl.textContent = `${Math.max(0, Math.ceil(snap.lives))}/${snap.maxLives}`;
    this.atpEl.textContent = `${Math.floor(snap.atp)}`;
    this.waveEl.textContent = `${snap.wave}/${snap.totalWaves}`;
    this.scoreEl.textContent = `${snap.score}`;
    this.btnSpeed.textContent = `${snap.speedMultiplier}x`;
    this.btnSpeed.classList.toggle('active', snap.speedMultiplier === 2);

    // Wave button state
    if (snap.wave >= snap.totalWaves && !snap.waveActive) {
      this.btnWave.disabled = true;
      this.btnWave.textContent = 'All Waves Clear';
    } else if (snap.waveActive) {
      this.btnWave.disabled = true;
      this.btnWave.textContent = `Wave ${snap.wave} Active`;
    } else {
      this.btnWave.disabled = false;
      this.btnWave.textContent = `Launch Wave ${snap.wave + 1}`;
    }

    // Memory Bank slots
    let hasUntrained = false;
    for (const shape of ANTIGEN_ORDER) {
      const m = memory[shape];
      const slot = this.memorySlots.get(shape);
      if (!slot) continue;
      if (!m.trained) hasUntrained = true;
      slot.classList.toggle('trained', m.trained);
      slot.classList.toggle('scanning', !m.trained && m.progress > 0.01);
      const pctEl = slot.querySelector('.scan-pct') as HTMLElement | null;
      if (pctEl) {
        pctEl.textContent = `${Math.min(99, Math.floor(m.progress * 100))}%`;
      }
    }

    this.btnVaccinate.disabled = !hasUntrained || snap.atp < VACCINATE_COST;
    this.vaccinateCostEl.textContent = hasUntrained ? `${VACCINATE_COST} ATP` : 'ALL READY';

    // Unit deployment buttons
    const costs: Record<DeploySelection, number> = {
      barrier: BARRIER_COST,
      macrophage: UNIT_CONFIGS.macrophage.cost,
      bcell: UNIT_CONFIGS.bcell.cost,
      tcell: UNIT_CONFIGS.tcell.cost,
    };
    this.unitButtons.forEach((btn, key) => {
      btn.classList.toggle('selected', selectedDeploy === key);
      btn.classList.toggle('unaffordable', snap.atp < costs[key]);
    });

    // Ability buttons
    (Object.keys(ABILITY_CONFIGS) as AbilityType[]).forEach((ab) => {
      const btn = this.abilityButtons.get(ab);
      if (!btn) return;
      const cd = abilityCooldowns[ab];
      const onCd = cd > 0.05;
      btn.disabled = onCd;
      btn.classList.toggle('on-cd', onCd);
      btn.classList.toggle('selected', selectedAbility === ab);
      const cdEl = btn.querySelector('.ability-cd') as HTMLElement | null;
      if (cdEl && onCd) {
        cdEl.textContent = `${Math.ceil(cd)}s`;
      }
    });

    // Action hint
    const verb = this.isTouch ? 'Tap' : 'Click';
    if (selectedDeploy === 'barrier') {
      this.setActionHint(`${verb} a Narrow Capillary slot on the vessel to place a Mucus Wall`);
    } else if (selectedDeploy) {
      const cfg = UNIT_CONFIGS[selectedDeploy];
      this.setActionHint(`${verb} any glowing tissue pad to deploy ${cfg.name} (${cfg.cost} ATP)`);
    } else if (selectedAbility === 'chemical') {
      this.setActionHint(`${verb} anywhere on the bloodstream to unleash Chemical Flood`);
    } else if (selectedAbility === 'lymph') {
      this.setActionHint(`${verb} a vessel zone to drop the Lymph Node Patrol Squad`);
    } else {
      this.setActionHint(null);
    }
  }

  public setActionHint(text: string | null): void {
    if (!text) {
      this.actionHint.classList.remove('visible');
      return;
    }
    this.actionHintText.textContent = text;
    this.actionHint.classList.add('visible');
  }

  public showUnitInspector(unit: PlacedUnitState, currentAtp: number): void {
    const cfg = UNIT_CONFIGS[unit.type];
    const dmg = Math.round(cfg.damage * (1 + (unit.level - 1) * 0.42));
    const range = Math.round(cfg.range * (1 + (unit.level - 1) * 0.12));
    const refund = Math.round(unit.totalSpent * 0.7);

    this.inspTitle.textContent = `${cfg.name} Lv.${unit.level}`;
    this.inspStats.innerHTML = `${cfg.role}<br>Power: <strong>${dmg}</strong> • Range: <strong>${range}</strong> • Neutralized: <strong>${unit.kills}</strong>`;

    if (unit.level < 3) {
      const upCost = cfg.upgradeCosts[unit.level - 1];
      this.inspUpgrade.textContent = `Upgrade (${upCost})`;
      this.inspUpgrade.disabled = currentAtp < upCost;
    } else {
      this.inspUpgrade.textContent = 'MAX LEVEL';
      this.inspUpgrade.disabled = true;
    }
    this.inspSell.textContent = `Recycle (+${refund})`;
    this.inspectorCard.classList.add('visible');
  }

  public showBarrierInspector(barrier: PlacedBarrierState, currentAtp: number): void {
    const hpPct = Math.round((barrier.hp / barrier.maxHp) * 100);
    const refund = Math.round(barrier.totalSpent * 0.65);

    this.inspTitle.textContent = 'Skin & Mucus Wall';
    this.inspStats.innerHTML = `Innate Barrier — Slows pathogens by 55% and absorbs hits.<br>Integrity: <strong>${Math.ceil(barrier.hp)}/${barrier.maxHp} (${hpPct}%)</strong>`;

    if (barrier.hp < barrier.maxHp - 1) {
      this.inspUpgrade.textContent = `Repair (${BARRIER_REPAIR_COST})`;
      this.inspUpgrade.disabled = currentAtp < BARRIER_REPAIR_COST;
    } else {
      this.inspUpgrade.textContent = 'FULL INTEGRITY';
      this.inspUpgrade.disabled = true;
    }
    this.inspSell.textContent = `Remove (+${refund})`;
    this.inspectorCard.classList.add('visible');
  }

  public hideInspector(): void {
    this.inspectorCard.classList.remove('visible');
  }

  public showToast(
    message: string,
    variant: 'info' | 'swarm' | 'warning' | 'fever' = 'info',
    durationMs = 3400
  ): void {
    // Keep max 1 toast so banners never stack over the upper bloodstream
    while (this.toastContainer.children.length >= 1) {
      this.toastContainer.firstElementChild?.remove();
    }
    const el = document.createElement('div');
    el.className = `edu-toast ${variant}`;
    el.textContent = message;
    this.toastContainer.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, durationMs);
  }
}
