import { AudioManager } from '../audio';
import { SPECIES_DB } from '../data/ecology';
import { EcoSimulation, MAX_COLLAPSES, MAX_TURNS } from '../simulation';
import { EnvEventType } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectDraft: (index: number) => void;
  onRefreshDeck: () => void;
  onClaimApex: () => void;
}

export class HudController {
  private sim: EcoSimulation;
  private audio: AudioManager;
  private callbacks: HudCallbacks;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private scoreEl = document.getElementById('hud-score')!;
  private turnEl = document.getElementById('hud-turn')!;
  private bestEl = document.getElementById('hud-best')!;

  private eventBanner = document.getElementById('event-banner')!;
  private eventBadge = document.getElementById('event-badge')!;
  private eventText = document.getElementById('event-text')!;

  private draftCardsEl = document.getElementById('draft-cards')!;
  private deckSubEl = document.getElementById('deck-sub')!;
  private apexBox = document.getElementById('apex-box')!;
  private apexPctEl = document.getElementById('apex-pct')!;
  private apexFillEl = document.getElementById('apex-bar-fill')!;

  private btnStart = document.getElementById('btn-start')!;
  private btnPlayAgain = document.getElementById('btn-play-again')!;
  private btnRestart = document.getElementById('btn-restart')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnDeck = document.getElementById('btn-deck')!;

  private summaryBadge = document.getElementById('summary-badge')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryDesc = document.getElementById('summary-desc')!;
  private sumScore = document.getElementById('sum-score')!;
  private sumBest = document.getElementById('sum-best')!;
  private sumMutual = document.getElementById('sum-mutual')!;
  private sumCleaned = document.getElementById('sum-cleaned')!;

  constructor(sim: EcoSimulation, audio: AudioManager, callbacks: HudCallbacks) {
    this.sim = sim;
    this.audio = audio;
    this.callbacks = callbacks;

    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click');
      this.callbacks.onStart();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click');
      this.callbacks.onRestart();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click');
      this.callbacks.onRestart();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.btnDeck.addEventListener('click', () => {
      this.audio.unlock();
      this.callbacks.onRefreshDeck();
    });

    this.apexBox.addEventListener('click', () => {
      this.audio.unlock();
      this.callbacks.onClaimApex();
    });
  }

  public sync(): void {
    const isTitle = this.sim.screen === 'title';
    const isOver = this.sim.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.gameoverOverlay.classList.toggle('hidden', !isOver);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', isTitle || isOver);

    this.scoreEl.textContent = String(this.sim.score);
    this.turnEl.textContent = `${Math.min(this.sim.turn, MAX_TURNS)} / ${MAX_TURNS}`;
    this.bestEl.textContent = String(this.sim.highScore);

    this.syncEventBanner();
    this.syncDraftDock();

    if (isOver) {
      this.syncSummary();
    }
  }

  private syncEventBanner(): void {
    const ev = this.sim.eventState;
    this.eventBanner.classList.remove('event-bloom', 'event-bleaching', 'event-monsoon');

    if (ev.active !== 'none') {
      const info = this.describeEvent(ev.active);
      this.eventBanner.classList.add(info.cssClass);
      this.eventBadge.textContent = `ACTIVE (${ev.activeTurnsLeft}T)`;
      this.eventText.innerHTML = `<strong>${info.title}</strong>: ${info.desc}`;
      return;
    }

    if (ev.upcoming !== 'none') {
      const info = this.describeEvent(ev.upcoming);
      this.eventBadge.textContent = `IN ${ev.turnsUntilUpcoming} TURN${ev.turnsUntilUpcoming === 1 ? '' : 'S'}`;
      this.eventText.innerHTML = `<strong>${info.title}</strong>: ${info.desc}`;
      return;
    }

    this.eventBadge.textContent = 'CALM SEAS';
    this.eventText.innerHTML = '<strong>Final Stretch</strong>: Maximize healthy pairs!';
  }

