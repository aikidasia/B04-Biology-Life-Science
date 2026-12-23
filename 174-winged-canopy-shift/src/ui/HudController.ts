import { AudioManager } from '../audio';
import { ENCYCLOPEDIA, MILESTONES, MORPHS, getCrossProbabilities } from '../data';
import type { CanopyScene } from '../sim/CanopyScene';
import type { ClimateLogEntry, MorphType, PanelTab, SimSnapshot } from '../types';

export class HudController {
  private scene: CanopyScene;
  private audio: AudioManager;
  private activeTab: PanelTab = 'none';
  private parentA: MorphType = 'typica';
  private parentB: MorphType = 'carbonaria';
  private graphCollapsed = false;
  private toastTimeout: number | null = null;
  private lastSnap: SimSnapshot | null = null;

  // Cached DOM nodes
  private titleOverlay = document.getElementById('title-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private bottomLeft = document.getElementById('graph-panel')!;
  private bottomRight = document.getElementById('tools-dock')!;
  private drawer = document.getElementById('tool-drawer')!;
  private drawerTitle = document.getElementById('drawer-title')!;
  private drawerBody = document.getElementById('drawer-body')!;
  private eventBanner = document.getElementById('event-banner')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;

  private yearEl = document.getElementById('hud-year')!;
  private eraEl = document.getElementById('hud-era')!;
  private sootFill = document.getElementById('soot-fill')!;
  private sootLabel = document.getElementById('soot-label')!;
  private mothCountEl = document.getElementById('hud-moths')!;
  private researchEl = document.getElementById('hud-research')!;
  private scoreEl = document.getElementById('hud-score')!;
  private disruptionBadge = document.getElementById('disruption-badge')!;
  private graphCanvas = document.getElementById('allele-canvas') as HTMLCanvasElement;
  private legendLight = document.getElementById('legend-light')!;
  private legendDark = document.getElementById('legend-dark')!;
  private legendMutant = document.getElementById('legend-mutant')!;
  private muteBtn = document.getElementById('btn-mute')!;

  constructor(scene: CanopyScene, audio: AudioManager) {
    this.scene = scene;
    this.audio = audio;

    // Device-aware control hint on title screen
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const hintEl = document.getElementById('title-hint');
    if (hintEl) {
      hintEl.textContent = isTouch
        ? 'Drag exposed moths onto matching lichen or soot patches to shield them from swooping birds.'
        : 'Click & drag exposed moths onto matching lichen or soot patches to shield them from swooping birds.';
    }

    // Auto-collapse graph on very compact phones so canopy stays open
    if (window.innerWidth < 700 || window.innerHeight < 460) {
      this.graphCollapsed = true;
      this.bottomLeft.classList.add('collapsed');
    }

    this.bindEvents();
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start');
    startBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.scene.startGame();
    });

    // Also allow tapping anywhere on the title overlay card or pressing Space/Enter
    this.titleOverlay.addEventListener('click', () => {
      if (this.lastSnap?.screen === 'title') {
        this.scene.startGame();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.lastSnap?.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.scene.startGame();
      } else if (this.lastSnap?.screen === 'playing' && e.code === 'Space') {
        e.preventDefault();
        this.scene.setSpeed(this.scene.getSpeed() === 0 ? 1 : 0);
      }
    });

