import type { EcoStats, ToolId, UpgradeDef, YearSnapshot } from './types';
import { TOTAL_YEARS } from './config';

export interface UICallbacks {
  onStart: () => void;
  onSelectTool: (tool: ToolId, deployIfTouch?: boolean) => void;
  onToggleMute: () => boolean;
  onTogglePause: () => boolean;
  onAdvanceYear: (selectedUpgradeId?: string) => void;
  onPlayAgain: () => void;
}

export class GameUI {
  private callbacks: UICallbacks;
  private isCoarsePointer = false;

  // DOM refs
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private modalOverlay = document.getElementById('modal-overlay')!;

  private hudYear = document.getElementById('hud-year')!;
  private hudYearBar = document.getElementById('hud-year-bar')!;
  private hudKelp = document.getElementById('hud-kelp')!;
  private hudUrchins = document.getElementById('hud-urchins')!;
  private hudOtters = document.getElementById('hud-otters')!;
  private hudFish = document.getElementById('hud-fish')!;
  private hudCarbon = document.getElementById('hud-carbon')!;
  private hudObjectiveText = document.getElementById('hud-objective-text')!;
  private hazardBanner = document.getElementById('hazard-banner')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnModalNext = document.getElementById('btn-modal-next') as HTMLButtonElement;
  private titleHint = document.getElementById('title-controls-hint')!;

  private modalTitle = document.getElementById('modal-title')!;
  private modalInsight = document.getElementById('modal-insight')!;
  private modalBadge = document.getElementById('modal-badge')!;
  private chartYearSpan = document.getElementById('chart-year-span')!;
  private snapshotStatus = document.getElementById('snapshot-status')!;
  private snapshotImg = document.getElementById('snapshot-img') as HTMLImageElement;
  private summaryMetrics = document.getElementById('summary-metrics')!;
  private grantsSection = document.getElementById('grants-section')!;
  private grantsHeading = document.getElementById('grants-heading')!;
  private grantsGrid = document.getElementById('grants-grid')!;
  private timelineCanvas = document.getElementById('timeline-canvas') as HTMLCanvasElement;

  private toolBtns: Record<ToolId, HTMLButtonElement>;
  private toolCdBars: Record<ToolId, HTMLElement>;
  private toolSubs: Record<ToolId, HTMLElement>;

  private selectedUpgradeId: string | undefined;
  private isFinalSummary = false;
  private chartAnimRaf = 0;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.toolBtns = {
      otter: document.getElementById('tool-otter') as HTMLButtonElement,
      drone: document.getElementById('tool-drone') as HTMLButtonElement,
      sonar: document.getElementById('tool-sonar') as HTMLButtonElement,
    };
    this.toolCdBars = {
      otter: document.getElementById('cd-otter')!,
      drone: document.getElementById('cd-drone')!,
      sonar: document.getElementById('cd-sonar')!,
    };
    this.toolSubs = {
      otter: document.getElementById('tool-otter-sub')!,
      drone: document.getElementById('tool-drone-sub')!,
      sonar: document.getElementById('tool-sonar-sub')!,
    };

