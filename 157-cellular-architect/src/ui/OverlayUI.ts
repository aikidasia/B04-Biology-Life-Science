import EventEmitter from 'eventemitter3';
import {
  HABITATS,
  HABITAT_ORDER,
  MUTATIONS,
  ORGANELLES,
  SPECIMEN_SKINS,
  computeCellStats,
} from '../data/biology';
import type {
  GamePhase,
  HabitatId,
  MutationDef,
  OrganelleId,
  PlacedOrganelle,
  RunModifiers,
} from '../types';

export interface HudSnapshot {
  energy: number;
  maxEnergy: number;
  water: number;
  maxWater: number;
  hp: number;
  maxHp: number;
  timer: number;
  score: number;
  cloneMultiplier: number;
  abilityCooldown: number;
  abilityMaxCooldown: number;
  abilityName: string;
  shiftBanner: string | null;
  shiftDanger: boolean;
  dangerPulse: number; // 0..1
}

export class OverlayUI {
  public readonly events = new EventEmitter();

  private titleScreen = document.getElementById('title-screen')!;
  private buildUI = document.getElementById('build-ui')!;
  private survivalUI = document.getElementById('survival-ui')!;
  private labScreen = document.getElementById('lab-screen')!;
  private gameoverScreen = document.getElementById('gameover-screen')!;
  private dangerVignette = document.getElementById('danger-vignette')!;

  private titleHabitats = document.getElementById('title-habitats')!;
  private titleBestScore = document.getElementById('title-best-score')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private buildBadge = document.getElementById('build-habitat-badge')!;
  private buildName = document.getElementById('build-habitat-name')!;
  private statEnergy = document.getElementById('stat-energy')!;
  private statTurgor = document.getElementById('stat-turgor')!;
  private statDefense = document.getElementById('stat-defense')!;
  private statMobility = document.getElementById('stat-mobility')!;
  private buildTooltip = document.getElementById('build-tooltip')!;
  private organelleDock = document.getElementById('organelle-dock')!;
  private buildSlotCounter = document.getElementById('build-slot-counter')!;
  private btnLaunchSurvival = document.getElementById('btn-launch-survival') as HTMLButtonElement;

  private valEnergy = document.getElementById('val-energy')!;
  private barEnergy = document.getElementById('bar-energy')!;
  private valWater = document.getElementById('val-water')!;
  private barWater = document.getElementById('bar-water')!;
  private valHp = document.getElementById('val-hp')!;
  private barHp = document.getElementById('bar-hp')!;
  private valTimer = document.getElementById('val-timer')!;
  private valScore = document.getElementById('val-score')!;
  private valMult = document.getElementById('val-mult')!;
  private eventBanner = document.getElementById('event-banner')!;
  private survControlHint = document.getElementById('surv-control-hint')!;
  private btnAbility = document.getElementById('btn-ability') as HTMLButtonElement;

  private labTitle = document.getElementById('lab-title')!;
  private labScoreDisplay = document.getElementById('lab-score-display')!;
  private labMutations = document.getElementById('lab-mutations')!;
  private labClonesSkins = document.getElementById('lab-clones-skins')!;
  private labNextHabitatInfo = document.getElementById('lab-next-habitat-info')!;
  private btnNextRound = document.getElementById('btn-next-round') as HTMLButtonElement;

  private gameoverReason = document.getElementById('gameover-reason')!;
  private gameoverTip = document.getElementById('gameover-tip')!;
  private goScore = document.getElementById('go-score')!;
  private goRound = document.getElementById('go-round')!;
  private goBest = document.getElementById('go-best')!;
  private btnRetryRound = document.getElementById('btn-retry-round') as HTMLButtonElement;
  private btnBackTitle = document.getElementById('btn-back-title') as HTMLButtonElement;

  private selectedStartHabitat: HabitatId = 'meadow';
  private pickedMutationId: string | null = null;
  private pickedCloneBonus = 0.5;
  private pickedSkinId: string | null = null;