    // Speed buttons
    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playSfx('click', 0.35);
        const spd = Number(btn.dataset.speed ?? '1');
        this.scene.setSpeed(spd);
      });
    });

    // Mute button
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? 'Muted' : 'Audio';
      this.muteBtn.classList.toggle('is-muted', muted);
    });

    // Graph collapse toggle
    document.getElementById('btn-toggle-graph')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('click', 0.3);
      this.graphCollapsed = !this.graphCollapsed;
      this.bottomLeft.classList.toggle('collapsed', this.graphCollapsed);
      if (!this.graphCollapsed && this.lastSnap) {
        this.drawGraph(this.lastSnap);
      }
    });

    // Dock tool tabs
    document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playSfx('click', 0.35);
        const tab = (btn.dataset.tab as PanelTab) || 'none';
        this.setTab(this.activeTab === tab ? 'none' : tab);
      });
    });

    document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
      this.audio.playSfx('click', 0.3);
      this.setTab('none');
    });

    // Summary overlay buttons
    document.getElementById('btn-summary-continue')?.addEventListener('click', () => {
      this.audio.playSfx('click', 0.4);
      this.scene.continueEndless();
    });

    document.getElementById('btn-summary-restart')?.addEventListener('click', () => {
      this.audio.playSfx('click', 0.4);
      this.setTab('none');
      this.scene.resetSimulation('playing');
    });

    // Subscribe to scene updates
    this.scene.bus.on('snapshot', (snap) => this.render(snap));
    this.scene.bus.on('toast', (payload) => this.showToast(payload));
  }

  public setTab(tab: PanelTab): void {
    this.activeTab = tab;
    document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    if (tab === 'none') {
      this.drawer.classList.add('hidden');
    } else {
      this.drawer.classList.remove('hidden');
      if (this.lastSnap) {
        this.renderDrawerContent(this.lastSnap);
      }
    }
  }

  private showToast(payload: {
    title: string;
    detail: string;
    kind: ClimateLogEntry['kind'];
  }): void {
    if (this.lastSnap?.screen === 'title') return;
    this.eventBanner.innerHTML = `<span class="toast-kind kind-${payload.kind}">${payload.title}</span><span class="toast-detail">${payload.detail}</span>`;
    this.eventBanner.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.eventBanner.classList.add('hidden');
      this.toastTimeout = null;
    }, 5200);
  }

  public render(snap: SimSnapshot): void {
    this.lastSnap = snap;

    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isEnd = snap.screen === 'gameover' || snap.screen === 'victory';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.bottomLeft.classList.toggle('hidden', isTitle);
    this.bottomRight.classList.toggle('hidden', isTitle);
    if (!isPlaying) {
      this.drawer.classList.add('hidden');
    }

    // Top bar metrics
    this.yearEl.textContent = String(snap.year);
    this.eraEl.textContent = snap.eraName;
    this.sootFill.style.width = `${snap.sootLevel}%`;
    this.sootLabel.textContent = `Soot ${snap.sootLevel}% · Lichen ${snap.lichenCoverage}%`;
    this.mothCountEl.textContent = String(snap.totalMoths);
    this.researchEl.textContent = String(snap.researchPoints);
    this.scoreEl.textContent = String(snap.score);

    // Speed buttons active state
    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === snap.speed);
    });

    // Active disruption indicator
    if (snap.activeDisruption) {
      this.disruptionBadge.textContent = `${snap.activeDisruption.name} (${Math.ceil(snap.activeDisruption.remainingSec)}s)`;
      this.disruptionBadge.classList.remove('hidden');
    } else {
      this.disruptionBadge.classList.add('hidden');
    }

    // Graph legend
    this.legendLight.textContent = `Light ${snap.alleleLightPct}%`;
    this.legendDark.textContent = `Dark ${snap.alleleDarkPct}%`;
    this.legendMutant.textContent = `Mutant ${snap.alleleMutantPct}%`;

    if (!isTitle && !this.graphCollapsed) {
      this.drawGraph(snap);
    }

    if (isPlaying && this.activeTab !== 'none') {
      this.renderDrawerContent(snap);
    }

    // End summary modal
    this.summaryOverlay.classList.toggle('hidden', !isEnd);
    if (isEnd) {
      const title = document.getElementById('summary-title')!;
      const subtitle = document.getElementById('summary-subtitle')!;
      const stats = document.getElementById('summary-stats')!;
      const continueBtn = document.getElementById('btn-summary-continue')!;

      if (snap.screen === 'victory') {
        title.textContent = 'Century Survey Complete (1850–2000)';
        subtitle.textContent =
          'Your peppered moth lineage endured industrial soot, ecological shocks, and clean-air recovery.';
        continueBtn.classList.remove('hidden');
      } else {
        title.textContent = `Population Extinct (${snap.year})`;
        subtitle.textContent =
          'Selective predation outpaced reproduction. Try relocating exposed moths or breeding matching morphs earlier.';
        continueBtn.classList.add('hidden');
      }

      stats.innerHTML = `
        <div class="stat-pill"><span>Score</span><strong>${snap.score}</strong></div>
        <div class="stat-pill"><span>Rescues</span><strong>${snap.rescues}</strong></div>
        <div class="stat-pill"><span>Crosses</span><strong>${snap.crosses}</strong></div>
        <div class="stat-pill"><span>Milestones</span><strong>${snap.unlockedMilestones.length}/${MILESTONES.length}</strong></div>
      `;
    }
  }

  private drawGraph(snap: SimSnapshot): void {
    const canvas = this.graphCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.fillStyle = 'rgba(18, 16, 13, 0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(220, 210, 185, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 0.25; y <= 0.75; y += 0.25) {
      ctx.beginPath();
      ctx.moveTo(0, h * y);
      ctx.lineTo(w, h * y);
      ctx.stroke();
    }

    const pts = snap.history;
    if (pts.length < 2) return;

    const drawSeries = (getter: (p: (typeof pts)[0]) => number, color: string, width = 2, dashed = false) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = (i / Math.max(1, pts.length - 1)) * (w - 8) + 4;
        const val = getter(pts[i]);
        const y = h - 6 - (val / 100) * (h - 12);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    // Soot curve (subtle dashed amber)
    drawSeries((p) => p.sootLevel, 'rgba(214, 152, 76, 0.5)', 1.5, true);
    // Light typica
    drawSeries((p) => p.typicaPct, '#efe8d5', 2.2);
    // Dark carbonaria
    drawSeries((p) => p.carbonariaPct, '#7c8796', 2.2);
    // Mutant
    drawSeries((p) => p.mutantPct, '#7ed192', 2.0);
  }

  private renderDrawerContent(snap: SimSnapshot): void {
    if (this.activeTab === 'breed') {
      this.drawerTitle.textContent = 'Trait-Breeding & Crossing';
      const available: MorphType[] = ['typica', 'carbonaria', ...snap.unlockedMutants];
      if (!available.includes(this.parentA)) this.parentA = 'typica';
      if (!available.includes(this.parentB)) this.parentB = 'carbonaria';

      const probs = getCrossProbabilities(this.parentA, this.parentB);
      const ready = snap.breedCooldown <= 0;

      const makeOptions = (selected: MorphType, slot: 'A' | 'B') =>
        available
          .map((m) => {
            const info = MORPHS[m];
            return `<button class="morph-chip ${selected === m ? 'selected' : ''}" data-pick="${slot}:${m}">
              <span class="swatch" style="background:${info.colorHex}"></span>${info.name.split(' ')[0]}
            </button>`;
          })
          .join('');

      const oddsHtml = probs
        .map(
          (p) =>
            `<span class="odds-pill"><span class="swatch" style="background:${MORPHS[p.morph].colorHex}"></span>${MORPHS[p.morph].name.split(' ')[0]} ${p.pct}%</span>`
        )
        .join('');

      this.drawerBody.innerHTML = `
        <p class="drawer-note">Cross two parent lines to release 3 offspring moths and shift canopy allele frequencies.</p>
        <div class="breed-row">
          <div class="breed-col"><label>Parent A</label><div class="chip-group">${makeOptions(this.parentA, 'A')}</div></div>
          <div class="breed-col"><label>Parent B</label><div class="chip-group">${makeOptions(this.parentB, 'B')}</div></div>
        </div>
        <div class="odds-box"><span class="odds-label">Predicted Offspring:</span> ${oddsHtml}</div>
        <button id="btn-do-cross" class="primary-btn" ${ready ? '' : 'disabled'}>
          ${ready ? 'Cross & Release 3 Moths' : `Recharging (${Math.ceil(snap.breedCooldown)}s)`}
        </button>
      `;

      this.drawerBody.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [slot, morph] = (btn.dataset.pick || '').split(':') as ['A' | 'B', MorphType];
          if (slot === 'A') this.parentA = morph;
          else this.parentB = morph;
          this.audio.playSfx('click', 0.3);
          this.renderDrawerContent(snap);
        });
      });

      this.drawerBody.querySelector('#btn-do-cross')?.addEventListener('click', () => {
        this.scene.crossMoths(this.parentA, this.parentB);
      });
    } else if (this.activeTab === 'lab') {
      this.drawerTitle.textContent = `Genetic Mutation Lab (${snap.researchPoints} RP)`;
      const mutants: MorphType[] = ['mutant_lichen', 'mutant_ember', 'mutant_frost'];
      const cards = mutants
        .map((m) => {
          const info = MORPHS[m];
          const unlocked = snap.unlockedMutants.includes(m);
          const canUnlock = snap.researchPoints >= info.unlockCost;
          const canSplice = snap.researchPoints >= 15;
          return `
            <div class="lab-card ${unlocked ? 'unlocked' : ''}">
              <div class="lab-head">
                <span class="swatch-lg" style="background:${info.colorHex}"></span>
                <div>
                  <strong>${info.name}</strong>
                  <div class="sci-name">${info.scientificName}</div>
                </div>
              </div>
              <p>${info.traitSummary}</p>
              ${
                unlocked
                  ? `<button class="secondary-btn" data-splice="${m}" ${canSplice ? '' : 'disabled'}>Splice 2 Moths (15 RP)</button>`
                  : `<button class="primary-btn" data-unlock="${m}" ${canUnlock ? '' : 'disabled'}>Unlock Pattern (${info.unlockCost} RP)</button>`
              }
            </div>
          `;
        })
        .join('');

      this.drawerBody.innerHTML = `<div class="lab-grid">${cards}</div>`;

      this.drawerBody.querySelectorAll<HTMLButtonElement>('[data-unlock]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.scene.unlockMutant(btn.dataset.unlock as MorphType);
        });
      });
      this.drawerBody.querySelectorAll<HTMLButtonElement>('[data-splice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.scene.spliceMutant(btn.dataset.splice as MorphType);
        });
      });
    } else if (this.activeTab === 'log') {
      this.drawerTitle.textContent = 'Field Log, Badges & Encyclopedia';

      const badgesHtml = MILESTONES.map((m) => {
        const done = snap.unlockedMilestones.includes(m.id);
        return `<div class="badge-item ${done ? 'done' : ''}">
          <strong>${done ? '✓ ' : '○ '}${m.title}</strong>
          <span>${m.description}</span>
        </div>`;
      }).join('');

      const encycHtml = MILESTONES.filter((m) => snap.unlockedMilestones.includes(m.id))
        .map((m) => {
          const e = ENCYCLOPEDIA[m.encyclopediaId];
          if (!e) return '';
          return `<div class="encyc-card">
            <div class="encyc-tag">${e.tag}</div>
            <strong>${e.title}</strong>
            <p>${e.body}</p>
          </div>`;
        })
        .join('');

      const logsHtml = snap.logs
        .slice(0, 12)
        .map(
          (l) =>
            `<div class="log-entry kind-${l.kind}"><span class="log-yr">${l.year}</span><div><strong>${l.title}</strong><p>${l.detail}</p></div></div>`
        )
        .join('');

      this.drawerBody.innerHTML = `
        <div class="log-section">
          <h4>Milestone Badges (${snap.unlockedMilestones.length}/${MILESTONES.length})</h4>
          <div class="badge-grid">${badgesHtml}</div>
        </div>
        <div class="log-section">
          <h4>Unlocked Encyclopedia</h4>
          ${encycHtml || '<p class="drawer-note">Earn milestone badges to unlock scientific field notes.</p>'}
        </div>
        <div class="log-section">
          <h4>Climate & Ecosystem Logs</h4>
          <div class="log-list">${logsHtml}</div>
        </div>
      `;
    }
  }
}
