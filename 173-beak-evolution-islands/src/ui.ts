import { IslandSimulation, MAX_BEAK, MIN_BEAK, SEASON_DURATION } from './simulation';
import { IslandAudio } from './audio';
import { MAX_SEASONS } from './seasons';

export class FieldJournalUI {
  private sim: IslandSimulation;
  private audio: IslandAudio;

  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;
  private finchInspector = document.getElementById('finch-inspector')!;
  private inspectorText = document.getElementById('inspector-text')!;

  private hudSeason = document.getElementById('hud-season')!;
  private seasonProgressFill = document.getElementById('season-progress-fill')!;
  private hudPop = document.getElementById('hud-pop')!;
  private hudBeak = document.getElementById('hud-beak')!;
  private weatherBadge = document.getElementById('weather-badge')!;
  private fieldNoteEl = document.getElementById('field-note')!;
  private histogramLegend = document.getElementById('histogram-legend')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed-1') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed-2') as HTMLButtonElement;
  private btnSpeed4 = document.getElementById('btn-speed-4') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;
  private btnBarrier = document.getElementById('btn-barrier') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnToggleDrawer = document.getElementById('btn-toggle-drawer') as HTMLButtonElement;
  private btnCloseInspector = document.getElementById('btn-close-inspector') as HTMLButtonElement;
  private btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private btnNewExp = document.getElementById('btn-new-exp') as HTMLButtonElement;

  private sliderMutation = document.getElementById('slider-mutation') as HTMLInputElement;
  private valMutation = document.getElementById('val-mutation')!;
  private sliderWarming = document.getElementById('slider-warming') as HTMLInputElement;
  private valWarming = document.getElementById('val-warming')!;

  private histCanvas = document.getElementById('histogram-canvas') as HTMLCanvasElement;
  private trendCanvas = document.getElementById('trend-canvas') as HTMLCanvasElement;

  private sumHeading = document.getElementById('summary-heading')!;
  private sumDesc = document.getElementById('summary-desc')!;
  private sumStartBeak = document.getElementById('sum-start-beak')!;
  private sumEndBeak = document.getElementById('sum-end-beak')!;
  private sumFinalPop = document.getElementById('sum-final-pop')!;

  private lastSummaryShown = false;

  constructor(sim: IslandSimulation, audio: IslandAudio) {
    this.sim = sim;
    this.audio = audio;
    this.bindEvents();
    this.sync();
  }

  private bindEvents(): void {
    const startAction = () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.sim.startExpedition();
      this.sync();
    };

    this.btnStart.addEventListener('click', startAction);

    this.btnPlay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.sim.paused = !this.sim.paused;
      this.sync();
    });

    const setSpeed = (spd: number) => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.sim.speed = spd;
      this.sim.paused = false;
      this.sync();
    };
    this.btnSpeed1.addEventListener('click', () => setSpeed(1));
    this.btnSpeed2.addEventListener('click', () => setSpeed(2));
    this.btnSpeed4.addEventListener('click', () => setSpeed(4));

    this.btnNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.sim.advanceSeason();
      this.sync();
    });

    this.btnBarrier.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.sim.toggleBarrier();
      this.sync();
    });

    this.btnReset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.lastSummaryShown = false;
      this.summaryOverlay.classList.remove('visible');
      this.sim.resetExpedition(true);
      this.sync();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.sync();
    });

    this.btnToggleDrawer.addEventListener('click', () => {
      this.audio.playUiClick();
      this.bottomDock.classList.toggle('drawer-collapsed');
    });

    this.btnCloseInspector.addEventListener('click', () => {
      this.sim.selectedFinchId = null;
      this.sync();
    });

    this.sliderMutation.addEventListener('input', () => {
      this.sim.mutationRate = parseFloat(this.sliderMutation.value);
      this.valMutation.textContent = `${this.sim.mutationRate.toFixed(2)} mm`;
    });

    this.sliderWarming.addEventListener('input', () => {
      this.sim.warmingTrend = parseInt(this.sliderWarming.value, 10);
      this.valWarming.textContent = `${this.sim.warmingTrend}%`;
    });

    this.btnContinue.addEventListener('click', () => {
      this.audio.playUiClick();
      this.sim.continuePast20 = true;
      this.sim.screen = 'playing';
      this.sim.paused = false;
      this.lastSummaryShown = false;
      this.summaryOverlay.classList.remove('visible');
      this.sync();
    });

    this.btnNewExp.addEventListener('click', () => {
      this.audio.playUiClick();
      this.lastSummaryShown = false;
      this.summaryOverlay.classList.remove('visible');
      this.sim.resetExpedition(true);
      this.sync();
    });

    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        startAction();
        return;
      }
      if (this.sim.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.sim.paused = !this.sim.paused;
        this.sync();
      } else if (e.code === 'KeyN') {
        this.sim.advanceSeason();
        this.sync();
      } else if (e.code === 'KeyB') {
        this.sim.toggleBarrier();
        this.sync();
      } else if (e.code === 'KeyM') {
        this.audio.toggleMute();
        this.sync();
      } else if (e.code === 'KeyR') {
        this.sim.resetExpedition(true);
        this.sync();
      }
    });
  }

  sync(): void {
    const isTitle = this.sim.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.bottomDock.classList.toggle('hidden', isTitle);

    const cfg = this.sim.getCurrentSeasonConfig();
    const pop = this.sim.getAliveFinches().length;
    const meanBeak = this.sim.getMeanBeakDepth();

    this.hudSeason.textContent =
      this.sim.season <= MAX_SEASONS ? `${this.sim.season} / ${MAX_SEASONS}` : `Season ${this.sim.season}`;
    const pct = Math.min(100, Math.max(0, (this.sim.seasonElapsed / SEASON_DURATION) * 100));
    this.seasonProgressFill.style.width = `${pct.toFixed(1)}%`;
    this.hudPop.textContent = `${pop}`;
    this.hudBeak.textContent = `${meanBeak.toFixed(1)} mm`;

    this.weatherBadge.textContent = cfg.label;
    this.weatherBadge.className = cfg.badgeClass ? cfg.badgeClass : '';

    this.fieldNoteEl.textContent = this.sim.fieldNote;

    this.btnPlay.textContent = this.sim.paused ? 'Play' : 'Pause';
    this.btnPlay.classList.toggle('active', !this.sim.paused);

    this.btnSpeed1.classList.toggle('active', this.sim.speed === 1);
    this.btnSpeed2.classList.toggle('active', this.sim.speed === 2);
    this.btnSpeed4.classList.toggle('active', this.sim.speed === 4);

    this.btnBarrier.textContent = this.sim.barrierActive ? 'Remove Barrier' : 'Split Island (Barrier)';
    this.btnBarrier.classList.toggle('barrier-on', this.sim.barrierActive);

    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound On';
    this.valMutation.textContent = `${this.sim.mutationRate.toFixed(2)} mm`;
    this.valWarming.textContent = `${this.sim.warmingTrend}%`;

    // Legend
    if (this.sim.barrierActive) {
      const lm = this.sim.getZoneMeanBeak('left');
      const rm = this.sim.getZoneMeanBeak('right');
      this.histogramLegend.innerHTML =
        `<span><span class="legend-dot" style="background:#2d6a46;"></span>West ${lm !== null ? lm.toFixed(1) : '--'}</span>` +
        `<span><span class="legend-dot" style="background:#c46a1e;"></span>East ${rm !== null ? rm.toFixed(1) : '--'}</span>`;
    } else {
      this.histogramLegend.innerHTML =
        `<span><span class="legend-dot" style="background:#2d6a46;"></span>Mean: ${meanBeak.toFixed(1)} mm</span>`;
    }

    // Selected finch inspector
    if (this.sim.selectedFinchId !== null && !isTitle) {
      const f = this.sim.finches.find((b) => b.id === this.sim.selectedFinchId && b.alive);
      if (f) {
        const morphLabel = f.morph === 'thin' ? 'Slender Beak' : f.morph === 'thick' ? 'Heavy Nut-Cracker' : 'Medium Beak';
        const zoneLabel = this.sim.barrierActive ? (f.zone === 'left' ? ' • West Cove' : ' • East Ridge') : '';
        this.inspectorText.textContent =
          `Finch #${f.id} (${morphLabel}) — Beak: ${f.beakDepth.toFixed(1)} mm (Fixed from birth) • Energy: ${Math.round(f.energy)}% • Age: ${f.age}${zoneLabel}`;
        this.finchInspector.classList.add('visible');
      } else {
        this.finchInspector.classList.remove('visible');
      }
    } else {
      this.finchInspector.classList.remove('visible');
    }

    this.drawHistogram();

    if (this.sim.screen === 'gameover' && !this.lastSummaryShown) {
      this.lastSummaryShown = true;
      this.showSummaryModal();
    }
  }

  private drawHistogram(): void {
    const ctx = this.histCanvas.getContext('2d');
    if (!ctx) return;

    const w = this.histCanvas.width;
    const h = this.histCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 24;
    const padR = 12;
    const padT = 10;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Draw subtle grid & axis
    ctx.strokeStyle = 'rgba(143, 107, 58, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

    // X-axis labels (6mm, 8mm, 10mm, 12mm, 14mm)
    ctx.fillStyle = '#5c4530';
    ctx.font = '700 10px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    for (let mm = 6; mm <= 14; mm += 2) {
      const t = (mm - MIN_BEAK) / (MAX_BEAK - MIN_BEAK);
      const x = padL + t * plotW;
      ctx.fillText(`${mm}mm`, x, h - 6);
    }

    if (this.sim.barrierActive) {
      const leftData = this.sim.getHistogramBins('left');
      const rightData = this.sim.getHistogramBins('right');
      const maxCount = Math.max(4, ...leftData.bins, ...rightData.bins);

      this.drawBarsAndBellCurve(ctx, leftData.bins, maxCount, padL, padT, plotW, plotH, 'rgba(45, 106, 70, 0.42)', '#2d6a46', this.sim.getZoneMeanBeak('left'));
      this.drawBarsAndBellCurve(ctx, rightData.bins, maxCount, padL, padT, plotW, plotH, 'rgba(196, 106, 30, 0.42)', '#c46a1e', this.sim.getZoneMeanBeak('right'));
    } else {
      const allData = this.sim.getHistogramBins();
      const maxCount = Math.max(5, ...allData.bins);
      this.drawBarsAndBellCurve(ctx, allData.bins, maxCount, padL, padT, plotW, plotH, 'rgba(45, 106, 70, 0.48)', '#2d6a46', this.sim.getMeanBeakDepth());
    }
  }

  private drawBarsAndBellCurve(
    ctx: CanvasRenderingContext2D,
    bins: number[],
    maxCount: number,
    padL: number,
    padT: number,
    plotW: number,
    plotH: number,
    barFill: string,
    curveStroke: string,
    meanVal: number | null
  ): void {
    const barW = plotW / bins.length;
    ctx.fillStyle = barFill;
    for (let i = 0; i < bins.length; i++) {
      const bh = (bins[i] / maxCount) * plotH;
      if (bh > 0.5) {
        ctx.fillRect(padL + i * barW + 1, padT + plotH - bh, Math.max(2, barW - 2), bh);
      }
    }

    // Smooth bell-curve polyline
    ctx.strokeStyle = curveStroke;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < bins.length; i++) {
      const prev = bins[Math.max(0, i - 1)];
      const curr = bins[i];
      const next = bins[Math.min(bins.length - 1, i + 1)];
      const smooth = prev * 0.25 + curr * 0.5 + next * 0.25;
      const x = padL + (i + 0.5) * barW;
      const y = padT + plotH - (smooth / maxCount) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Mean vertical marker
    if (meanVal !== null) {
      const mt = (meanVal - MIN_BEAK) / (MAX_BEAK - MIN_BEAK);
      const mx = padL + mt * plotW;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = curveStroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mx, padT);
      ctx.lineTo(mx, padT + plotH);
      ctx.stroke();
      ctx.restore();
    }
  }

  private showSummaryModal(): void {
    const pop = this.sim.getAliveFinches().length;
    const first = this.sim.history[0];
    const last = this.sim.history[this.sim.history.length - 1];
    const startMean = first ? first.meanBeak : 10.0;
    const endMean = last ? last.meanBeak : this.sim.getMeanBeakDepth();

    this.sumStartBeak.textContent = `${startMean.toFixed(1)} mm`;
    this.sumEndBeak.textContent = `${endMean.toFixed(1)} mm`;
    this.sumFinalPop.textContent = `${pop}`;

    if (pop === 0) {
      this.sumHeading.textContent = 'Flock Extinction Event';
      this.sumDesc.textContent =
        'Environmental pressures outpaced the flock’s genetic variation. Try increasing the Mutation Rate or adjusting the Warming Trend.';
    } else if (this.sim.barrierActive && last?.leftMeanBeak && last?.rightMeanBeak) {
      const div = Math.abs(last.rightMeanBeak - last.leftMeanBeak);
      this.sumHeading.textContent = '20-Season Speciation Report';
      this.sumDesc.textContent = `Across the volcanic ridge, West Cove (${last.leftMeanBeak.toFixed(1)}mm) and East Ridge (${last.rightMeanBeak.toFixed(1)}mm) diverged by ${div.toFixed(1)}mm—demonstrating allopatric speciation!`;
    } else {
      const diff = endMean - startMean;
      const dir = diff > 0.3 ? 'thicker, nut-cracking' : diff < -0.3 ? 'slender, berry-probing' : 'balanced intermediate';
      this.sumHeading.textContent = '20-Season Expedition Complete';
      this.sumDesc.textContent = `Without any individual bird ever altering its own beak, selective survival shifted the island flock toward ${dir} beaks (${diff >= 0 ? '+' : ''}${diff.toFixed(1)}mm net shift).`;
    }

    this.drawTrendSparkline();
    this.summaryOverlay.classList.add('visible');
  }

  private drawTrendSparkline(): void {
    const ctx = this.trendCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.trendCanvas.width;
    const h = this.trendCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 40;
    const padR = 16;
    const padT = 14;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Reference lines at 6mm, 10mm, 14mm
    ctx.strokeStyle = 'rgba(143, 107, 58, 0.25)';
    ctx.fillStyle = '#5c4530';
    ctx.font = '700 10px Spectral, Georgia, serif';
    ctx.textAlign = 'right';
    for (const mm of [6, 10, 14]) {
      const y = padT + plotH - ((mm - MIN_BEAK) / (MAX_BEAK - MIN_BEAK)) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${mm}mm`, padL - 6, y + 3);
    }

    const hist = this.sim.history;
    if (hist.length < 2) return;

    ctx.strokeStyle = '#2d6a46';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    hist.forEach((rec, idx) => {
      const x = padL + (idx / Math.max(1, hist.length - 1)) * plotW;
      const y = padT + plotH - ((rec.meanBeak - MIN_BEAK) / (MAX_BEAK - MIN_BEAK)) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Label seasons
    ctx.textAlign = 'center';
    ctx.fillText('Season 1', padL + 16, h - 5);
    ctx.fillText(`Season ${hist[hist.length - 1].season}`, w - padR - 24, h - 5);
  }
}
