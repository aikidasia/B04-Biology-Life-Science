import { getDisplayGenotype, getSeedDotColor, getSpriteKey } from '../genetics';
import { doesCrossFulfillOrder } from '../orders';
import type { AudioManager } from '../audio';
import type { GameController } from '../gameController';

export class OverlayUI {
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;

  private hudCoins = document.getElementById('hud-coins')!;
  private hudBadges = document.getElementById('hud-badges')!;
  private hudGen = document.getElementById('hud-gen')!;

  private orderTag = document.getElementById('order-tag')!;
  private orderReward = document.getElementById('order-reward')!;
  private orderTitle = document.getElementById('order-title')!;
  private orderGoal = document.getElementById('order-goal')!;
  private orderRatioChip = document.getElementById('order-ratio-chip')!;

  private festivalBar = document.getElementById('festival-bar')!;
  private festivalTitle = document.getElementById('festival-title')!;
  private festivalTimer = document.getElementById('festival-timer')!;
  private festivalGoal = document.getElementById('festival-goal')!;
  private festivalRivalPct = document.getElementById('festival-rival-pct')!;
  private festivalFill = document.getElementById('festival-progress-fill')!;

  private toastBanner = document.getElementById('toast-banner')!;
  private seedStrip = document.getElementById('seed-strip')!;
  private selectionHint = document.getElementById('selection-hint')!;

  private toolPollinate = document.getElementById('tool-pollinate')!;
  private toolPlant = document.getElementById('tool-plant')!;
  private toolSell = document.getElementById('tool-sell')!;
  private btnMute = document.getElementById('btn-mute')!;

  // Punnett Modal
  private punnettModal = document.getElementById('punnett-modal')!;
  private punnettTitle = document.getElementById('punnett-title')!;
  private punnettParents = document.getElementById('punnett-parents')!;
  private punnettGrid = document.getElementById('punnett-grid')!;
  private punnettRatioText = document.getElementById('punnett-ratio-text')!;
  private punnettOrderMatch = document.getElementById('punnett-order-match')!;
  private punnettTestCrossNote = document.getElementById('punnett-testcross-note')!;
  private btnPunnettMode = document.getElementById('btn-punnett-mode')!;
  private btnConfirmCross = document.getElementById('btn-confirm-cross') as HTMLButtonElement;

  // Ledger & Shop Modals
  private ledgerModal = document.getElementById('ledger-modal')!;
  private ledgerDiscovered = document.getElementById('ledger-discovered')!;
  private ledgerHistory = document.getElementById('ledger-history')!;

  private shopModal = document.getElementById('shop-modal')!;
  private shopUpgrades = document.getElementById('shop-upgrades')!;
  private shopSeeds = document.getElementById('shop-seeds')!;

  private toastTimer: number | null = null;

