import type { SoundController } from '../audio';
import type { ValleyScene } from '../scenes/ValleyScene';
import type { EvolutionSim } from '../sim/EvolutionSim';
import type {
  ClimateSubMode,
  LineageBranch,
  PressureSubMode,
  SimSnapshot,
  SpeciesMode,
  ToolId,
  VolcanoSubMode,
} from '../types';

export class HudController {
  private sim: EvolutionSim;
  private scene: ValleyScene;
  private sound: SoundController;
  private onStartCallback: () => void;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private valMillennia: HTMLElement;
  private valPop: HTMLElement;
  private valGeneFlow: HTMLElement;
  private barGeneFlow: HTMLElement;
  private valIsolation: HTMLElement;
  private barIsolation: HTMLElement;
  private valBehav: HTMLElement;
  private valTemp: HTMLElement;
  private valGen: HTMLElement;
  private objStep: HTMLElement;
  private objText: HTMLElement;
  private btnQuickSplit: HTMLElement;
  private lineagePanel: HTMLElement;
  private lineageSvg: SVGSVGElement;
  private cladeLegend: HTMLElement;
  private valSpeciesCount: HTMLElement;
  private submodeBar: HTMLElement;
  private milestoneBanner: HTMLElement;
  private milestoneBadge: HTMLElement;
  private milestoneTitle: HTMLElement;
  private milestoneBody: HTMLElement;
  private btnTestBarrier: HTMLElement;
  private lblSpeciesSwitch: HTMLElement;
  private lblMute: HTMLElement;

  constructor(
    sim: EvolutionSim,
    scene: ValleyScene,
    sound: SoundController,
    onStartCallback: () => void
  ) {
    this.sim = sim;
    this.scene = scene;
    this.sound = sound;
    this.onStartCallback = onStartCallback;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('hud-root')!;
    this.valMillennia = document.getElementById('val-millennia')!;
    this.valPop = document.getElementById('val-pop')!;
    this.valGeneFlow = document.getElementById('val-geneflow')!;
    this.barGeneFlow = document.getElementById('bar-geneflow')!;
    this.valIsolation = document.getElementById('val-isolation')!;
    this.barIsolation = document.getElementById('bar-isolation')!;
    this.valBehav = document.getElementById('val-behav')!;
    this.valTemp = document.getElementById('val-temp')!;
    this.valGen = document.getElementById('val-gen')!;
    this.objStep = document.getElementById('obj-step')!;
    this.objText = document.getElementById('obj-text')!;
    this.btnQuickSplit = document.getElementById('btn-quick-split')!;
    this.lineagePanel = document.getElementById('lineage-panel')!;
    this.lineageSvg = document.getElementById('lineage-svg') as unknown as SVGSVGElement;
    this.cladeLegend = document.getElementById('clade-legend')!;
    this.valSpeciesCount = document.getElementById('val-species-count')!;
    this.submodeBar = document.getElementById('submode-bar')!;
    this.milestoneBanner = document.getElementById('milestone-banner')!;
    this.milestoneBadge = document.getElementById('milestone-badge')!;
    this.milestoneTitle = document.getElementById('milestone-title')!;
    this.milestoneBody = document.getElementById('milestone-body')!;
    this.btnTestBarrier = document.getElementById('btn-test-barrier')!;
    this.lblSpeciesSwitch = document.getElementById('lbl-species-switch')!;
    this.lblMute = document.getElementById('lbl-mute')!;

    this.bindControls();
    this.updatePointerCopy();
    this.syncMuteLabel();
    this.renderSubmodeBar();
  }

