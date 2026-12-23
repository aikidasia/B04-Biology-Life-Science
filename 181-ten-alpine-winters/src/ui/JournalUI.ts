import type { AlpineAudio } from '../audio';
import type { EcologySim } from '../sim/ecology';
import type { CullLevel, SeasonalEvent, SimSnapshot, WinterReport } from '../types';

export class JournalUI {
  private sim: EcologySim;
  private audio: AlpineAudio;
  private onStart: () => void;
  private onRestart: () => void;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudWinter = document.getElementById('hud-winter')!;
  private hudSeason = document.getElementById('hud-season')!;
  private hudSeasonFill = document.getElementById('hud-season-fill')!;
  private hudWolves = document.getElementById('hud-wolves')!;
  private hudDeer = document.getElementById('hud-deer')!;
  private hudForage = document.getElementById('hud-forage')!;
  private hudForageFill = document.getElementById('hud-forage-fill')!;
  private hudBlockades = document.getElementById('hud-blockades')!;
  private hudBest = document.getElementById('hud-best')!;
  private blockadeHint = document.getElementById('blockade-hint')!;
  private perksStrip = document.getElementById('perks-strip')!;

  private eventBanner = document.getElementById('event-banner')!;
  private eventTag = document.getElementById('event-tag')!;
  private eventText = document.getElementById('event-text')!;
  private bannerTimer: number | null = null;

  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnSkip = document.getElementById('btn-skip') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private wolfCullGroup = document.getElementById('wolf-cull-group')!;
  private deerCullGroup = document.getElementById('deer-cull-group')!;

  private graphCanvas = document.getElementById('pop-graph') as HTMLCanvasElement;
  private graphCtx = this.graphCanvas.getContext('2d')!;

  private titleModal = document.getElementById('title-modal')!;
  private titleRecord = document.getElementById('title-record')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private reportModal = document.getElementById('report-modal')!;
  private reportKicker = document.getElementById('report-kicker')!;
  private reportGrade = document.getElementById('report-grade')!;
  private reportMetrics = document.getElementById('report-metrics')!;
  private reportNote = document.getElementById('report-note')!;
  private perkPickerWrap = document.getElementById('perk-picker-wrap')!;
  private perkChoicesEl = document.getElementById('perk-choices')!;
  private btnNextYear = document.getElementById('btn-next-year') as HTMLButtonElement;

  private endModal = document.getElementById('end-modal')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endSummary = document.getElementById('end-summary')!;
  private endMetrics = document.getElementById('end-metrics')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private selectedPerkId: string | null = null;