  constructor(private controller: GameController, private audio: AudioManager) {
    this.bindEvents();
    this.controller.on('state', () => this.render());
    this.controller.on('toast', (msg: string) => this.showToast(msg));
    this.render();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.controller.startGame();
    });

    // Also allow tapping the title overlay background card to start seamlessly on mobile
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.controller.startGame();
      }
    });

    this.toolPollinate.addEventListener('click', () => this.controller.setToolMode('pollinate'));
    this.toolPlant.addEventListener('click', () => this.controller.setToolMode('plant'));
    this.toolSell.addEventListener('click', () => this.controller.setToolMode('sell'));

    document.getElementById('order-banner')?.addEventListener('click', () => {
      const order = this.controller.getActiveOrder();
      this.showToast(`Hint: ${order.hint}`);
    });

    document.getElementById('btn-festival')?.addEventListener('click', () => {
      this.controller.startFestival();
    });

    document.getElementById('btn-ledger')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('cell_click');
      this.renderLedger();
      this.ledgerModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-ledger')?.addEventListener('click', () => {
      this.audio.play('cell_click');
      this.ledgerModal.classList.add('hidden');
    });

    document.getElementById('btn-shop')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('cell_click');
      this.renderShop();
      this.shopModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-shop')?.addEventListener('click', () => {
      this.audio.play('cell_click');
      this.shopModal.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
    });

    // Punnett modal actions
    document.getElementById('btn-close-punnett')?.addEventListener('click', () => {
      this.controller.closePunnett();
    });
    this.btnPunnettMode.addEventListener('click', () => {
      this.controller.switchPunnettMode();
    });
    document.getElementById('btn-autofill')?.addEventListener('click', () => {
      this.controller.autoFillPunnett();
    });
    this.btnConfirmCross.addEventListener('click', () => {
      this.controller.confirmPunnettCross();
    });
  }

  private showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3200);
  }

  private render(): void {
    const isPlaying = this.controller.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', isPlaying);
    this.uiRoot.classList.toggle('hidden', !isPlaying);

    if (!isPlaying) return;

    this.hudCoins.textContent = String(this.controller.coins);
    this.hudBadges.textContent = String(this.controller.badges);
    this.hudGen.textContent = String(this.controller.generation);

    // Active Royal Order
    const order = this.controller.getActiveOrder();
    this.orderTag.textContent = `Royal Order #${order.number}`;
    this.orderReward.textContent = `+${order.rewardCoins} Coins • ${order.rewardBadges} Badge`;
    this.orderTitle.textContent = order.title;
    this.orderGoal.textContent = order.description;
    this.orderRatioChip.textContent = order.targetRatioLabel;

    // Festival Race Bar
    const fest = this.controller.festival;
    this.festivalBar.classList.toggle('hidden', !fest.active);
    if (fest.active) {
      this.festivalTitle.textContent = fest.title;
      this.festivalTimer.textContent = `${Math.ceil(fest.timeRemaining)}s`;
      this.festivalGoal.textContent = fest.goalText;
      this.festivalRivalPct.textContent = `Scholar: ${Math.round(fest.rivalProgress)}%`;
      this.festivalFill.style.width = `${fest.rivalProgress.toFixed(1)}%`;
    }

    // Tool Mode Buttons
    this.toolPollinate.classList.toggle('active-tool', this.controller.toolMode === 'pollinate');
    this.toolPlant.classList.toggle('active-tool', this.controller.toolMode === 'plant');
    this.toolSell.classList.toggle('active-tool', this.controller.toolMode === 'sell');

    // Bottom Hint
    if (this.controller.toolMode === 'pollinate') {
      if (this.controller.selectedPlots.length === 1) {
        const p1 = this.controller.plots[this.controller.selectedPlots[0]]?.plant;
        this.selectionHint.textContent = `Parent 1: ${p1?.label ?? 'Picked'} — tap 2nd pot`;
      } else {
        this.selectionHint.textContent = 'Tap 2 pots to cross';
      }
    } else if (this.controller.toolMode === 'plant') {
      this.selectionHint.textContent = 'Tap an Empty Pot to plant';
    } else {
      this.selectionHint.textContent = 'Tap a pot to sell for Coins';
    }

    // Seed Strip
    this.seedStrip.innerHTML = '';
    for (const pkt of this.controller.seeds) {
      if (pkt.count <= 0) continue;
      const chip = document.createElement('button');
      chip.className = `seed-chip${this.controller.toolMode === 'plant' && this.controller.selectedSeedId === pkt.id ? ' selected' : ''}`;
      const dot = document.createElement('span');
      dot.className = 'seed-dot';
      dot.style.background = getSeedDotColor(pkt.genotype);

      const name = document.createElement('span');
      name.textContent = pkt.label;

      const geno = document.createElement('span');
      geno.className = 'geno-tag';
      geno.textContent = getDisplayGenotype(pkt.genotype);

      const qty = document.createElement('span');
      qty.textContent = `×${pkt.count}`;
      qty.style.color = '#8a5a18';

      chip.append(dot, name, geno, qty);
      chip.addEventListener('click', () => this.controller.selectSeed(pkt.id));
      this.seedStrip.appendChild(chip);
    }

    // Punnett Modal
    this.renderPunnettModal();

    // Keep Shop refreshed if open
    if (!this.shopModal.classList.contains('hidden')) {
      this.renderShop();
    }
  }

  private renderPunnettModal(): void {
    const res = this.controller.activePunnett;
    this.punnettModal.classList.toggle('hidden', !res);
    if (!res) return;

    const modeTitle =
      res.mode === 'dihybrid'
        ? '4×4 Dihybrid Punnett Square'
        : res.isTestCross
          ? 'Test-Cross Punnett Square (T? × tt)'
          : res.mode === 'height'
            ? '2×2 Height Punnett Square'
            : '2×2 Blossom Color Punnett Square';
    this.punnettTitle.textContent = modeTitle;

    // Mode toggle button for peas (Color -> Height -> 4x4 Dihybrid)
    if (res.species === 'pea') {
      this.btnPunnettMode.classList.remove('hidden');
      const nextLabel =
        res.mode === 'color'
          ? 'Switch to Height (T/t)'
          : res.mode === 'height'
            ? 'Switch to 4×4 Dihybrid'
            : 'Switch to Color (A/a)';
      this.btnPunnettMode.textContent = nextLabel;
    } else {
      this.btnPunnettMode.classList.add('hidden');
    }

    // Parent summary cards
    const imgA = `assets/sprites/${getSpriteKey(res.parentA.genotype)}.png`;
    const imgB = `assets/sprites/${getSpriteKey(res.parentB.genotype)}.png`;
    const genoA = getDisplayGenotype(res.parentA.genotype, res.mode);
    const genoB = getDisplayGenotype(res.parentB.genotype, res.mode);

    this.punnettParents.innerHTML = `
      <div class="parent-box">
        <img src="${imgA}" alt="${res.parentA.label}" />
        <div>
          <div style="font-weight:700;font-size:14px;">${res.parentA.label}</div>
          <div style="font-size:12.5px;color:var(--ink-soft);">Genotype: <strong>${genoA}</strong></div>
        </div>
      </div>
      <div class="cross-x">&times;</div>
      <div class="parent-box" style="justify-content:flex-end;text-align:right;">
        <div>
          <div style="font-weight:700;font-size:14px;">${res.parentB.label}</div>
          <div style="font-size:12.5px;color:var(--ink-soft);">Genotype: <strong>${genoB}</strong></div>
        </div>
        <img src="${imgB}" alt="${res.parentB.label}" />
      </div>
    `;

    // Punnett Grid
    const cols = res.gametesTop.length;
    this.punnettGrid.style.gridTemplateColumns = `56px repeat(${cols}, minmax(0, 1fr))`;
    this.punnettGrid.innerHTML = '';

    // Corner cell
    const corner = document.createElement('div');
    corner.className = 'punnett-header-cell';
    corner.textContent = '×';
    this.punnettGrid.appendChild(corner);

    // Top gametes
    for (const g of res.gametesTop) {
      const hCell = document.createElement('div');
      hCell.className = 'punnett-header-cell';
      hCell.textContent = g;
      this.punnettGrid.appendChild(hCell);
    }

    // Rows
    for (let r = 0; r < res.gametesLeft.length; r++) {
      const rowHead = document.createElement('div');
      rowHead.className = 'punnett-header-cell';
      rowHead.textContent = res.gametesLeft[r];
      this.punnettGrid.appendChild(rowHead);

      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const cell = res.cells[idx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `punnett-cell${cell.filled ? ' filled' : ''}${cell.filled && cell.isRecessiveReveal ? ' recessive-reveal' : ''}`;

        if (cell.filled) {
          btn.innerHTML = `
            <span class="cell-geno">${cell.displayGenotype}</span>
            <span class="cell-pheno">${cell.phenotypeLabel}</span>
          `;
        } else {
          btn.innerHTML = `<span style="font-size:18px;color:var(--wood-light);font-weight:700;">?</span>`;
        }

        btn.addEventListener('click', () => this.controller.fillPunnettCell(idx));
        this.punnettGrid.appendChild(btn);
      }
    }

    const filledCount = res.cells.filter((c) => c.filled).length;
    const allFilled = filledCount === res.cells.length;

    if (allFilled) {
      const breakdown = Object.entries(res.phenotypeCounts)
        .map(([k, v]) => `${v} ${k}`)
        .join(' • ');
      this.punnettRatioText.textContent = `${res.ratioString}  (${breakdown})`;

      const order = this.controller.getActiveOrder();
      if (doesCrossFulfillOrder(res, order)) {
        this.punnettOrderMatch.textContent = `✓ Matches Royal Order #${order.number}!`;
        this.punnettOrderMatch.style.color = '#2f7a44';
      } else {
        this.punnettOrderMatch.textContent = `Active Order needs: ${order.targetRatioLabel}`;
        this.punnettOrderMatch.style.color = '#8b572a';
      }
    } else {
      this.punnettRatioText.textContent = `${filledCount}/${res.cells.length} cells predicted`;
      this.punnettOrderMatch.textContent = 'Tap cells or Auto-Fill to calculate ratio';
      this.punnettOrderMatch.style.color = '#5c4534';
    }

    if (res.isTestCross) {
      this.punnettTestCrossNote.textContent = allFilled
        ? `Test-Cross Reveal: Mystery Tall Pea is ${res.revealedGenotype}!`
        : 'Test-Cross active: filling this grid reveals the hidden T? allele!';
    } else {
      this.punnettTestCrossNote.textContent = '';
    }

    this.btnConfirmCross.disabled = !allFilled;
  }

  private renderLedger(): void {
    this.ledgerDiscovered.innerHTML = '';
    for (const entry of this.controller.discoveredGenotypes) {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<h4>${entry}</h4><p>Cataloged in the Abbey Conservatory archive.</p>`;
      this.ledgerDiscovered.appendChild(card);
    }

    this.ledgerHistory.innerHTML = '';
    if (this.controller.pedigree.length === 0) {
      this.ledgerHistory.innerHTML = `<div class="ledger-entry">No crosses recorded yet. Pollinate two plants to begin your pedigree!</div>`;
    } else {
      for (const item of this.controller.pedigree) {
        const row = document.createElement('div');
        row.className = 'ledger-entry';
        row.innerHTML = `<strong>Gen ${item.generation}:</strong> ${item.summary} &rarr; <strong>${item.ratio}</strong>${
          item.note ? ` <span style="color:var(--terracotta);">(${item.note})</span>` : ''
        }`;
        this.ledgerHistory.appendChild(row);
      }
    }
  }

  private renderShop(): void {
    const u = this.controller.upgrades;
    const plotCost = u.extraPlotsLevel === 0 ? 50 : 95;
    const plotMax = u.extraPlotsLevel >= 2;

    this.shopUpgrades.innerHTML = '';

    const upgradeItems: Array<{
      title: string;
      desc: string;
      btnText: string;
      disabled: boolean;
      onClick: () => void;
    }> = [
      {
        title: `Extra Clay Plots (${this.controller.getUnlockedPlotCount()}/16)`,
        desc: 'Expand the wooden conservatory bench with 4 additional clay pot plots.',
        btnText: plotMax ? 'Maxed (16)' : `Buy (${plotCost} Coins)`,
        disabled: plotMax,
        onClick: () => this.controller.buyUpgrade('extra_plots'),
      },
      {
        title: 'Copper Auto-Waterer',
        desc: 'Gently mists your conservatory for +3 passive Coins every 8 seconds.',
        btnText: u.autoWaterer ? 'Installed' : 'Buy (65 Coins)',
        disabled: u.autoWaterer,
        onClick: () => this.controller.buyUpgrade('auto_waterer'),
      },
      {
        title: 'Golden Pollination Brush',
        desc: '+25% bonus Coins on Royal Orders and higher golden mutation bloom chance.',
        btnText: u.goldenBrush ? 'Equipped' : 'Buy (80 Coins)',
        disabled: u.goldenBrush,
        onClick: () => this.controller.buyUpgrade('golden_brush'),
      },
    ];

    for (const up of upgradeItems) {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<div><h4>${up.title}</h4><p>${up.desc}</p></div>`;
      const btn = document.createElement('button');
      btn.className = 'btn btn-gold';
      btn.textContent = up.btnText;
      btn.disabled = up.disabled;
      btn.addEventListener('click', up.onClick);
      card.appendChild(btn);
      this.shopUpgrades.appendChild(card);
    }

    this.shopSeeds.innerHTML = '';
    const seedOffers: Array<{
      title: string;
      desc: string;
      cost: number;
      kind: 'AaTt' | 'aatt' | 'Rr' | 'mystery';
    }> = [
      {
        title: 'Double Carrier Pea (AaTt ×2)',
        desc: 'Ideal for 3:1 monohybrid or 9:3:3:1 dihybrid crosses.',
        cost: 18,
        kind: 'AaTt',
      },
      {
        title: 'Dwarf Recessive Tester (aatt ×2)',
        desc: 'Essential homozygous recessive tester for test-crosses.',
        cost: 15,
        kind: 'aatt',
      },
      {
        title: 'Striped Snapdragon (Rr ×2)',
        desc: 'Incomplete dominance parent for 1:2:1 Crimson:Striped:Ivory blooms.',
        cost: 22,
        kind: 'Rr',
      },
      {
        title: 'Mystery Tall Pea (T?)',
        desc: 'Unknown tall pea specimen ready for a test-cross investigation.',
        cost: 20,
        kind: 'mystery',
      },
    ];

    for (const s of seedOffers) {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<div><h4>${s.title}</h4><p>${s.desc}</p></div>`;
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = `Buy (${s.cost} Coins)`;
      btn.addEventListener('click', () => this.controller.buySeedPacket(s.kind));
      card.appendChild(btn);
      this.shopSeeds.appendChild(card);
    }
  }
}