  private updatePointerCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const hint = document.getElementById('title-control-hint');
    if (hint && isCoarse) {
      hint.textContent = 'Tap or drag across the valley to shape barriers & habitats';
    }
    // Collapse lineage panel by default on short landscape phone screens to maximize map space
    if (window.innerHeight <= 460) {
      this.lineagePanel.classList.add('hidden');
    }
  }

  private bindControls(): void {
    // Title screen species picker
    const pickSquirrel = document.getElementById('pick-squirrel')!;
    const pickCichlid = document.getElementById('pick-cichlid')!;
    const setPick = (mode: SpeciesMode) => {
      this.sim.setSpeciesMode(mode);
      pickSquirrel.classList.toggle('active', mode === 'squirrel');
      pickCichlid.classList.toggle('active', mode === 'cichlid');
      this.lblSpeciesSwitch.textContent = mode === 'squirrel' ? 'Squirrels' : 'Cichlids';
      this.sound.playSfx('click');
    };
    pickSquirrel.addEventListener('click', () => setPick('squirrel'));
    pickCichlid.addEventListener('click', () => setPick('cichlid'));

    // Start CTA
    const btnStart = document.getElementById('btn-start')!;
    btnStart.addEventListener('click', () => {
      void this.sound.initAndUnlock();
      this.sound.playSfx('click');
      this.startGameplay();
    });

    // Speed buttons
    document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spd = Number(btn.dataset.speed ?? '1');
        this.sim.speed = spd;
        document.querySelectorAll('.speed-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.sound.playSfx('click');
      });
    });

    // Toolbelt buttons
    document.querySelectorAll<HTMLButtonElement>('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = (btn.dataset.tool ?? 'canyon') as ToolId;
        this.setActiveTool(tool);
        this.sound.playSfx('click');
      });
    });

    // Quick Split helper button
    this.btnQuickSplit.addEventListener('click', () => {
      void this.sound.initAndUnlock();
      this.scene.grid.applyQuickSplit();
      this.sound.playSfx('canyon');
      // Speed up slightly to 2x so player watches divergence unfold smoothly
      this.setSpeed(2);
    });

    // Top-right actions
    const btnLineage = document.getElementById('btn-lineage-toggle')!;
    btnLineage.classList.toggle('active', !this.lineagePanel.classList.contains('hidden'));
    btnLineage.addEventListener('click', () => {
      const hidden = this.lineagePanel.classList.toggle('hidden');
      btnLineage.classList.toggle('active', !hidden);
      this.sound.playSfx('click');
    });

    document.getElementById('btn-species-switch')!.addEventListener('click', () => {
      const next: SpeciesMode = this.sim.speciesMode === 'squirrel' ? 'cichlid' : 'squirrel';
      setPick(next);
    });

    document.getElementById('btn-mute')!.addEventListener('click', () => {
      this.sound.toggleMute();
      this.syncMuteLabel();
    });

    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.sound.playSfx('remove');
      this.sim.reset();
      this.milestoneBanner.classList.add('hidden');
      this.setSpeed(1);
    });

    // Milestone actions
    this.btnTestBarrier.addEventListener('click', () => {
      this.lowerBarrierAndTest();
    });
    document.getElementById('btn-dismiss-milestone')!.addEventListener('click', () => {
      this.milestoneBanner.classList.add('hidden');
      this.sound.playSfx('click');
    });

    // Simulation milestone notifications
    this.sim.events.on('speciationAchieved', () => {
      this.sound.playSfx('speciation');
      this.milestoneBadge.textContent = 'SPECIATION ACHIEVED';
      this.milestoneTitle.textContent = 'Two Biological Species Formed!';
      this.milestoneBody.innerHTML =
        'Mating songs, breeding seasons, and genetics have fully diverged. Lower the barrier to prove they no longer interbreed!';
      this.btnTestBarrier.classList.remove('hidden');
      this.milestoneBanner.classList.remove('hidden');
    });

    this.sim.events.on('barrierTestResult', (result: 'confirmed' | 'merged') => {
      if (result === 'confirmed') {
        this.sound.playSfx('speciation');
        this.milestoneBadge.textContent = 'SPECIATION CONFIRMED';
        this.milestoneTitle.textContent = 'Reproductive Isolation Proven!';
        this.milestoneBody.innerHTML =
          'Even with the valley reconnected, the two species reject each other’s courtship songs and seasons. Gene flow remains blocked!';
      } else {
        this.sound.playSfx('remove');
        this.milestoneBadge.textContent = 'INCOMPLETE ISOLATION';
        this.milestoneTitle.textContent = 'Populations Merged Back Together';
        this.milestoneBody.innerHTML =
          'The barrier was removed before isolation reached 100%. Interbreeding restored gene flow—rebuild the barrier to complete speciation!';
      }
      this.btnTestBarrier.classList.add('hidden');
      this.milestoneBanner.classList.remove('hidden');
    });

    // Keyboard shortcuts (1-6 tools, Space pause)
    window.addEventListener('keydown', (e) => {
      if (!this.scene.playing) return;
      const toolMap: Record<string, ToolId> = {
        '1': 'canyon',
        '2': 'river',
        '3': 'climate',
        '4': 'pressure',
        '5': 'volcano',
        '6': 'remove',
      };
      if (toolMap[e.key]) {
        this.setActiveTool(toolMap[e.key]);
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.setSpeed(this.sim.speed === 0 ? 1 : 0);
      }
    });
  }

  public startGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
    this.scene.playing = true;
    this.onStartCallback();
  }

  public setSpeed(spd: number): void {
    this.sim.speed = spd;
    document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.speed) === spd);
    });
  }

  public setActiveTool(tool: ToolId): void {
    this.scene.activeTool = tool;
    document.querySelectorAll<HTMLButtonElement>('.tool-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === tool);
    });
    this.renderSubmodeBar();
  }

  public lowerBarrierAndTest(): void {
    this.milestoneBanner.classList.add('hidden');
    this.scene.grid.clearAllBarriers();
    this.sim.notifyBarrierRemoved();
    this.sound.playSfx('remove');
    this.setActiveTool('remove');
  }

  private renderSubmodeBar(): void {
    const tool = this.scene.activeTool;
    this.submodeBar.innerHTML = '';

    if (tool === 'climate') {
      this.submodeBar.classList.remove('hidden');
      const modes: { id: ClimateSubMode; label: string }[] = [
        { id: 'arid', label: 'Arid Plateau' },
        { id: 'alpine', label: 'Misty Alpine' },
        { id: 'valley', label: 'Lush Valley' },
      ];
      for (const m of modes) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `submode-btn ${this.scene.climateSubMode === m.id ? 'active' : ''}`;
        b.textContent = m.label;
        b.addEventListener('click', () => {
          this.scene.climateSubMode = m.id;
          this.sound.playSfx('click');
          this.renderSubmodeBar();
        });
        this.submodeBar.appendChild(b);
      }
    } else if (tool === 'pressure') {
      this.submodeBar.classList.remove('hidden');
      const modes: { id: PressureSubMode; label: string }[] = [
        { id: 'predator', label: 'Hawk Predator (Camo)' },
        { id: 'scarcity', label: 'Resource Scarcity' },
      ];
      for (const m of modes) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `submode-btn ${this.scene.pressureSubMode === m.id ? 'active' : ''}`;
        b.textContent = m.label;
        b.addEventListener('click', () => {
          this.scene.pressureSubMode = m.id;
          this.sound.playSfx('click');
          this.renderSubmodeBar();
        });
        this.submodeBar.appendChild(b);
      }
    } else if (tool === 'volcano') {
      this.submodeBar.classList.remove('hidden');
      const modes: { id: VolcanoSubMode; label: string }[] = [
        { id: 'ash', label: 'Volcanic Ash (Bottleneck)' },
        { id: 'island_hop', label: 'Island Hop (Founders)' },
      ];
      for (const m of modes) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `submode-btn ${this.scene.volcanoSubMode === m.id ? 'active' : ''}`;
        b.textContent = m.label;
        b.addEventListener('click', () => {
          this.scene.volcanoSubMode = m.id;
          this.sound.playSfx('click');
          this.renderSubmodeBar();
        });
        this.submodeBar.appendChild(b);
      }
    } else {
      this.submodeBar.classList.add('hidden');
    }
  }

  private syncMuteLabel(): void {
    this.lblMute.textContent = this.sound.isMuted() ? 'Muted' : 'Sound On';
  }

  public updateFromSnapshot(snap: SimSnapshot): void {
    this.valMillennia.textContent = `${snap.millennia.toFixed(1)} kyr`;
    this.valPop.textContent = `${snap.population}`;

    this.valGeneFlow.textContent = `${snap.metrics.geneFlow}%`;
    this.barGeneFlow.style.width = `${snap.metrics.geneFlow}%`;

    this.valIsolation.textContent = `${snap.metrics.combined}%`;
    this.barIsolation.style.width = `${snap.metrics.combined}%`;

    this.valBehav.textContent = `${snap.metrics.behavioral}%`;
    this.valTemp.textContent = `${snap.metrics.temporal}%`;
    this.valGen.textContent = `${snap.metrics.genetic}%`;

    this.objStep.textContent = snap.objectiveStep;
    this.objText.textContent = snap.objectiveText;
    this.btnQuickSplit.classList.toggle('hidden', !snap.showQuickSplit);

    this.valSpeciesCount.textContent =
      snap.metrics.speciesCount === 1 ? '1 Species' : `${snap.metrics.speciesCount} Species`;

    this.renderLineageSvg(snap.branches, snap.millennia);
  }

  private renderLineageSvg(branches: LineageBranch[], currentKyr: number): void {
    const svgNS = 'http://www.w3.org/2000/svg';
    this.lineageSvg.innerHTML = '';

    const addEl = (tag: string, attrs: Record<string, string>) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      this.lineageSvg.appendChild(el);
      return el;
    };

    // Subtle timeline grid lines
    addEl('line', { x1: '18', y1: '122', x2: '216', y2: '122', stroke: '#b8aa93', 'stroke-width': '1' });
    const axisLabel = addEl('text', {
      x: '214',
      y: '134',
      'text-anchor': 'end',
      'font-family': 'Space Mono, monospace',
      'font-size': '9',
      fill: '#5c5044',
    });
    axisLabel.textContent = `${currentKyr.toFixed(0)} kyr`;

    const originLabel = addEl('text', {
      x: '18',
      y: '134',
      'font-family': 'Space Mono, monospace',
      'font-size': '9',
      fill: '#5c5044',
    });
    originLabel.textContent = '0 kyr';

    const rootY = 64;
    const hasSplit = branches.some((b) => b.id === 1 || b.id === 2);
    const splitX = hasSplit ? 84 : 206;

    // Ancestral trunk
    addEl('line', {
      x1: '18',
      y1: String(rootY),
      x2: String(splitX),
      y2: String(rootY),
      stroke: '#8a6b48',
      'stroke-width': '4',
      'stroke-linecap': 'round',
    });
    addEl('circle', { cx: '18', cy: String(rootY), r: '4', fill: '#8a6b48' });

    if (!hasSplit) {
      addEl('circle', { cx: '206', cy: String(rootY), r: '5', fill: '#c69c6d', stroke: '#231f1a', 'stroke-width': '1.5' });
    } else {
      const children = branches.filter((b) => b.id > 0);
      children.forEach((b, idx) => {
        const spread = 14 + b.divergence * 32;
        const targetY =
          b.id === 1 ? rootY - spread : b.id === 2 ? rootY + spread : rootY + (idx % 2 === 0 ? -42 : 42);
        const endX = 206;
        const pathD = `M ${splitX} ${rootY} C ${splitX + 35} ${rootY}, ${splitX + 45} ${targetY}, ${endX} ${targetY}`;
        addEl('path', {
          d: pathD,
          fill: 'none',
          stroke: b.color,
          'stroke-width': b.speciated ? '4.5' : '3',
          'stroke-linecap': 'round',
        });
        addEl('circle', {
          cx: String(endX),
          cy: String(targetY),
          r: b.speciated ? '6' : '4.5',
          fill: b.color,
          stroke: '#231f1a',
          'stroke-width': '1.5',
        });
        if (b.speciated) {
          const star = addEl('text', {
            x: String(endX - 14),
            y: String(targetY - 7),
            'font-family': 'Space Mono, monospace',
            'font-size': '9',
            'font-weight': '700',
            fill: '#2f6b4b',
          });
          star.textContent = 'NEW SP.';
        }
      });
    }

    // Update legend list
    this.cladeLegend.innerHTML = '';
    const activeBranches = branches.filter((b) => b.population > 0 || b.id === 0);
    for (const b of activeBranches.slice(0, 4)) {
      if (hasSplit && b.id === 0 && b.population === 0) continue;
      const row = document.createElement('div');
      row.className = 'clade-item';
      const pitchTag = b.avgSongPitch < 0.38 ? 'Low ♪' : b.avgSongPitch > 0.62 ? 'High ♫' : 'Mid ♪';
      row.innerHTML = `
        <span class="clade-swatch" style="background:${b.color}"></span>
        <span class="clade-name">${b.name}</span>
        <span class="clade-meta">${b.population} · ${pitchTag}</span>
      `;
      this.cladeLegend.appendChild(row);
    }
  }
}