  constructor() {
    this.renderTitleHabitats();
    this.bindStaticEvents();
  }

  private bindStaticEvents(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.events.emit('start-game', this.selectedStartHabitat);
    });

    this.btnMute.addEventListener('click', () => {
      this.events.emit('toggle-mute');
    });

    this.btnLaunchSurvival.addEventListener('click', () => {
      this.events.emit('launch-survival');
    });

    this.btnAbility.addEventListener('click', () => {
      this.events.emit('trigger-ability');
    });

    this.btnNextRound.addEventListener('click', () => {
      this.events.emit('lab-confirm', {
        mutationId: this.pickedMutationId,
        cloneBonus: this.pickedCloneBonus,
        skinId: this.pickedSkinId,
      });
    });

    this.btnRetryRound.addEventListener('click', () => {
      this.events.emit('retry-round');
    });

    this.btnBackTitle.addEventListener('click', () => {
      this.events.emit('back-title');
    });
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'OFF' : 'SFX';
    this.btnMute.style.opacity = muted ? '0.55' : '1';
  }

  public setBestScore(best: number): void {
    this.titleBestScore.textContent = `Best Bio-Score: ${best}`;
  }

  public setPhase(phase: GamePhase): void {
    this.titleScreen.classList.toggle('hidden', phase !== 'title');
    this.buildUI.classList.toggle('hidden', phase !== 'build');
    this.survivalUI.classList.toggle('hidden', phase !== 'playing');
    this.labScreen.classList.toggle('hidden', phase !== 'lab');
    this.gameoverScreen.classList.toggle('hidden', phase !== 'gameover');

    if (phase !== 'playing') {
      this.dangerVignette.style.opacity = '0';
      this.eventBanner.classList.add('hidden');
    }
  }

  private renderTitleHabitats(): void {
    this.titleHabitats.innerHTML = '';
    for (const id of HABITAT_ORDER) {
      const hab = HABITATS[id];
      const btn = document.createElement('button');
      btn.className = `habitat-btn${id === this.selectedStartHabitat ? ' selected' : ''}`;
      btn.innerHTML = `
        <span class="hab-type" style="color:${hab.accentHex}">${hab.cellLabel}</span>
        <span class="hab-name">${hab.name}</span>
      `;
      btn.addEventListener('click', () => {
        this.selectedStartHabitat = id;
        this.renderTitleHabitats();
        this.events.emit('preview-habitat', id);
      });
      this.titleHabitats.appendChild(btn);
    }
  }

  public renderBuildPhase(
    habitatId: HabitatId,
    round: number,
    placed: PlacedOrganelle[],
    maxSlots: number,
    mods: RunModifiers
  ): void {
    const hab = HABITATS[habitatId];
    this.buildBadge.textContent = `ROUND ${round} · ${hab.cellLabel.toUpperCase()}`;
    this.buildBadge.style.color = hab.accentHex;
    this.buildName.textContent = hab.name;

    const stats = computeCellStats(habitatId, placed, mods);
    this.statEnergy.textContent = String(stats.maxEnergy);
    this.statTurgor.textContent = String(stats.maxWater);
    this.statDefense.textContent = String(stats.defense);
    this.statMobility.textContent = stats.mobility > 0 ? String(stats.mobility) : 'Fixed';
    this.buildSlotCounter.textContent = `Slots: ${placed.length} / ${maxSlots}`;

    // Show all legally compatible organelles for this cell type plus the most instructive
    // contrasting locked organelles (capped at 8 total so every card fits cleanly without clipping).
    const compatible = ORGANELLES.filter((o) => o.allowedCellTypes.includes(hab.cellType));
    const keyLockedIds: Record<HabitatId, OrganelleId[]> = {
      meadow: ['flexible_membrane', 'lysosome', 'nucleoid'],
      bloodstream: ['cell_wall', 'chloroplast', 'nucleoid'],
      vent: ['nucleus', 'chloroplast', 'mitochondrion'],
    };
    const lockedPool = keyLockedIds[habitatId]
      .map((id) => ORGANELLES.find((o) => o.id === id))
      .filter((o): o is (typeof ORGANELLES)[number] => Boolean(o));
    const maxLocked = Math.max(2, 8 - compatible.length);
    const displayed = [...compatible, ...lockedPool.slice(0, maxLocked)];

    this.organelleDock.innerHTML = '';
    for (const org of displayed) {
      const allowed = org.allowedCellTypes.includes(hab.cellType);
      const count = placed.filter((p) => p.id === org.id).length;
      const atMax = count >= org.maxCount;
      const card = document.createElement('button');
      card.className = `org-card${!allowed ? ' locked' : ''}`;
      card.draggable = allowed && !atMax && placed.length < maxSlots;

      const iconHtml = org.spriteKey
        ? `<img src="assets/sprites/${org.spriteKey}.png" alt="${org.name}" />`
        : `<div class="org-swatch" style="color:${org.color};border-color:${org.color}">${org.swatchIcon}</div>`;

      const tagText = !allowed
        ? 'LOCKED'
        : count > 0
          ? `${count}/${org.maxCount} · ${org.shortTag}`
          : org.shortTag;

      card.innerHTML = `
        ${iconHtml}
        <span class="org-name">${org.name}</span>
        <span class="org-tag">${tagText}</span>
      `;

      const showTip = () => {
        if (!allowed) {
          const reason = org.lockReasons[hab.cellType] ?? 'Incompatible with this cell type.';
          this.buildTooltip.textContent = `LOCKED (${org.name}): ${reason}`;
          this.buildTooltip.classList.add('locked-tip');
        } else {
          this.buildTooltip.textContent = `${org.name}: ${org.description}`;
          this.buildTooltip.classList.remove('locked-tip');
        }
      };

      card.addEventListener('pointerenter', showTip);
      card.addEventListener('focus', showTip);
      card.addEventListener('click', () => {
        showTip();
        if (!allowed) {
          this.events.emit('organelle-locked', org.id);
          return;
        }
        this.events.emit('organelle-add', { id: org.id });
      });

      card.addEventListener('dragstart', (e) => {
        if (!allowed) {
          e.preventDefault();
          return;
        }
        showTip();
        e.dataTransfer?.setData('text/plain', org.id);
        this.events.emit('organelle-drag-start', org.id);
      });

      this.organelleDock.appendChild(card);
    }

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    this.survControlHint.textContent = isCoarse ? hab.mobileHint : hab.desktopHint;
  }

  public updateSurvivalHud(snap: HudSnapshot): void {
    const ePct = Math.max(0, Math.min(100, Math.round((snap.energy / snap.maxEnergy) * 100)));
    const wPct = Math.max(0, Math.min(100, Math.round((snap.water / snap.maxWater) * 100)));
    const hPct = Math.max(0, Math.min(100, Math.round((snap.hp / snap.maxHp) * 100)));

    this.valEnergy.textContent = `${ePct}%`;
    this.barEnergy.style.width = `${ePct}%`;
    this.valWater.textContent = `${wPct}%`;
    this.barWater.style.width = `${wPct}%`;
    this.valHp.textContent = `${hPct}%`;
    this.barHp.style.width = `${hPct}%`;

    this.valTimer.textContent = `${Math.max(0, Math.ceil(snap.timer))}s`;
    this.valScore.textContent = String(Math.floor(snap.score));
    this.valMult.textContent = `x${snap.cloneMultiplier.toFixed(1)}`;

    if (snap.abilityCooldown > 0.05) {
      this.btnAbility.disabled = true;
      this.btnAbility.textContent = `${snap.abilityName} (${snap.abilityCooldown.toFixed(1)}s)`;
    } else {
      this.btnAbility.disabled = false;
      this.btnAbility.textContent = snap.abilityName;
    }

    if (snap.shiftBanner) {
      this.eventBanner.textContent = snap.shiftBanner;
      this.eventBanner.classList.remove('hidden');
      this.eventBanner.classList.toggle('danger', snap.shiftDanger);
    } else {
      this.eventBanner.classList.add('hidden');
    }

    this.dangerVignette.style.opacity = String(snap.dangerPulse.toFixed(3));
  }

  public renderEvolutionLab(
    roundCompleted: number,
    score: number,
    mods: RunModifiers,
    nextHabitatId: HabitatId
  ): void {
    const nextHab = HABITATS[nextHabitatId];
    this.labTitle.textContent = `Round ${roundCompleted} Survived!`;
    this.labScoreDisplay.textContent = `Score: ${Math.floor(score)} · Clone x${mods.cloneMultiplier.toFixed(1)}`;
    this.labNextHabitatInfo.textContent = `Next Habitat: ${nextHab.name} (${nextHab.cellLabel})`;

    // Pick 3 random mutations
    const pool = [...MUTATIONS].sort(() => Math.random() - 0.5).slice(0, 3);
    this.pickedMutationId = pool[0].id;
    this.pickedCloneBonus = 0.5;
    this.pickedSkinId = mods.skinId;

    const renderMutCards = () => {
      this.labMutations.innerHTML = '';
      pool.forEach((mut: MutationDef) => {
        const el = document.createElement('button');
        el.className = `lab-option${this.pickedMutationId === mut.id ? ' picked' : ''}`;
        el.innerHTML = `
          <span class="opt-tag">${mut.tag}</span>
          <span class="opt-title">${mut.name}</span>
          <span class="opt-desc">${mut.desc}</span>
        `;
        el.addEventListener('click', () => {
          this.pickedMutationId = mut.id;
          renderMutCards();
        });
        this.labMutations.appendChild(el);
      });
    };
    renderMutCards();

    const renderCloneAndSkins = () => {
      this.labClonesSkins.innerHTML = '';
      // Card 1: Cloning Multiplier Upgrade
      const cloneCard = document.createElement('button');
      cloneCard.className = 'lab-option picked';
      cloneCard.innerHTML = `
        <span class="opt-tag" style="color:#34f5a8">CLONING BOOST</span>
        <span class="opt-title">Mitosis x${(mods.cloneMultiplier + 0.5).toFixed(1)}</span>
        <span class="opt-desc">Automatically boosts Bio-Score & resource multipliers for the next round.</span>
      `;
      this.labClonesSkins.appendChild(cloneCard);

      // Cards 2 & 3: Specimen Catalog Skins
      const skinChoices = SPECIMEN_SKINS.filter((s) => s.id !== mods.skinId).slice(0, 2);
      for (const skin of skinChoices) {
        const el = document.createElement('button');
        el.className = `lab-option${this.pickedSkinId === skin.id ? ' picked' : ''}`;
        el.innerHTML = `
          <span class="opt-tag" style="color:${skin.accentHex}">SPECIMEN SKIN</span>
          <span class="opt-title">${skin.name}</span>
          <span class="opt-desc">${skin.desc}</span>
        `;
        el.addEventListener('click', () => {
          this.pickedSkinId = this.pickedSkinId === skin.id ? mods.skinId : skin.id;
          renderCloneAndSkins();
        });
        this.labClonesSkins.appendChild(el);
      }
    };
    renderCloneAndSkins();
  }

  public renderGameOver(reason: string, tip: string, score: number, round: number, best: number): void {
    this.gameoverReason.textContent = reason;
    this.gameoverTip.textContent = tip;
    this.goScore.textContent = String(Math.floor(score));
    this.goRound.textContent = String(round);
    this.goBest.textContent = String(Math.floor(best));
  }
}