  constructor(
    sim: EcologySim,
    audio: AlpineAudio,
    callbacks: { onStart: () => void; onRestart: () => void }
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onStart = callbacks.onStart;
    this.onRestart = callbacks.onRestart;

    // Device-aware pointer copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.blockadeHint.textContent = isCoarse
      ? 'Tap any meadow to toggle blockade'
      : 'Click any meadow to toggle blockade';

    this.bindControls();
    this.bindSimEvents();
    this.render(this.sim.getSnapshot());
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click', 0.65);
      this.onStart();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click', 0.65);
      this.onRestart();
    });

    this.btnPause.addEventListener('click', () => {
      this.audio.play('click', 0.55);
      this.sim.togglePause();
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.play('click', 0.55);
      this.sim.toggleSpeed();
    });

    this.btnSkip.addEventListener('click', () => {
      this.audio.play('click', 0.6);
      this.sim.skipCurrentSeason();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    this.wolfCullGroup.querySelectorAll<HTMLButtonElement>('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('click', 0.55);
        const level = Number(btn.dataset.level) as CullLevel;
        this.sim.setCull('wolf', level);
      });
    });

    this.deerCullGroup.querySelectorAll<HTMLButtonElement>('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('click', 0.55);
        const level = Number(btn.dataset.level) as CullLevel;
        this.sim.setCull('deer', level);
      });
    });

    this.btnNextYear.addEventListener('click', () => {
      this.audio.play(this.selectedPerkId ? 'perk' : 'season', 0.72);
      this.sim.choosePerkAndContinue(this.selectedPerkId);
    });
  }

  private bindSimEvents(): void {
    this.sim.on('state', (snap: SimSnapshot) => {
      this.render(snap);
    });

    this.sim.on('season-changed', (season: string, winter: number) => {
      if (this.sim.screen === 'playing') {
        this.audio.play('season', 0.58);
        if (season === 'spring' && this.sim.activeEvent) {
          this.showEventBanner(this.sim.activeEvent);
        } else if (season === 'winter') {
          this.showBanner('WINTER', `Winter ${winter} arrives — snow-track census underway.`, 'info');
        }
      }
    });

    this.sim.on('blizzard-start', () => {
      this.audio.play('blizzard', 0.78);
      this.showBanner('BLIZZARD', 'Severe Alpine Blizzard! Deep snow strains winter survival.', 'danger');
    });

    this.sim.on('warning', (msg: string) => {
      this.audio.play('warning', 0.68);
      this.showBanner('WARNING', msg, 'danger');
    });

    this.sim.on('winter-report', (report: WinterReport) => {
      this.audio.play('report', 0.75);
      this.populateReportModal(report);
    });

    this.sim.on('collapse', (snap: SimSnapshot) => {
      this.audio.play('warning', 0.85);
      this.populateEndModal(snap, false);
    });

    this.sim.on('victory', (snap: SimSnapshot) => {
      this.audio.play('perk', 0.85);
      this.populateEndModal(snap, true);
    });
  }

  private showEventBanner(ev: SeasonalEvent): void {
    this.showBanner(ev.title, ev.description, ev.severity);
  }

  public showBanner(tag: string, text: string, severity: 'info' | 'warning' | 'danger' = 'info'): void {
    this.eventTag.textContent = tag;
    this.eventText.textContent = text;
    this.eventBanner.classList.toggle('danger', severity === 'danger');
    this.eventBanner.classList.add('visible');

    if (this.bannerTimer !== null) {
      window.clearTimeout(this.bannerTimer);
    }
    this.bannerTimer = window.setTimeout(() => {
      this.eventBanner.classList.remove('visible');
    }, 5200);
  }

  public render(snap: SimSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    const isTitle = snap.screen === 'title';
    const isReport = snap.screen === 'report';
    const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';

    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', isTitle);
    this.titleModal.classList.toggle('hidden', !isTitle);
    this.reportModal.classList.toggle('hidden', !isReport);
    this.endModal.classList.toggle('hidden', !isEnd);

    this.titleRecord.textContent = `Record: ${snap.bestWinters} / 10 Winters`;
    this.hudBest.textContent = `Best: ${snap.bestWinters}/10`;

    // Season & telemetry
    this.hudWinter.textContent = `WINTER ${snap.winter} / 10`;
    const seasonLabel = snap.season.charAt(0).toUpperCase() + snap.season.slice(1);
    this.hudSeason.textContent = seasonLabel;
    this.hudSeason.className = `season-pill ${snap.season}`;
    this.hudSeasonFill.style.width = `${Math.round(snap.seasonProgress * 100)}%`;

    this.hudWolves.textContent = String(snap.wolves);
    this.hudWolves.classList.toggle('warn', snap.wolves <= 6 || snap.wolves >= 36);

    this.hudDeer.textContent = String(snap.deer);
    this.hudDeer.classList.toggle('warn', snap.deer <= 35 || snap.deer >= 205);

    this.hudForage.textContent = `${snap.forage}%`;
    this.hudForage.classList.toggle('warn', snap.forage < 38);
    this.hudForageFill.style.width = `${snap.forage}%`;
    this.hudForageFill.style.background =
      snap.forage < 36 ? '#a8322d' : snap.forage < 55 ? '#c47c24' : '#3d7d47';

    // Controls state
    this.btnPause.textContent = snap.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', snap.paused);
    this.btnSpeed.textContent = `${snap.speed}×`;
    this.btnSpeed.classList.toggle('active', snap.speed === 2);
    this.btnSkip.disabled = !isPlaying;
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';

    this.hudBlockades.textContent = `Blockades: ${snap.activeBlockades}/${snap.maxBlockades}`;

    // Cull segmented buttons
    this.wolfCullGroup.querySelectorAll<HTMLButtonElement>('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.level) === snap.wolfCull);
    });
    this.deerCullGroup.querySelectorAll<HTMLButtonElement>('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.level) === snap.deerCull);
    });

    // Active perks chips
    this.perksStrip.innerHTML = '';
    for (const p of snap.perks) {
      const chip = document.createElement('span');
      chip.className = 'perk-chip';
      chip.textContent = p.name;
      chip.title = p.summary;
      this.perksStrip.appendChild(chip);
    }

    // Draw Lotka-Volterra cycle graph
    this.drawPopulationGraph(snap);
  }

  private drawPopulationGraph(snap: SimSnapshot): void {
    const ctx = this.graphCtx;
    const w = this.graphCanvas.width;
    const h = this.graphCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal gridlines (25%, 50%, 75%)
    ctx.strokeStyle = 'rgba(36, 69, 52, 0.14)';
    ctx.lineWidth = 1;
    for (const frac of [0.25, 0.5, 0.75]) {
      const y = h * frac;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const pts = snap.history;
    if (pts.length < 2) return;

    const maxTime = Math.max(2, pts[pts.length - 1].time);
    const minTime = Math.max(0, maxTime - 5);
    const span = Math.max(1, maxTime - minTime);

    const drawSeries = (
      color: string,
      getVal: (p: (typeof pts)[number]) => number,
      maxVal: number
    ) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      let started = false;
      for (const p of pts) {
        if (p.time < minTime - 0.1) continue;
        const x = ((p.time - minTime) / span) * (w - 8) + 4;
        const norm = Math.max(0, Math.min(1, getVal(p) / maxVal));
        const y = h - 6 - norm * (h - 14);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    // Forage (0..100%), Deer (0..260), Wolves (0..45)
    drawSeries('#3d7d47', (p) => p.forage, 100);
    drawSeries('#b86c2c', (p) => p.deer, 260);
    drawSeries('#446685', (p) => p.wolves, 45);
  }

  private populateReportModal(report: WinterReport): void {
    this.reportKicker.textContent = `Winter ${report.winter} of 10 • Snow-Track Census`;
    this.reportGrade.textContent = report.grade;
    this.reportGrade.classList.toggle('low', report.grade === 'C' || report.grade === 'D');
    this.reportNote.textContent = report.note;

    this.reportMetrics.innerHTML = `
      <div class="metric-card">
        <div class="metric-top">
          <span>Wolves</span>
          <span class="metric-status ${report.wolfMet ? 'ok' : 'warn'}">${report.wolfMet ? 'ON TARGET' : 'OFF TARGET'}</span>
        </div>
        <div class="metric-value" style="color: var(--wolf);">${report.wolves}</div>
        <div class="metric-target">Target: ${report.wolfTarget[0]}–${report.wolfTarget[1]}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Deer Herd</span>
          <span class="metric-status ${report.deerMet ? 'ok' : 'warn'}">${report.deerMet ? 'ON TARGET' : 'OFF TARGET'}</span>
        </div>
        <div class="metric-value" style="color: var(--deer);">${report.deer}</div>
        <div class="metric-target">Target: ${report.deerTarget[0]}–${report.deerTarget[1]}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Meadow Forage (K)</span>
          <span class="metric-status ${report.forageMet ? 'ok' : 'warn'}">${report.forageMet ? 'HEALTHY' : 'STRESSED'}</span>
        </div>
        <div class="metric-value" style="color: var(--forage);">${report.forage}%</div>
        <div class="metric-target">Target: ≥ ${report.forageTarget}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Winter Survival</span>
          <span class="metric-status ${report.survivalRate >= 70 ? 'ok' : 'warn'}">${report.barkStrippingOccurred ? 'BARK STRIP' : 'STABLE'}</span>
        </div>
        <div class="metric-value">${report.survivalRate}%</div>
        <div class="metric-target">Score: ${this.sim.score}</div>
      </div>
    `;

    // Conservation Perk Picker
    this.selectedPerkId = null;
    if (report.perkChoices.length > 0) {
      this.perkPickerWrap.classList.remove('hidden');
      this.perkChoicesEl.innerHTML = '';
      this.selectedPerkId = report.perkChoices[0].id;

      report.perkChoices.forEach((perk, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `perk-card ${idx === 0 ? 'selected' : ''}`;
        card.innerHTML = `<h5>${perk.name}</h5><p>${perk.summary}</p>`;
        card.addEventListener('click', () => {
          this.audio.play('click', 0.55);
          this.selectedPerkId = perk.id;
          this.perkChoicesEl.querySelectorAll('.perk-card').forEach((c) => c.classList.remove('selected'));
          card.classList.add('selected');
        });
        this.perkChoicesEl.appendChild(card);
      });
    } else {
      this.perkPickerWrap.classList.add('hidden');
    }

    this.btnNextYear.textContent =
      report.winter >= 10 ? 'Complete 10-Year Study' : `Begin Spring (Year ${report.winter + 1})`;
  }

  private populateEndModal(snap: SimSnapshot, victory: boolean): void {
    this.endKicker.textContent = victory
      ? 'Ten-Year National Park Commendation'
      : `Ecological Collapse • Winter ${snap.winter}`;
    this.endTitle.textContent = victory ? 'Alpine Valley Balanced' : 'Ecosystem Collapsed';
    this.endSummary.textContent = victory
      ? `You guided the alpine valley across all ten mountain winters! Balanced wolf predation stabilized deer herds near carrying capacity (K) and kept the meadows thriving.`
      : snap.collapseReason ?? 'The valley ecosystem collapsed under severe imbalance.';

    this.endMetrics.innerHTML = `
      <div class="metric-card">
        <div class="metric-top"><span>Winters Survived</span></div>
        <div class="metric-value">${victory ? 10 : Math.max(0, snap.winter - 1)} / 10</div>
        <div class="metric-target">Best Record: ${snap.bestWinters} / 10</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Final Score</span></div>
        <div class="metric-value">${snap.score}</div>
        <div class="metric-target">Perks Earned: ${snap.perks.length}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Final Populations</span></div>
        <div class="metric-value" style="font-size: 16px;">${snap.wolves} Wolves · ${snap.deer} Deer</div>
        <div class="metric-target">Forage Health: ${snap.forage}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Carrying Capacity (K)</span></div>
        <div class="metric-value">${snap.carryingCapacity}</div>
        <div class="metric-target">Sustainable Deer Cap</div>
      </div>
    `;

    this.btnRestart.textContent = victory ? 'New 10-Year Study' : 'Restart Field Study';
  }
}