    if (this.isCoarsePointer) {
      this.titleHint.textContent =
        'Touch & drag water to steer skiff · Tap a tool button to deploy at your skiff';
    }

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStart();
    });

    // Allow tapping anywhere on title overlay to start cleanly on mobile
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onStart();
      }
    });

    this.btnMute.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnPause.addEventListener('click', (e) => {
      e.stopPropagation();
      const paused = this.callbacks.onTogglePause();
      this.setPauseLabel(paused);
    });

    (['otter', 'drone', 'sonar'] as ToolId[]).forEach((tool) => {
      this.toolBtns[tool].addEventListener('click', (e) => {
        e.stopPropagation();
        // On touch or clicking an already-active tool, also trigger immediate deployment
        const alreadyActive = this.toolBtns[tool].classList.contains('active');
        this.callbacks.onSelectTool(tool, this.isCoarsePointer || alreadyActive);
      });
    });

    this.btnModalNext.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.isFinalSummary) {
        this.callbacks.onPlayAgain();
      } else {
        this.callbacks.onAdvanceYear(this.selectedUpgradeId);
      }
    });
  }

  public setStartReady(ready: boolean): void {
    this.btnStart.disabled = !ready;
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public setPauseLabel(paused: boolean): void {
    this.btnPause.textContent = paused ? 'RESUME' : 'PAUSE';
  }

  public showTitle(): void {
    this.cancelChartAnim();
    this.titleOverlay.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  public showPlaying(): void {
    this.cancelChartAnim();
    this.titleOverlay.classList.add('hidden');
    this.modalOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
    this.setPauseLabel(false);
  }

  public updateHud(stats: EcoStats): void {
    this.hudYear.textContent = `Year ${stats.year} / ${TOTAL_YEARS}`;
    this.hudYearBar.style.width = `${Math.round(stats.yearProgress * 100)}%`;
    this.hudKelp.textContent = `${Math.round(stats.kelpPct)}%`;
    this.hudUrchins.textContent = `${stats.urchins}`;
    this.hudOtters.textContent = `${stats.otters}`;
    this.hudFish.textContent = `${stats.fish}`;
    this.hudCarbon.textContent = `${Math.round(stats.carbonTons)}t`;

    // Tool active & cooldown bars
    (['otter', 'drone', 'sonar'] as ToolId[]).forEach((tool) => {
      const btn = this.toolBtns[tool];
      btn.classList.toggle('active', stats.activeTool === tool);
      const cd = stats.cooldowns[tool];
      btn.classList.toggle('on-cooldown', cd > 0.01);
      this.toolCdBars[tool].style.width = `${Math.round(cd * 100)}%`;
    });

    this.toolSubs.otter.textContent = stats.cooldowns.otter > 0 ? 'Recharging...' : 'Release pod';
    this.toolSubs.drone.textContent = stats.cooldowns.drone > 0 ? 'Recharging...' : 'Reseed rock';
    this.toolSubs.sonar.textContent = stats.cooldowns.sonar > 0 ? 'Recharging...' : 'Track & boost';

    // Hazard banner
    if (stats.activeHazard !== 'none' && stats.hazardLabel) {
      this.hazardBanner.textContent = stats.hazardLabel;
      this.hazardBanner.classList.remove('hidden', 'positive');
    } else if (stats.kelpPct >= 75) {
      this.hazardBanner.textContent = 'Thriving Canopy! Fish nurseries & carbon capture surging.';
      this.hazardBanner.classList.remove('hidden');
      this.hazardBanner.classList.add('positive');
    } else {
      this.hazardBanner.classList.add('hidden');
    }

    // Dynamic ecological objective hint
    if (stats.otters < 2) {
      this.hudObjectiveText.textContent =
        'Release Sea Otters near purple urchin barrens to break grazing pressure.';
    } else if (stats.invasiveCount > 2) {
      this.hudObjectiveText.textContent =
        'Drive through reddish invasive weeds or deploy a Spore Drone to clear them.';
    } else if (stats.urchins > 28) {
      this.hudObjectiveText.textContent =
        'Use Sonar Ping (3) to locate dense urchin clusters and boost nearby otters.';
    } else if (stats.kelpPct < 60) {
      this.hudObjectiveText.textContent =
        'Deploy Spore Drones (2) over bare reef rock to accelerate giant kelp regrowth.';
    } else {
      this.hudObjectiveText.textContent =
        'Protect the rebounding canopy from storms and watch fish nurseries flourish!';
    }
  }

  public showYearSummary(
    history: YearSnapshot[],
    upgrades: UpgradeDef[],
    isFinal: boolean
  ): void {
    this.isFinalSummary = isFinal;
    const latest = history[history.length - 1];
    this.uiLayer.classList.add('hidden');
    this.modalOverlay.classList.remove('hidden');

    if (isFinal) {
      const grade =
        latest.kelpPct >= 78
          ? 'S · Thriving Sanctuary'
          : latest.kelpPct >= 58
            ? 'A · Restored Forest'
            : latest.kelpPct >= 38
              ? 'B · Recovering Reef'
              : 'C · Fragile Barren';
      this.modalTitle.textContent = '5-Year Restoration Complete';
      this.modalBadge.textContent = `${grade} · ${latest.score} pts`;
      this.grantsSection.classList.add('hidden');
      this.btnModalNext.textContent = 'New 5-Year Survey';
    } else {
      this.modalTitle.textContent = `Year ${latest.year} Ecological Field Report`;
      this.modalBadge.textContent = `Score: ${latest.score}`;
      this.grantsSection.classList.remove('hidden');
      this.grantsHeading.textContent = `Year ${latest.year} Ecosystem Grant — Select 1 Upgrade`;
      this.btnModalNext.textContent = `Begin Year ${latest.year + 1}`;
    }

    this.modalInsight.textContent = latest.insight;
    this.chartYearSpan.textContent = `Years 0–${latest.year}`;
    this.snapshotStatus.textContent = `Year ${latest.year} Canopy: ${Math.round(latest.kelpPct)}%`;

    if (latest.snapshotDataUrl) {
      this.snapshotImg.src = latest.snapshotDataUrl;
    }

    this.summaryMetrics.innerHTML = `
      <div class="metric-mini"><div class="m-lbl">Kelp Canopy</div><div class="m-val" style="color:#7af0c2">${Math.round(latest.kelpPct)}%</div></div>
      <div class="metric-mini"><div class="m-lbl">Purple Urchins</div><div class="m-val" style="color:#b680ff">${latest.urchins}</div></div>
      <div class="metric-mini"><div class="m-lbl">Fish Nurseries</div><div class="m-val" style="color:#8ad8ff">${latest.fish}</div></div>
      <div class="metric-mini"><div class="m-lbl">CO₂ Captured</div><div class="m-val" style="color:#ffd98a">${Math.round(latest.carbonTons)} tons</div></div>
    `;

    // Render grant cards
    this.grantsGrid.innerHTML = '';
    this.selectedUpgradeId = upgrades[0]?.id;
    if (!isFinal) {
      upgrades.forEach((upg, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'grant-card' + (idx === 0 ? ' selected' : '');
        card.innerHTML = `
          <span class="grant-tag">${upg.tag}</span>
          <span class="grant-name">${upg.name}</span>
          <span class="grant-desc">${upg.description}</span>
        `;
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectedUpgradeId = upg.id;
          this.grantsGrid.querySelectorAll('.grant-card').forEach((el) => {
            el.classList.remove('selected');
          });
          card.classList.add('selected');
        });
        this.grantsGrid.appendChild(card);
      });
    }

    this.animateTimelineChart(history);
  }

  private cancelChartAnim(): void {
    if (this.chartAnimRaf) {
      cancelAnimationFrame(this.chartAnimRaf);
      this.chartAnimRaf = 0;
    }
  }

  private animateTimelineChart(history: YearSnapshot[]): void {
    this.cancelChartAnim();
    const startTime = performance.now();
    const durationMs = 750;

    const renderFrame = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      this.drawTimelineChart(history, progress);
      if (progress < 1) {
        this.chartAnimRaf = requestAnimationFrame(renderFrame);
      } else {
        this.chartAnimRaf = 0;
      }
    };
    this.drawTimelineChart(history, 0.05);
    this.chartAnimRaf = requestAnimationFrame(renderFrame);
  }

  private drawTimelineChart(history: YearSnapshot[], progress: number): void {
    const canvas = this.timelineCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    const padL = 34;
    const padR = 16;
    const padT = 14;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.fillStyle = 'rgba(4, 24, 28, 0.85)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(114, 212, 180, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    // X-axis year ticks (0..5)
    ctx.fillStyle = '#9ac8bc';
    ctx.font = '700 10px SpaceMonoHUD, monospace';
    ctx.textAlign = 'center';
    for (let yr = 0; yr <= TOTAL_YEARS; yr++) {
      const x = padL + (plotW * yr) / TOTAL_YEARS;
      ctx.fillText(`Y${yr}`, x, h - 8);
    }

    ctx.textAlign = 'right';
    ctx.fillText('100', padL - 6, padT + 4);
    ctx.fillText('50', padL - 6, padT + plotH / 2 + 4);
    ctx.fillText('0', padL - 6, padT + plotH + 4);

    if (history.length < 2) return;

    const maxUrchin = Math.max(70, ...history.map((d) => d.urchins));
    const maxFish = Math.max(45, ...history.map((d) => d.fish));
    const maxCarbon = Math.max(120, ...history.map((d) => d.carbonTons));

    const series: Array<{ color: string; values: number[] }> = [
      { color: '#b680ff', values: history.map((d) => Math.min(1, d.urchins / maxUrchin)) },
      { color: '#56e8af', values: history.map((d) => Math.min(1, d.kelpPct / 100)) },
      { color: '#f2b857', values: history.map((d) => Math.min(1, d.fish / maxFish)) },
      { color: '#6cd4ff', values: history.map((d) => Math.min(1, d.carbonTons / maxCarbon)) },
    ];

    const totalSegs = history.length - 1;
    const drawLimit = progress * totalSegs;

    for (const s of series) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();

      for (let i = 0; i < history.length; i++) {
        const x = padL + (plotW * history[i].year) / TOTAL_YEARS;
        const y = padT + plotH * (1 - s.values[i]);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else if (i <= Math.floor(drawLimit)) {
          ctx.lineTo(x, y);
        } else {
          const frac = Math.max(0, Math.min(1, drawLimit - (i - 1)));
          const prevX = padL + (plotW * history[i - 1].year) / TOTAL_YEARS;
          const prevY = padT + plotH * (1 - s.values[i - 1]);
          ctx.lineTo(prevX + (x - prevX) * frac, prevY + (y - prevY) * frac);
          break;
        }
      }
      ctx.stroke();

      // Draw data points
      ctx.fillStyle = s.color;
      for (let i = 0; i < history.length; i++) {
        if (i > drawLimit + 0.01) break;
        const x = padL + (plotW * history[i].year) / TOTAL_YEARS;
        const y = padT + plotH * (1 - s.values[i]);
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