  private describeEvent(type: EnvEventType): { title: string; desc: string; cssClass: string } {
    switch (type) {
      case 'nutrient_bloom':
        return {
          title: 'Nutrient Bloom',
          desc: '2× points for active Mutualism (+/+)!',
          cssClass: 'event-bloom',
        };
      case 'coral_bleaching':
        return {
          title: 'Coral Bleaching',
          desc: 'Pair reef nodes or use heat-tolerant fish!',
          cssClass: 'event-bleaching',
        };
      case 'monsoon_flood':
        return {
          title: 'Monsoon Flood',
          desc: 'Flushes weak (<48) tokens & reshuffles open tiles!',
          cssClass: 'event-monsoon',
        };
      default:
        return { title: 'Tropical Breeze', desc: 'Ecosystem stable.', cssClass: '' };
    }
  }

  private syncDraftDock(): void {
    this.draftCardsEl.innerHTML = '';

    this.sim.draft.forEach((slot, idx) => {
      const def = SPECIES_DB[slot.speciesId];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'draft-card';
      if (idx === this.sim.selectedDraftIndex) card.classList.add('selected');
      if (def.isApex) card.classList.add('apex-card');
      if (def.isParasite) card.classList.add('parasite-card');

      const biomeLabel = def.biome === 'reef' ? 'Reef' : 'Canopy';
      const biomeCls = def.biome === 'reef' ? 'biome-reef' : 'biome-land';

      card.innerHTML = `
        <div class="card-top-row">
          <span class="card-biome-pill ${biomeCls}">${biomeLabel}</span>
          <span class="card-role-pill role-${def.roleClass}">${def.roleLabel}</span>
        </div>
        <img class="card-thumb" src="assets/sprites/${def.spriteKey}.png" alt="${def.name}">
        <div class="card-name">${def.name}</div>
        <div class="card-hint">${def.hint}</div>
      `;

      card.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click');
        this.callbacks.onSelectDraft(idx);
      });

      this.draftCardsEl.appendChild(card);
    });

    const refreshLabel = this.sim.freeRefreshAvailable ? 'Free Refresh' : 'Refresh (-10)';
    this.deckSubEl.textContent = `${refreshLabel} (${this.sim.deck.length})`;

    const pct = Math.min(100, Math.round(this.sim.apexMeter));
    this.apexPctEl.textContent = pct >= 100 ? 'READY!' : `${pct}%`;
    this.apexFillEl.style.width = `${pct}%`;
    this.apexBox.classList.toggle('ready', pct >= 100);
  }

  private syncSummary(): void {
    const collapsedOut = this.sim.collapses >= MAX_COLLAPSES;
    if (collapsedOut) {
      this.summaryBadge.textContent = 'Ecosystem Collapse';
      this.summaryTitle.textContent = 'Invasive Takeover!';
      this.summaryDesc.textContent =
        'Too many habitats collapsed under unchecked stress. Pair Cleaner species beside parasites and summon Apex protectors next run!';
    } else if (this.sim.score >= 800) {
      this.summaryBadge.textContent = 'Master Ecologist';
      this.summaryTitle.textContent = 'Radiant Symbiosis!';
      this.summaryDesc.textContent =
        'Your tropical reef and rainforest canopy are flourishing with balanced mutualism, commensalism, and biocontrol.';
    } else {
      this.summaryBadge.textContent = 'Expedition Complete';
      this.summaryTitle.textContent = 'Thriving Habitat!';
      this.summaryDesc.textContent =
        'Great field work! Chain more Mutualism (+/+) pairs during Nutrient Blooms to unlock Apex anchors even faster.';
    }

    this.sumScore.textContent = String(this.sim.score);
    this.sumBest.textContent = String(this.sim.highScore);
    this.sumMutual.textContent = String(this.sim.mutualisms);
    this.sumCleaned.textContent = String(this.sim.parasitesCleaned);
  }
}
