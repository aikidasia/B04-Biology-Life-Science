import { AudioController } from './audio';
import {
  CANOPY_STAGES,
  MAX_CANOPY_STAGE,
  SHIELD_MIN_CHARGE,
  UPGRADE_CONFIGS,
  WEATHER_META,
  getUpgradeCost,
} from './config';
import { ChloroplastSim } from './simulation';
import { FactorySnapshot, SimEvent } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private sim: ChloroplastSim;
  private audio: AudioController;

  private hudRoot = byId<HTMLDivElement>('hud-root');
  private titleOverlay = byId<HTMLDivElement>('title-overlay');
  private helpOverlay = byId<HTMLDivElement>('help-overlay');
  private endOverlay = byId<HTMLDivElement>('end-overlay');

  private pillH2o = byId<HTMLDivElement>('pill-h2o');
  private pillCo2 = byId<HTMLDivElement>('pill-co2');
  private pillHp = byId<HTMLDivElement>('pill-hp');

  private valH2o = byId<HTMLSpanElement>('val-h2o');
  private barH2o = byId<HTMLDivElement>('bar-h2o');
  private valCo2 = byId<HTMLSpanElement>('val-co2');
  private barCo2 = byId<HTMLDivElement>('bar-co2');
  private valAtp = byId<HTMLSpanElement>('val-atp');
  private barAtp = byId<HTMLDivElement>('bar-atp');
  private valGlu = byId<HTMLSpanElement>('val-glu');
  private valGluRate = byId<HTMLSpanElement>('val-glu-rate');
  private valO2 = byId<HTMLSpanElement>('val-o2');
  private valHp = byId<HTMLSpanElement>('val-hp');
  private barHp = byId<HTMLDivElement>('bar-hp');

  private valWeather = byId<HTMLSpanElement>('val-weather');
  private valCanopy = byId<HTMLSpanElement>('val-canopy');
  private hazardBanner = byId<HTMLDivElement>('hazard-banner');

  private btnMute = byId<HTMLButtonElement>('btn-mute');
  private btnHelp = byId<HTMLButtonElement>('btn-help');
  private btnStart = byId<HTMLButtonElement>('btn-start');
  private btnHelpClose = byId<HTMLButtonElement>('btn-help-close');
  private btnRestart = byId<HTMLButtonElement>('btn-restart');

  private btnStomaClosed = byId<HTMLButtonElement>('btn-stoma-closed');
  private btnStomaHalf = byId<HTMLButtonElement>('btn-stoma-half');
  private btnStomaOpen = byId<HTMLButtonElement>('btn-stoma-open');

  private btnPhoton = byId<HTMLButtonElement>('btn-photon');
  private subPhoton = byId<HTMLSpanElement>('sub-photon');
  private btnWater = byId<HTMLButtonElement>('btn-water');
  private subWater = byId<HTMLSpanElement>('sub-water');
  private btnShield = byId<HTMLButtonElement>('btn-shield');
  private subShield = byId<HTMLSpanElement>('sub-shield');

  private btnExpand = byId<HTMLButtonElement>('btn-expand');
  private subExpand = byId<HTMLSpanElement>('sub-expand');
  private btnUpgEnzyme = byId<HTMLButtonElement>('btn-upg-enzyme');
  private subUpgEnzyme = byId<HTMLSpanElement>('sub-upg-enzyme');
  private btnUpgStomata = byId<HTMLButtonElement>('btn-upg-stomata');
  private subUpgStomata = byId<HTMLSpanElement>('sub-upg-stomata');
  private btnUpgGranum = byId<HTMLButtonElement>('btn-upg-granum');
  private subUpgGranum = byId<HTMLSpanElement>('sub-upg-granum');

  private endEyebrow = byId<HTMLDivElement>('end-eyebrow');
  private endTitle = byId<HTMLHeadingElement>('end-title');
  private endDesc = byId<HTMLParagraphElement>('end-desc');
  private statGlucose = byId<HTMLDivElement>('stat-glucose');
  private statO2 = byId<HTMLDivElement>('stat-o2');
  private statStage = byId<HTMLDivElement>('stat-stage');

  private lastScreen: string = 'title';

  constructor(sim: ChloroplastSim, audio: AudioController) {
    this.sim = sim;
    this.audio = audio;
    this.bindInputs();
    this.syncMuteIcon();
  }

  private bindInputs(): void {
    const startGame = () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('upgrade', { volume: 0.5 });
      this.sim.start();
      this.render(this.sim.getSnapshot());
    };

    this.btnStart.addEventListener('click', startGame);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) startGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('upgrade', { volume: 0.5 });
      this.sim.restart();
      this.render(this.sim.getSnapshot());
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteIcon();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.paused = true;
      this.helpOverlay.classList.remove('hidden');
    });

    this.btnHelpClose.addEventListener('click', () => {
      this.sim.paused = false;
      this.helpOverlay.classList.add('hidden');
    });

    // Stomata Valve
    this.btnStomaClosed.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setStomata('closed');
    });
    this.btnStomaHalf.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setStomata('half');
    });
    this.btnStomaOpen.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setStomata('open');
    });

    // Actions
    this.btnPhoton.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerPhotonBoost();
    });
    this.btnWater.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerRootPump();
    });
    this.btnShield.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerRadiantShield();
    });

    // Canopy Expansion & Upgrades
    this.btnExpand.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.expandCanopy();
    });
    this.btnUpgEnzyme.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.buyUpgrade('enzyme');
    });
    this.btnUpgStomata.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.buyUpgrade('stomata');
    });
    this.btnUpgGranum.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.buyUpgrade('granum');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.sim.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (this.sim.screen !== 'playing') return;

      switch (e.code) {
        case 'Digit1':
          this.sim.setStomata('closed');
          break;
        case 'Digit2':
          this.sim.setStomata('half');
          break;
        case 'Digit3':
          this.sim.setStomata('open');
          break;
        case 'KeyS':
          this.sim.cycleStomata();
          break;
        case 'Space':
          e.preventDefault();
          this.sim.triggerPhotonBoost();
          break;
        case 'KeyR':
          this.sim.triggerRootPump();
          break;
        case 'KeyF':
        case 'ShiftLeft':
        case 'ShiftRight':
          this.sim.triggerRadiantShield();
          break;
        case 'KeyE':
          this.sim.expandCanopy();
          break;
        case 'KeyM':
          this.audio.toggleMute();
          this.syncMuteIcon();
          break;
        default:
          break;
      }
    });
  }

  public handleAudioEvent(ev: SimEvent): void {
    switch (ev.type) {
      case 'photon_boost':
        this.audio.play('photon', { volume: 0.6 });
        break;
      case 'root_pump':
      case 'o2_bubble':
        this.audio.play('bubble', { volume: ev.type === 'root_pump' ? 0.55 : 0.25, minGapMs: 260 });
        break;
      case 'stomata_change':
        this.audio.play('valve', { volume: 0.65 });
        break;
      case 'glucose_made':
        this.audio.play('glucose', { volume: 0.35, minGapMs: 420 });
        break;
      case 'shield_burst':
        this.audio.play('shield', { volume: 0.78 });
        break;
      case 'upgrade_bought':
      case 'canopy_expand':
      case 'victory':
        this.audio.play('upgrade', { volume: 0.75 });
        break;
      case 'weather_warn':
      case 'weather_start':
        if (ev.weather && ev.weather !== 'clear') {
          this.audio.play('hazard', { volume: 0.5 });
        }
        break;
      default:
        break;
    }
  }

  private syncMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  public render(snap: FactorySnapshot): void {
    // Screen transitions
    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
      this.hudRoot.classList.toggle('visible', snap.screen === 'playing');
      const isEnd = snap.screen === 'victory' || snap.screen === 'gameover';
      this.endOverlay.classList.toggle('hidden', !isEnd);

      if (isEnd) {
        const won = snap.screen === 'victory';
        this.endEyebrow.textContent = won ? 'Photosynthesis Mastery' : 'Chloroplast Alert';
        this.endTitle.textContent = won ? 'Canopy Full Bloom!' : 'Canopy Wilted';
        this.endDesc.textContent = snap.endReason;
        this.statGlucose.textContent = String(Math.floor(snap.totalGlucose));
        this.statO2.textContent = String(Math.floor(snap.o2Produced));
        this.statStage.textContent = `${snap.canopyStage}/${snap.maxCanopyStage}`;
      }
    }

    if (snap.screen !== 'playing') return;

    // Resource meters
    const h2oPct = Math.round((snap.water / snap.maxWater) * 100);
    const co2Pct = Math.round((snap.co2 / snap.maxCo2) * 100);
    const atpPct = Math.round((snap.energy / snap.maxEnergy) * 100);
    const hpPct = Math.round(snap.vitality);

    this.valH2o.textContent = `${h2oPct}%`;
    this.barH2o.style.width = `${h2oPct}%`;
    this.pillH2o.classList.toggle('warn', h2oPct < 20);

    this.valCo2.textContent = `${co2Pct}%`;
    this.barCo2.style.width = `${co2Pct}%`;
    this.pillCo2.classList.toggle('warn', co2Pct < 15);

    this.valAtp.textContent = `${atpPct}%`;
    this.barAtp.style.width = `${atpPct}%`;

    this.valGlu.textContent = String(Math.floor(snap.glucose));
    this.valGluRate.textContent = `+${snap.glucoseRate.toFixed(1)}/s`;
    this.valO2.textContent = String(Math.floor(snap.o2Produced));

    this.valHp.textContent = `${hpPct}%`;
    this.barHp.style.width = `${hpPct}%`;
    this.pillHp.classList.toggle('warn', hpPct < 35);

    // Weather & Canopy Status
    const wMeta = WEATHER_META[snap.weather];
    this.valWeather.textContent = `${wMeta.icon} ${wMeta.label} · ${snap.timePhase}`;
    const stageCfg = CANOPY_STAGES[snap.canopyStage - 1];
    this.valCanopy.textContent = `Stage ${snap.canopyStage}/${snap.maxCanopyStage} · ${stageCfg.name} (${snap.activeGrana} Grana)`;

    // Alert Banner
    if (snap.weather !== 'clear') {
      this.hazardBanner.textContent = wMeta.warningText;
      this.hazardBanner.className = 'hazard-banner active';
    } else if (snap.upcomingWeather && snap.upcomingIn <= 4.0) {
      const nextMeta = WEATHER_META[snap.upcomingWeather];
      this.hazardBanner.textContent = `${nextMeta.icon} Incoming ${nextMeta.label} in ${Math.ceil(snap.upcomingIn)}s!`;
      this.hazardBanner.className = 'hazard-banner active info';
    } else if (snap.shieldActiveTimer > 0) {
      this.hazardBanner.textContent = `⚡ Radiant Shield Active (${Math.ceil(snap.shieldActiveTimer)}s)`;
      this.hazardBanner.className = 'hazard-banner active info';
    } else {
      this.hazardBanner.className = 'hazard-banner';
    }

    // Stomata Valve Buttons
    this.btnStomaClosed.classList.toggle('active', snap.stomata === 'closed');
    this.btnStomaHalf.classList.toggle('active', snap.stomata === 'half');
    this.btnStomaOpen.classList.toggle('active', snap.stomata === 'open');

    // Action Buttons
    this.btnPhoton.disabled = snap.photonCooldown > 0 || snap.water < 2;
    this.subPhoton.textContent =
      snap.photonCooldown > 0 ? `${snap.photonCooldown.toFixed(1)}s` : 'Boost';

    this.btnWater.disabled = snap.waterCooldown > 0;
    this.subWater.textContent =
      snap.waterCooldown > 0 ? `${snap.waterCooldown.toFixed(1)}s` : '+H₂O';

    const shieldReady = snap.shieldCharge >= SHIELD_MIN_CHARGE;
    this.btnShield.disabled = !shieldReady;
    this.btnShield.classList.toggle('ready-glow', shieldReady);
    this.subShield.textContent = shieldReady
      ? `READY ${Math.floor(snap.shieldCharge)}%`
      : `${Math.floor(snap.shieldCharge)}%`;

    // Expand Canopy Button
    if (snap.canopyStage >= MAX_CANOPY_STAGE) {
      this.btnExpand.disabled = true;
      this.btnExpand.classList.remove('can-afford');
      this.subExpand.textContent = 'MAX';
    } else {
      const cost = stageCfg.expandCost;
      const afford = snap.glucose >= cost;
      this.btnExpand.disabled = !afford;
      this.btnExpand.classList.toggle('can-afford', afford);
      this.subExpand.textContent = `${cost} Glu`;
    }

    // Upgrades
    this.updateUpgradeBtn(this.btnUpgEnzyme, this.subUpgEnzyme, 'enzyme', snap);
    this.updateUpgradeBtn(this.btnUpgStomata, this.subUpgStomata, 'stomata', snap);
    this.updateUpgradeBtn(this.btnUpgGranum, this.subUpgGranum, 'granum', snap);
  }

  private updateUpgradeBtn(
    btn: HTMLButtonElement,
    sub: HTMLSpanElement,
    id: 'enzyme' | 'stomata' | 'granum',
    snap: FactorySnapshot
  ): void {
    const lvl = snap.upgrades[id];
    const max = UPGRADE_CONFIGS[id].maxLevel;
    if (lvl >= max) {
      btn.disabled = true;
      sub.textContent = 'MAX';
      return;
    }
    const cost = getUpgradeCost(id, lvl);
    btn.disabled = snap.glucose < cost;
    sub.textContent = `Lv${lvl} · ${cost}`;
  }
}
