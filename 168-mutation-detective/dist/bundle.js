(() => {
  // src/audio.ts
  var LabAudio = class {
    ctx = null;
    bgm = null;
    unlocked = false;
    muted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgm) {
        const audio = new Audio("assets/audio/lab_ambient.mp3");
        audio.loop = true;
        audio.volume = 0.24;
        audio.muted = this.muted;
        this.bgm = audio;
      }
      if (!this.unlocked) {
        this.unlocked = true;
        if (!this.muted && this.bgm) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.muted = mute;
        if (!mute && this.unlocked) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playTone(freq, duration, type = "sine", gainVal = 0.08, delay = 0, endFreq) {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    click() {
      this.playTone(680, 0.045, "triangle", 0.06, 0, 520);
    }
    scanCodon(index) {
      const baseFreq = 440 + index % 8 * 55;
      this.playTone(baseFreq, 0.065, "sine", 0.065, 0, baseFreq * 1.12);
    }
    editBase() {
      this.playTone(540, 0.055, "triangle", 0.07, 0, 740);
    }
    uvZap() {
      this.playTone(980, 0.14, "sawtooth", 0.05, 0, 260);
      this.playTone(620, 0.12, "triangle", 0.05, 0.04, 180);
    }
    correct() {
      this.playTone(523.25, 0.11, "triangle", 0.09, 0);
      this.playTone(659.25, 0.12, "triangle", 0.09, 0.07);
      this.playTone(783.99, 0.18, "sine", 0.1, 0.14);
    }
    wrong() {
      this.playTone(230, 0.15, "sawtooth", 0.075, 0, 170);
      this.playTone(175, 0.18, "sawtooth", 0.075, 0.09, 130);
    }
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, "triangle", 0.095, i * 0.085);
      });
    }
  };

  // src/genetics.ts
  var BASES = ["A", "T", "C", "G"];
  var AA_DEFS = {
    Met: { aa: "Met", full: "Methionine (START)", kind: "start", polarity: "hydrophobic" },
    STOP: { aa: "STOP", full: "Stop Codon", kind: "stop", polarity: "special" },
    Phe: { aa: "Phe", full: "Phenylalanine", kind: "normal", polarity: "hydrophobic" },
    Leu: { aa: "Leu", full: "Leucine", kind: "normal", polarity: "hydrophobic" },
    Ile: { aa: "Ile", full: "Isoleucine", kind: "normal", polarity: "hydrophobic" },
    Val: { aa: "Val", full: "Valine", kind: "normal", polarity: "hydrophobic" },
    Ser: { aa: "Ser", full: "Serine", kind: "normal", polarity: "polar" },
    Pro: { aa: "Pro", full: "Proline", kind: "normal", polarity: "special" },
    Thr: { aa: "Thr", full: "Threonine", kind: "normal", polarity: "polar" },
    Ala: { aa: "Ala", full: "Alanine", kind: "normal", polarity: "hydrophobic" },
    Tyr: { aa: "Tyr", full: "Tyrosine", kind: "normal", polarity: "polar" },
    His: { aa: "His", full: "Histidine", kind: "normal", polarity: "charged" },
    Gln: { aa: "Gln", full: "Glutamine", kind: "normal", polarity: "polar" },
    Asn: { aa: "Asn", full: "Asparagine", kind: "normal", polarity: "polar" },
    Lys: { aa: "Lys", full: "Lysine", kind: "normal", polarity: "charged" },
    Asp: { aa: "Asp", full: "Aspartic Acid", kind: "normal", polarity: "charged" },
    Glu: { aa: "Glu", full: "Glutamic Acid", kind: "normal", polarity: "charged" },
    Cys: { aa: "Cys", full: "Cysteine", kind: "normal", polarity: "special" },
    Trp: { aa: "Trp", full: "Tryptophan", kind: "normal", polarity: "hydrophobic" },
    Arg: { aa: "Arg", full: "Arginine", kind: "normal", polarity: "charged" },
    Gly: { aa: "Gly", full: "Glycine", kind: "normal", polarity: "special" }
  };
  var CODON_TO_AA = {
    TTT: "Phe",
    TTC: "Phe",
    TTA: "Leu",
    TTG: "Leu",
    CTT: "Leu",
    CTC: "Leu",
    CTA: "Leu",
    CTG: "Leu",
    ATT: "Ile",
    ATC: "Ile",
    ATA: "Ile",
    ATG: "Met",
    GTT: "Val",
    GTC: "Val",
    GTA: "Val",
    GTG: "Val",
    TCT: "Ser",
    TCC: "Ser",
    TCA: "Ser",
    TCG: "Ser",
    CCT: "Pro",
    CCC: "Pro",
    CCA: "Pro",
    CCG: "Pro",
    ACT: "Thr",
    ACC: "Thr",
    ACA: "Thr",
    ACG: "Thr",
    GCT: "Ala",
    GCC: "Ala",
    GCA: "Ala",
    GCG: "Ala",
    TAT: "Tyr",
    TAC: "Tyr",
    TAA: "STOP",
    TAG: "STOP",
    CAT: "His",
    CAC: "His",
    CAA: "Gln",
    CAG: "Gln",
    AAT: "Asn",
    AAC: "Asn",
    AAA: "Lys",
    AAG: "Lys",
    GAT: "Asp",
    GAC: "Asp",
    GAA: "Glu",
    GAG: "Glu",
    TGT: "Cys",
    TGC: "Cys",
    TGA: "STOP",
    TGG: "Trp",
    CGT: "Arg",
    CGC: "Arg",
    CGA: "Arg",
    CGG: "Arg",
    AGT: "Ser",
    AGC: "Ser",
    AGA: "Arg",
    AGG: "Arg",
    GGT: "Gly",
    GGC: "Gly",
    GGA: "Gly",
    GGG: "Gly"
  };
  function dnaToMrna(dna) {
    return dna.toUpperCase().replace(/T/g, "U");
  }
  function lookupCodon(triplet) {
    const dna = triplet.toUpperCase();
    const aaKey = CODON_TO_AA[dna];
    if (!aaKey) return null;
    const def = AA_DEFS[aaKey];
    return {
      dna,
      mrna: dnaToMrna(dna),
      aa: def.aa,
      full: def.full,
      kind: def.kind,
      polarity: def.polarity
    };
  }
  function getAllCodons() {
    return Object.keys(CODON_TO_AA).map((dna) => lookupCodon(dna));
  }
  function translateSequence(dnaRaw) {
    const dna = dnaRaw.toUpperCase().replace(/[^ATCG]/g, "");
    const codons = [];
    let hitStop = false;
    for (let i = 0; i < dna.length; i += 3) {
      const chunk = dna.slice(i, i + 3);
      const idx = Math.floor(i / 3);
      if (chunk.length < 3) {
        codons.push({
          index: idx,
          dna: chunk,
          mrna: dnaToMrna(chunk),
          aa: "---",
          full: "Incomplete triplet",
          kind: "incomplete",
          status: hitStop ? "truncated" : "frameshift",
          translated: false
        });
        continue;
      }
      const info = lookupCodon(chunk);
      const isStop = info.kind === "stop";
      const translated = !hitStop;
      codons.push({
        index: idx,
        dna: info.dna,
        mrna: info.mrna,
        aa: info.aa,
        full: info.full,
        kind: info.kind,
        status: hitStop ? "truncated" : isStop ? "stop" : "normal",
        translated
      });
      if (isStop) hitStop = true;
    }
    return codons;
  }
  function analyzeMutation(wildRaw, mutRaw, hintIndel) {
    const wildDna = wildRaw.toUpperCase().replace(/[^ATCG]/g, "");
    const mutDna = mutRaw.toUpperCase().replace(/[^ATCG]/g, "");
    const wildCodons = translateSequence(wildDna);
    const mutCodons = translateSequence(mutDna);
    const lengthDelta = mutDna.length - wildDna.length;
    let indelKind = hintIndel?.kind ?? (lengthDelta > 0 ? "insertion" : lengthDelta < 0 ? "deletion" : "none");
    let firstMutatedBase = -1;
    const minLen = Math.min(wildDna.length, mutDna.length);
    for (let i = 0; i < minLen; i++) {
      if (wildDna[i] !== mutDna[i]) {
        firstMutatedBase = i;
        break;
      }
    }
    if (firstMutatedBase === -1 && wildDna.length !== mutDna.length) {
      firstMutatedBase = minLen;
    }
    const indelPosition = indelKind !== "none" ? hintIndel?.position !== void 0 && hintIndel.position >= 0 ? hintIndel.position : Math.max(0, firstMutatedBase) : -1;
    const mutBaseDiffs = [];
    let subCount = 0;
    if (indelKind === "none") {
      for (let i = 0; i < mutDna.length; i++) {
        const same = i < wildDna.length && mutDna[i] === wildDna[i];
        if (!same) subCount++;
        mutBaseDiffs.push({
          index: i,
          base: mutDna[i],
          kind: same ? "match" : "sub"
        });
      }
    } else if (indelKind === "insertion") {
      const insPos = Math.min(mutDna.length - 1, Math.max(0, indelPosition));
      for (let i = 0; i < mutDna.length; i++) {
        if (i < insPos) {
          const same = i < wildDna.length && mutDna[i] === wildDna[i];
          if (!same) subCount++;
          mutBaseDiffs.push({ index: i, base: mutDna[i], kind: same ? "match" : "sub" });
        } else if (i === insPos) {
          mutBaseDiffs.push({ index: i, base: mutDna[i], kind: "ins" });
        } else {
          mutBaseDiffs.push({ index: i, base: mutDna[i], kind: "shift" });
        }
      }
    } else {
      const delPos = Math.min(mutDna.length, Math.max(0, indelPosition));
      for (let i = 0; i < mutDna.length; i++) {
        if (i < delPos) {
          const same = i < wildDna.length && mutDna[i] === wildDna[i];
          if (!same) subCount++;
          mutBaseDiffs.push({ index: i, base: mutDna[i], kind: same ? "match" : "sub" });
        } else {
          mutBaseDiffs.push({ index: i, base: mutDna[i], kind: "shift" });
        }
      }
    }
    const isExactWildtype = wildDna === mutDna;
    const isFrameshift = lengthDelta !== 0 && Math.abs(lengthDelta) % 3 !== 0;
    const shiftStartCodon = indelKind !== "none" ? Math.floor(Math.max(0, indelPosition) / 3) : -1;
    let hasNonsense = false;
    let hasMissense = false;
    let hasSilent = false;
    let stopCodonIdx = -1;
    let firstMissenseIdx = -1;
    let firstSilentIdx = -1;
    for (let i = 0; i < mutCodons.length; i++) {
      const mc = mutCodons[i];
      const wc = wildCodons[i];
      if (stopCodonIdx !== -1) {
        mc.status = "truncated";
        mc.translated = false;
        continue;
      }
      if (isFrameshift && i >= shiftStartCodon) {
        if (mc.kind === "stop") {
          mc.status = "stop";
          stopCodonIdx = i;
        } else {
          mc.status = "frameshift";
        }
        continue;
      }
      if (mc.kind === "incomplete") {
        mc.status = "frameshift";
        continue;
      }
      if (!wc) {
        mc.status = mc.kind === "stop" ? "stop" : "frameshift";
        if (mc.kind === "stop") stopCodonIdx = i;
        continue;
      }
      if (mc.dna === wc.dna) {
        mc.status = "normal";
      } else if (mc.kind === "stop" && wc.kind !== "stop") {
        mc.status = "stop";
        hasNonsense = true;
        stopCodonIdx = i;
      } else if (mc.aa !== wc.aa) {
        mc.status = "missense";
        hasMissense = true;
        if (firstMissenseIdx === -1) firstMissenseIdx = i;
      } else {
        mc.status = "silent";
        hasSilent = true;
        if (firstSilentIdx === -1) firstSilentIdx = i;
      }
    }
    let mutatedCodonCount = 0;
    for (let i = 0; i < Math.max(wildCodons.length, mutCodons.length); i++) {
      if (wildCodons[i]?.dna !== mutCodons[i]?.dna) {
        mutatedCodonCount++;
      }
    }
    let impact = "wildtype";
    let fluorescence = 100;
    let summaryTitle = "Wild-Type GFP Sequence";
    let summaryDetail = "Bioluminescent protein folds normally at 100% fluorescence.";
    if (!isExactWildtype) {
      if (isFrameshift) {
        impact = "frameshift";
        fluorescence = stopCodonIdx !== -1 && stopCodonIdx <= 3 ? 6 : 12;
        const indelWord = indelKind === "insertion" ? "Insertion (+1 base)" : "Deletion (-1 base)";
        summaryTitle = `Frameshift Mutation (${indelWord})`;
        summaryDetail = `Base ${indelPosition + 1} shifts every downstream reading frame from Codon #${shiftStartCodon + 1} onward${stopCodonIdx !== -1 ? ` (triggering a premature STOP at #${stopCodonIdx + 1})` : ""}, causing catastrophic protein misfolding.`;
      } else if (hasNonsense) {
        impact = "nonsense";
        const frac = stopCodonIdx / Math.max(1, wildCodons.length);
        fluorescence = Math.round(14 + frac * 28);
        const wc = wildCodons[stopCodonIdx];
        const mc = mutCodons[stopCodonIdx];
        summaryTitle = `Nonsense Mutation (Early STOP at Codon #${stopCodonIdx + 1})`;
        summaryDetail = `${wc?.dna ?? "---"} (${wc?.aa ?? "?"}) mutated to ${mc?.dna ?? "---"} (STOP), terminating translation early and truncating the GFP chain.`;
      } else if (hasMissense) {
        impact = "missense";
        fluorescence = Math.max(52, 78 - mutatedCodonCount * 6);
        const wc = wildCodons[firstMissenseIdx];
        const mc = mutCodons[firstMissenseIdx];
        summaryTitle = `Missense Mutation (Residue Swap at Codon #${firstMissenseIdx + 1})`;
        summaryDetail = `${wc?.dna} (${wc?.aa}) changed to ${mc?.dna} (${mc?.aa}), altering the protein's local structure and shifting jellyfish glow.`;
      } else {
        impact = "silent";
        fluorescence = 100;
        const idx = firstSilentIdx >= 0 ? firstSilentIdx : 0;
        const wc = wildCodons[idx];
        const mc = mutCodons[idx];
        summaryTitle = `Silent Mutation (Synonymous Codon #${idx + 1})`;
        summaryDetail = `${wc?.dna} changed to ${mc?.dna}, but both still code for ${mc?.aa}. The folded GFP protein and glow remain untouched!`;
      }
    }
    const mutationCount = subCount + (indelKind !== "none" ? Math.abs(lengthDelta) : 0);
    const isMultiMutation = mutationCount >= 2;
    const firstMutatedCodon = firstMutatedBase >= 0 ? Math.floor(firstMutatedBase / 3) : 0;
    return {
      wildDna,
      mutDna,
      wildCodons,
      mutCodons,
      mutBaseDiffs,
      impact,
      isExactWildtype,
      isMultiMutation,
      mutationCount,
      firstMutatedCodon,
      firstMutatedBase,
      indelKind,
      indelPosition,
      fluorescence,
      summaryTitle,
      summaryDetail
    };
  }
  var CAMPAIGN_CASES = [
    {
      id: "case-01",
      code: "GFP-01",
      title: "UV Wobble Glitch",
      cause: "Mild UV-B exposure during cell division",
      hint: "Compare Codon #3 (TAT vs TAC) \u2014 did the amino acid actually change?",
      wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
      mutDna: "ATGAGTTACGGTGTTCAGTGCTTT"
    },
    {
      id: "case-02",
      code: "GFP-02",
      title: "Chromophore Shift",
      cause: "Point substitution inside the Ser-Tyr-Gly glowing core",
      hint: "Look closely at Codon #3 \u2014 Tyrosine (Tyr) is replaced by another residue.",
      wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
      mutDna: "ATGAGTCATGGTGTTCAGTGCTTT"
    },
    {
      id: "case-03",
      code: "GFP-03",
      title: "Abrupt Signal Drop",
      cause: "High-energy UV ray struck Codon #3",
      hint: "Check what TAA translates to in the codon table!",
      wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
      mutDna: "ATGAGTTAAGGTGTTCAGTGCTTT"
    },
    {
      id: "case-04",
      code: "GFP-04",
      title: "Polymerase Stutter (+1)",
      cause: "DNA polymerase inserted an extra Guanine (G)",
      hint: "Notice the +G insertion at base 6 \u2014 every triplet downstream shifts!",
      wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
      mutDna: "ATGAGGTTATGGTGTTCAGTGCTTT",
      indelKind: "insertion",
      indelPosition: 5
    },
    {
      id: "case-05",
      code: "GFP-05",
      title: "Missing Base Slip (-1)",
      cause: "Replication slippage deleted a Thymine (T)",
      hint: "A single deleted base shifts all downstream codons into new amino acids.",
      wildDna: "ATGACTGGATACGTTCCGAAATGC",
      mutDna: "ATGACGGATACGTTCCGAAATGC",
      indelKind: "deletion",
      indelPosition: 5
    },
    {
      id: "case-06",
      code: "GFP-06",
      title: "Redundant Code Shield",
      cause: "Third-base wobble substitution in Leucine",
      hint: "Leucine has 6 different codons. Compare the amino acid strip!",
      wildDna: "ATGCTTGGCAGTTATGGTCCAGAA",
      mutDna: "ATGCTGGGCAGTTATGGTCCAGAA"
    },
    {
      id: "case-07",
      code: "GFP-07",
      title: "Helix Kink Anomaly",
      cause: "Copying error in the alpha-helix support scaffold",
      hint: "Proline (Pro) introduces a rigid kink in protein helices.",
      wildDna: "ATGGGTGAACTTTTCACTGGCGTT",
      mutDna: "ATGGGTGAACCTTTCACTGGCGTT"
    },
    {
      id: "case-08",
      code: "GFP-08",
      title: "Late-Stage Cutoff",
      cause: "Deamination glitch near the C-terminal tail",
      hint: "Even late in the sequence, turning Gln into STOP truncates the fold.",
      wildDna: "ATGTCTTACGGTGTGCAATGCTTC",
      mutDna: "ATGTCTTACGGTGTGTAATGCTTC"
    },
    {
      id: "case-09",
      code: "GFP-09",
      title: "Dual UV Strike [MULTI]",
      cause: "Two simultaneous UV hits \u2014 classify the dominant impact!",
      hint: "Codon #2 is silent, but check Codon #6 for a far more severe effect.",
      wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
      mutDna: "ATGAGCTATGGTGTTTAGTGCTTT",
      multiNote: "MULTI-MUTATION: Classify the most severe impact!"
    },
    {
      id: "case-10",
      code: "GFP-10",
      title: "Corrupted Sample [MULTI]",
      cause: "Point error + deletion \u2014 classify the dominant impact!",
      hint: "A substitution AND a base deletion occurred. Which breaks the whole reading frame?",
      wildDna: "ATGGGAAGTTATGGTGTGAAGTTC",
      mutDna: "ATGCGAAGTTTGGTGTGAAGTTC",
      indelKind: "deletion",
      indelPosition: 10,
      multiNote: "MULTI-MUTATION: Classify the most severe impact!"
    }
  ];
  var MOTIF_POOL = [
    "ATGAGTTATGGTGTTCAGTGCTTT",
    "ATGACTGGATACGTTCCGAAATGC",
    "ATGCTTGGCAGTTATGGTCCAGAA",
    "ATGGGTGAACTTTTCACTGGCGTT",
    "ATGTCTTACGGTGTGCAATGCTTC",
    "ATGGGAAGTTATGGTGTGAAGTTC",
    "ATGAGCTACGGAGTTCAGTGTTTC"
  ];
  var STOP_CODONS = ["TAA", "TAG", "TGA"];
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function generateEndlessCase(roundNum) {
    const wildDna = pickRandom(MOTIF_POOL);
    const targets = ["silent", "missense", "nonsense", "frameshift"];
    const chosenType = targets[(roundNum + Math.floor(Math.random() * 4)) % 4];
    const code = `RUN-${String(roundNum).padStart(2, "0")}`;
    const codonIndices = [1, 2, 3, 4, 5, 6];
    if (chosenType === "silent") {
      for (const cIdx2 of codonIndices.sort(() => Math.random() - 0.5)) {
        const orig2 = wildDna.slice(cIdx2 * 3, cIdx2 * 3 + 3);
        const origAA2 = CODON_TO_AA[orig2];
        const alts = Object.keys(CODON_TO_AA).filter(
          (k) => CODON_TO_AA[k] === origAA2 && k !== orig2
        );
        if (alts.length > 0) {
          const rep2 = pickRandom(alts);
          const mutDna2 = wildDna.slice(0, cIdx2 * 3) + rep2 + wildDna.slice(cIdx2 * 3 + 3);
          return {
            id: `run-${roundNum}`,
            code,
            title: "Live Sequencing Sample",
            cause: "Automated UV stress scan",
            hint: "Compare the amino acids carefully!",
            wildDna,
            mutDna: mutDna2
          };
        }
      }
    }
    if (chosenType === "nonsense") {
      for (const cIdx3 of [2, 3, 4, 5, 6].sort(() => Math.random() - 0.5)) {
        const orig2 = wildDna.slice(cIdx3 * 3, cIdx3 * 3 + 3);
        for (const stop of STOP_CODONS) {
          let diffs = 0;
          for (let b = 0; b < 3; b++) if (orig2[b] !== stop[b]) diffs++;
          if (diffs === 1) {
            const mutDna3 = wildDna.slice(0, cIdx3 * 3) + stop + wildDna.slice(cIdx3 * 3 + 3);
            return {
              id: `run-${roundNum}`,
              code,
              title: "Live Sequencing Sample",
              cause: "Acute UV nucleotide damage",
              hint: "Check for premature termination!",
              wildDna,
              mutDna: mutDna3
            };
          }
        }
      }
      const cIdx2 = 3;
      const mutDna2 = wildDna.slice(0, cIdx2 * 3) + "TAA" + wildDna.slice(cIdx2 * 3 + 3);
      return {
        id: `run-${roundNum}`,
        code,
        title: "Live Sequencing Sample",
        cause: "Acute UV nucleotide damage",
        hint: "Check for premature termination!",
        wildDna,
        mutDna: mutDna2
      };
    }
    if (chosenType === "frameshift") {
      const isIns = Math.random() < 0.5;
      const pos = 4 + Math.floor(Math.random() * 9);
      if (isIns) {
        const base = pickRandom(BASES);
        const mutDna2 = wildDna.slice(0, pos) + base + wildDna.slice(pos);
        return {
          id: `run-${roundNum}`,
          code,
          title: "Live Sequencing Sample",
          cause: "Replication polymerase insertion (+1)",
          hint: "Check sequence length and downstream codons!",
          wildDna,
          mutDna: mutDna2,
          indelKind: "insertion",
          indelPosition: pos
        };
      } else {
        const mutDna2 = wildDna.slice(0, pos) + wildDna.slice(pos + 1);
        return {
          id: `run-${roundNum}`,
          code,
          title: "Live Sequencing Sample",
          cause: "Replication strand slippage (-1)",
          hint: "Check sequence length and downstream codons!",
          wildDna,
          mutDna: mutDna2,
          indelKind: "deletion",
          indelPosition: pos
        };
      }
    }
    const cIdx = pickRandom(codonIndices);
    const orig = wildDna.slice(cIdx * 3, cIdx * 3 + 3);
    const origAA = CODON_TO_AA[orig];
    const candidates = [];
    for (let b = 0; b < 3; b++) {
      for (const base of BASES) {
        if (base === orig[b]) continue;
        const cand = orig.slice(0, b) + base + orig.slice(b + 1);
        const candAA = CODON_TO_AA[cand];
        if (candAA && candAA !== origAA && candAA !== "STOP") {
          candidates.push(cand);
        }
      }
    }
    const rep = candidates.length > 0 ? pickRandom(candidates) : "CAT";
    const mutDna = wildDna.slice(0, cIdx * 3) + rep + wildDna.slice(cIdx * 3 + 3);
    return {
      id: `run-${roundNum}`,
      code,
      title: "Live Sequencing Sample",
      cause: "Point substitution detected",
      hint: "Look for a single altered amino acid residue.",
      wildDna,
      mutDna
    };
  }
  var LAB_BADGES = [
    { id: "first_scan", title: "Codon Scout", desc: "Complete your first accurate diagnosis", tier: "bronze" },
    { id: "streak_5", title: "Streak Analyst", desc: "Reach a 5x diagnostic accuracy streak", tier: "silver" },
    { id: "frame_hunter", title: "Frame Tracker", desc: "Correctly diagnose a Frameshift indel", tier: "silver" },
    { id: "chromophore_saver", title: "GFP Restorer", desc: "Repair a broken sequence back to 100% glow", tier: "gold" },
    { id: "multi_master", title: "Multi-Mutant Pro", desc: "Solve a multi-mutation corrupted sample", tier: "gold" },
    { id: "speed_seq", title: "Chief Geneticist", desc: "Earn an S-Rank on Campaign or Time Trial", tier: "platinum" }
  ];
  function computeRank(accuracy, score) {
    if (accuracy >= 0.92 && score >= 1400) return "S";
    if (accuracy >= 0.8 && score >= 900) return "A";
    if (accuracy >= 0.65 && score >= 450) return "B";
    return "C";
  }

  // src/platform.ts
  var STORAGE_KEY = "mutation_detective_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestTimeTrialScore: 0,
    bestStreak: 0,
    casesCleared: 0,
    badges: [],
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    const mem = memoryFallback.get(key);
    if (mem) {
      try {
        return JSON.parse(mem);
      } catch {
        return null;
      }
    }
    return null;
  }
  function safeLocalSet(key, value) {
    const encoded = JSON.stringify(value);
    memoryFallback.set(key, encoded);
    try {
      window.localStorage.setItem(key, encoded);
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, badges: [] };
    }
    const obj = raw;
    const validBadges = [
      "first_scan",
      "streak_5",
      "frame_hunter",
      "multi_master",
      "speed_seq",
      "chromophore_saver"
    ];
    const badges = Array.isArray(obj.badges) ? obj.badges.filter(
      (b) => typeof b === "string" && validBadges.includes(b)
    ) : [];
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestTimeTrialScore: Number.isFinite(obj.bestTimeTrialScore) ? Math.max(0, Number(obj.bestTimeTrialScore)) : 0,
      bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
      casesCleared: Number.isFinite(obj.casesCleared) ? Math.max(0, Number(obj.casesCleared)) : 0,
      badges,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) return sanitizeSave(result);
      } catch {
      }
    }
    return sanitizeSave(safeLocalGet(STORAGE_KEY));
  }
  async function saveProgress(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(STORAGE_KEY, clean);
        return;
      } catch {
      }
    }
    safeLocalSet(STORAGE_KEY, clean);
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: sanitizeSave(getSave())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/proteinRenderer.ts
  var ProteinViewportRenderer = class {
    canvas;
    ctx;
    width = 640;
    height = 360;
    dpr = 1;
    time = 0;
    rotY = 0.35;
    rotX = 0.22;
    targetRotY = 0.35;
    targetRotX = 0.22;
    dragging = false;
    lastPointerX = 0;
    lastPointerY = 0;
    analysis = null;
    selectedCodon = -1;
    displayFluorescence = 100;
    zapFlash = 0;
    motes = [];
    onPointerDownBound;
    onPointerMoveBound;
    onPointerUpBound;
    constructor(canvas) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.1 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.015,
          vy: -8e-3 - Math.random() * 0.016,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.onPointerDownBound = (e) => {
        this.dragging = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      };
      this.onPointerMoveBound = (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        this.targetRotY += dx * 0.012;
        this.targetRotX = Math.max(-0.9, Math.min(0.9, this.targetRotX + dy * 0.01));
      };
      this.onPointerUpBound = () => {
        this.dragging = false;
      };
      this.canvas.addEventListener("pointerdown", this.onPointerDownBound);
      window.addEventListener("pointermove", this.onPointerMoveBound);
      window.addEventListener("pointerup", this.onPointerUpBound);
    }
    destroy() {
      this.canvas.removeEventListener("pointerdown", this.onPointerDownBound);
      window.removeEventListener("pointermove", this.onPointerMoveBound);
      window.removeEventListener("pointerup", this.onPointerUpBound);
    }
    resize(cssW, cssH) {
      if (cssW <= 0 || cssH <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.floor(cssW);
      this.height = Math.floor(cssH);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
    }
    setAnalysis(analysis, selectedCodon) {
      this.analysis = analysis;
      this.selectedCodon = selectedCodon;
    }
    setSelectedCodon(codonIndex) {
      this.selectedCodon = codonIndex;
    }
    triggerZap() {
      this.zapFlash = 1;
    }
    step(dt) {
      const safeDt = Math.min(0.05, Math.max(0, dt));
      this.time += safeDt;
      if (!this.dragging) {
        this.targetRotY += safeDt * 0.42;
      }
      this.rotY += (this.targetRotY - this.rotY) * Math.min(1, safeDt * 8);
      this.rotX += (this.targetRotX - this.rotX) * Math.min(1, safeDt * 8);
      const targetFluo = this.analysis ? this.analysis.fluorescence : 100;
      this.displayFluorescence += (targetFluo - this.displayFluorescence) * Math.min(1, safeDt * 5);
      if (this.zapFlash > 0) {
        this.zapFlash = Math.max(0, this.zapFlash - safeDt * 2.8);
      }
      for (const m of this.motes) {
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (w <= 0 || h <= 0) return;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      const bgGrad = ctx.createRadialGradient(w * 0.55, h * 0.45, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      bgGrad.addColorStop(0, "#12223d");
      bgGrad.addColorStop(0.55, "#0b1528");
      bgGrad.addColorStop(1, "#070d19");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.065)";
      ctx.lineWidth = 1;
      const step = 28;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      const impact = this.analysis?.impact ?? "wildtype";
      const fluo = this.displayFluorescence / 100;
      const moteColor = this.getGlowColor(impact, 0.55 * Math.max(0.2, fluo));
      for (const m of this.motes) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4 + m.phase);
        ctx.fillStyle = moteColor;
        ctx.globalAlpha = (0.18 + 0.45 * pulse) * Math.max(0.25, fluo);
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const jellyX = w * 0.24;
      const jellyY = h * 0.45;
      const jellyScale = Math.min(w * 0.22, h * 0.34);
      const proteinX = w * 0.66;
      const proteinY = h * 0.47;
      const proteinScale = Math.min(w * 0.28, h * 0.36);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(w * 0.44, 24);
      ctx.lineTo(w * 0.44, h - 36);
      ctx.stroke();
      ctx.setLineDash([]);
      this.drawJellyfish(ctx, jellyX, jellyY, jellyScale, impact, fluo);
      this.drawProtein3D(ctx, proteinX, proteinY, proteinScale, impact);
      this.drawTelemetryStrip(ctx, w, h, impact, fluo);
      if (this.zapFlash > 0) {
        ctx.fillStyle = `rgba(192, 132, 252, ${this.zapFlash * 0.32})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }
    getGlowColor(impact, alpha) {
      switch (impact) {
        case "wildtype":
        case "silent":
          return `rgba(45, 212, 191, ${alpha})`;
        // Bright cyan/emerald GFP
        case "missense":
          return `rgba(251, 191, 36, ${alpha})`;
        // Shifted amber/gold
        case "nonsense":
          return `rgba(148, 163, 184, ${alpha})`;
        // Dimmed slate-blue
        case "frameshift":
          return `rgba(251, 113, 133, ${alpha})`;
      }
    }
    drawJellyfish(ctx, cx, cy, radius, impact, fluo) {
      const t = this.time;
      const bob = Math.sin(t * 2.1) * (radius * 0.08);
      const contract = Math.sin(t * 2.1 - 0.6) * 0.08;
      const rx = radius * (0.76 + contract);
      const ry = radius * (0.58 - contract * 0.6);
      const y = cy + bob - radius * 0.12;
      let flicker = 1;
      if (impact === "nonsense") {
        flicker = 0.55 + 0.45 * Math.sin(t * 14) * Math.cos(t * 5.3);
      } else if (impact === "frameshift") {
        flicker = Math.sin(t * 22) > 0.65 ? 0.85 : 0.16;
      }
      const glowStrength = Math.max(0.08, fluo * flicker);
      const aura = ctx.createRadialGradient(cx, y, rx * 0.1, cx, y, radius * 1.45);
      if (impact === "wildtype" || impact === "silent") {
        aura.addColorStop(0, `rgba(52, 211, 153, ${0.42 * glowStrength})`);
        aura.addColorStop(0.5, `rgba(34, 211, 238, ${0.18 * glowStrength})`);
        aura.addColorStop(1, "rgba(11, 18, 32, 0)");
      } else if (impact === "missense") {
        aura.addColorStop(0, `rgba(251, 191, 36, ${0.36 * glowStrength})`);
        aura.addColorStop(0.5, `rgba(244, 114, 182, ${0.16 * glowStrength})`);
        aura.addColorStop(1, "rgba(11, 18, 32, 0)");
      } else if (impact === "nonsense") {
        aura.addColorStop(0, `rgba(125, 211, 252, ${0.22 * glowStrength})`);
        aura.addColorStop(1, "rgba(11, 18, 32, 0)");
      } else {
        aura.addColorStop(0, `rgba(251, 113, 133, ${0.25 * glowStrength})`);
        aura.addColorStop(1, "rgba(11, 18, 32, 0)");
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, y, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();
      const tentacleCount = 7;
      for (let i = 0; i < tentacleCount; i++) {
        const norm = i / (tentacleCount - 1) * 2 - 1;
        const startX = cx + norm * rx * 0.72;
        const startY = y + ry * 0.35;
        const len = radius * (0.95 + (1 - Math.abs(norm)) * 0.42);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        for (let s = 1; s <= 6; s++) {
          const p = s / 6;
          const sway = Math.sin(t * 2.8 - p * 3.4 + i * 0.9) * (radius * 0.13 * p) + (impact === "frameshift" ? Math.sin(t * 17 + i * 3) * 3 : 0);
          ctx.lineTo(startX + sway, startY + len * p);
        }
        ctx.strokeStyle = this.getGlowColor(impact, (0.28 + 0.45 * glowStrength) * (1 - Math.abs(norm) * 0.3));
        ctx.lineWidth = i === 3 ? 2.4 : 1.5;
        ctx.stroke();
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - rx, y + ry * 0.36);
      ctx.bezierCurveTo(
        cx - rx * 1.05,
        y - ry * 1.08,
        cx + rx * 1.05,
        y - ry * 1.08,
        cx + rx,
        y + ry * 0.36
      );
      ctx.quadraticCurveTo(cx, y + ry * 0.62, cx - rx, y + ry * 0.36);
      ctx.closePath();
      const bellGrad = ctx.createLinearGradient(cx, y - ry, cx, y + ry * 0.5);
      if (impact === "wildtype" || impact === "silent") {
        bellGrad.addColorStop(0, `rgba(110, 231, 183, ${0.72 * glowStrength + 0.15})`);
        bellGrad.addColorStop(0.55, `rgba(34, 211, 238, ${0.42 * glowStrength + 0.12})`);
        bellGrad.addColorStop(1, `rgba(14, 116, 144, ${0.22 * glowStrength + 0.08})`);
      } else if (impact === "missense") {
        bellGrad.addColorStop(0, `rgba(253, 224, 71, ${0.65 * glowStrength + 0.15})`);
        bellGrad.addColorStop(0.55, `rgba(244, 114, 182, ${0.38 * glowStrength + 0.12})`);
        bellGrad.addColorStop(1, `rgba(131, 24, 67, ${0.2 * glowStrength + 0.08})`);
      } else if (impact === "nonsense") {
        bellGrad.addColorStop(0, `rgba(148, 163, 184, ${0.45 * glowStrength + 0.15})`);
        bellGrad.addColorStop(1, `rgba(30, 41, 59, 0.25)`);
      } else {
        bellGrad.addColorStop(0, `rgba(251, 113, 133, ${0.45 * glowStrength + 0.14})`);
        bellGrad.addColorStop(1, `rgba(51, 20, 32, 0.28)`);
      }
      ctx.fillStyle = bellGrad;
      ctx.fill();
      ctx.strokeStyle = this.getGlowColor(impact, 0.5 + 0.5 * glowStrength);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.moveTo(cx, y - ry * 0.65);
        ctx.quadraticCurveTo(cx + r * rx * 0.32, y - ry * 0.1, cx + r * rx * 0.38, y + ry * 0.42);
        ctx.strokeStyle = this.getGlowColor(impact, 0.2 + 0.45 * glowStrength);
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, y - ry * 0.14, rx * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = this.getGlowColor(impact, 0.22 + 0.62 * glowStrength);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#94a3b8";
      ctx.font = this.width < 410 ? '700 9px "SpaceMono", monospace' : '700 10px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(this.width < 410 ? "A. VICTORIA" : "SPECIMEN: A. VICTORIA", cx, 18);
    }
    drawProtein3D(ctx, cx, cy, scale, impact) {
      const codons = this.analysis?.mutCodons ?? [];
      const count = Math.max(1, codons.length);
      const rawPoints = [];
      for (let i = 0; i < count; i++) {
        const c = codons[i];
        const u = count > 1 ? i / (count - 1) - 0.5 : 0;
        const angle = i * 1.18;
        let x = Math.cos(angle) * 0.62;
        let y = u * 1.45;
        let z = Math.sin(angle) * 0.62;
        if (c?.status === "missense") {
          x += Math.cos(angle) * 0.28;
          z += Math.sin(angle) * 0.28;
        } else if (c?.status === "frameshift") {
          const chaos = Math.sin(i * 4.7 + 1.1) * 0.58;
          const jitter = Math.sin(this.time * 6 + i * 2.3) * 0.06;
          x = Math.cos(i * 2.3) * 0.85 + chaos * 0.45 + jitter;
          y = u * 0.72 + Math.cos(i * 3.1) * 0.48;
          z = Math.sin(i * 2.7) * 0.85 - chaos * 0.35;
        } else if (c?.status === "truncated") {
          x += Math.cos(angle) * 0.38;
          y += 0.22 + Math.sin(this.time * 2 + i) * 0.05;
        }
        rawPoints.push({ x, y, z });
      }
      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      const cosX = Math.cos(this.rotX);
      const sinX = Math.sin(this.rotX);
      const nodes = rawPoints.map((pt, i) => {
        const rx = pt.x * cosY - pt.z * sinY;
        const rz1 = pt.x * sinY + pt.z * cosY;
        const ry = pt.y * cosX - rz1 * sinX;
        const rz = pt.y * sinX + rz1 * cosX;
        const camDist = 3.2;
        const persp = camDist / (camDist - rz);
        const c = codons[i];
        return {
          index: i,
          aa: c?.aa ?? "Met",
          status: c?.status ?? "normal",
          translated: c?.translated ?? true,
          pos: { x: rx, y: ry, z: rz },
          screenX: cx + rx * scale * persp,
          screenY: cy + ry * scale * persp,
          scale: persp,
          depth: rz
        };
      });
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        if (!a.translated || !b.translated || a.status === "stop") {
          ctx.save();
          ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
          ctx.setLineDash([3, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a.screenX, a.screenY);
          ctx.lineTo(b.screenX, b.screenY);
          ctx.stroke();
          ctx.restore();
          continue;
        }
        const avgScale = (a.scale + b.scale) * 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        ctx.lineWidth = Math.max(2.5, 5.5 * avgScale);
        ctx.lineCap = "round";
        if (b.status === "frameshift" || a.status === "frameshift") {
          ctx.strokeStyle = "rgba(251, 113, 133, 0.72)";
        } else if (b.status === "missense" || a.status === "missense") {
          ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
        } else {
          ctx.strokeStyle = "rgba(45, 212, 191, 0.62)";
        }
        ctx.stroke();
        ctx.restore();
      }
      if (impact === "wildtype" || impact === "silent" || impact === "missense") {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        for (let i = 0; i < nodes.length - 3; i++) {
          const a = nodes[i];
          const b = nodes[i + 3];
          if (!a.translated || !b.translated) continue;
          ctx.beginPath();
          ctx.moveTo(a.screenX, a.screenY);
          ctx.lineTo(b.screenX, b.screenY);
          ctx.stroke();
        }
        ctx.restore();
      }
      const sorted = [...nodes].sort((a, b) => a.depth - b.depth);
      for (const n of sorted) {
        const r = Math.max(9, 14.5 * n.scale);
        const isSelected = n.index === this.selectedCodon;
        ctx.save();
        if (!n.translated) {
          ctx.globalAlpha = 0.28;
        }
        const palette = this.getNodePalette(n.status);
        if (isSelected) {
          const pulseR = r + 5 + Math.sin(this.time * 7) * 2;
          ctx.beginPath();
          ctx.arc(n.screenX, n.screenY, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        const grad = ctx.createRadialGradient(
          n.screenX - r * 0.32,
          n.screenY - r * 0.32,
          r * 0.12,
          n.screenX,
          n.screenY,
          r
        );
        grad.addColorStop(0, palette.hi);
        grad.addColorStop(0.65, palette.mid);
        grad.addColorStop(1, palette.lo);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.screenX, n.screenY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = isSelected ? 2 : 1.2;
        ctx.stroke();
        ctx.fillStyle = "#07101f";
        ctx.font = `700 ${Math.max(8, Math.round(9.5 * n.scale))}px "SpaceMono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.status === "stop" ? "STOP" : n.aa, n.screenX, n.screenY + 0.5);
        ctx.restore();
      }
      ctx.fillStyle = "#94a3b8";
      ctx.font = this.width < 410 ? '700 9px "SpaceMono", monospace' : '700 10px "SpaceMono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(
        this.width < 410 ? "3D PROTEIN FOLD" : "LIVE 3D PROTEIN FOLD (DRAG TO ORBIT)",
        cx,
        18
      );
    }
    getNodePalette(status) {
      switch (status) {
        case "normal":
          return { hi: "#a7f3d0", mid: "#2dd4bf", lo: "#0f766e", stroke: "#5eead4" };
        case "silent":
          return { hi: "#bae6fd", mid: "#38bdf8", lo: "#0369a1", stroke: "#7dd3fc" };
        case "missense":
          return { hi: "#fef08a", mid: "#f59e0b", lo: "#b45309", stroke: "#fde047" };
        case "stop":
          return { hi: "#fecdd3", mid: "#f43f5e", lo: "#9f1239", stroke: "#fda4af" };
        case "frameshift":
          return { hi: "#fed7aa", mid: "#fb7185", lo: "#9f1239", stroke: "#fda4af" };
        case "truncated":
          return { hi: "#cbd5e1", mid: "#64748b", lo: "#334155", stroke: "#94a3b8" };
      }
    }
    drawTelemetryStrip(ctx, w, h, impact, fluo) {
      const stripY = h - 24;
      ctx.fillStyle = "rgba(7, 13, 25, 0.72)";
      ctx.fillRect(0, stripY - 6, w, 30);
      const waveX = w * 0.48;
      const waveW = w * 0.48;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const p = i / 40;
        const x = waveX + p * waveW;
        let amp = 7 * fluo;
        let freq = 8;
        if (impact === "frameshift") {
          amp = 6;
          freq = 24;
        } else if (impact === "nonsense") {
          amp = 3.5;
          freq = 14;
        }
        const y = stripY + 8 + Math.sin(p * freq + this.time * 4.5) * amp * (impact === "frameshift" ? Math.cos(p * 19 - this.time * 9) : 1);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = this.getGlowColor(impact, 0.85);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const pct = Math.round(this.displayFluorescence);
      ctx.fillText(`BIOLUMINESCENCE: ${pct}%`, 12, stripY + 8);
    }
  };

  // src/main.ts
  var MutationDetectiveApp = class {
    audio = new LabAudio(false);
    renderer;
    save = { ...DEFAULT_SAVE, badges: [] };
    screen = "title";
    mode = "campaign";
    paused = false;
    caseIndex = 0;
    roundCount = 0;
    currentCase = CAMPAIGN_CASES[0];
    analysis;
    score = 0;
    lives = 3;
    streak = 0;
    bestRunStreak = 0;
    correctCount = 0;
    totalAttempts = 0;
    timeLeft = 90;
    caseElapsed = 0;
    answeredCurrent = false;
    selectedCodon = 2;
    selectedBase = 6;
    repairPuzzleActive = false;
    rafId = 0;
    lastTimestamp = 0;
    // DOM references
    canvas;
    wildStripEl;
    mutStripEl;
    caseCodeEl;
    caseTitleEl;
    caseCauseEl;
    wildLenEl;
    mutLenEl;
    inspectorReadoutEl;
    actionDeckEl;
    feedbackBarEl;
    feedbackTitleEl;
    feedbackDetailEl;
    btnNextEl;
    sandboxToolsEl;
    sbBaseNumEl;
    vfStatusEl;
    vfChainLenEl;
    vfDescEl;
    hudProgressLabelEl;
    hudProgressEl;
    hudScoreEl;
    hudStreakEl;
    btnMuteEl;
    titleOverlayEl;
    reportOverlayEl;
    codonModalEl;
    badgesModalEl;
    statusDotEl;
    constructor() {
      this.canvas = document.getElementById("protein-canvas");
      this.wildStripEl = document.getElementById("wild-strip");
      this.mutStripEl = document.getElementById("mut-strip");
      this.caseCodeEl = document.getElementById("case-code");
      this.caseTitleEl = document.getElementById("case-title");
      this.caseCauseEl = document.getElementById("case-cause");
      this.wildLenEl = document.getElementById("wild-len");
      this.mutLenEl = document.getElementById("mut-len");
      this.inspectorReadoutEl = document.getElementById("inspector-readout");
      this.actionDeckEl = document.getElementById("action-deck");
      this.feedbackBarEl = document.getElementById("feedback-bar");
      this.feedbackTitleEl = document.getElementById("feedback-title");
      this.feedbackDetailEl = document.getElementById("feedback-detail");
      this.btnNextEl = document.getElementById("btn-next");
      this.sandboxToolsEl = document.getElementById("sandbox-tools");
      this.sbBaseNumEl = document.getElementById("sb-base-num");
      this.vfStatusEl = document.getElementById("vf-status");
      this.vfChainLenEl = document.getElementById("vf-chain-len");
      this.vfDescEl = document.getElementById("vf-desc");
      this.hudProgressLabelEl = document.getElementById("hud-progress-label");
      this.hudProgressEl = document.getElementById("hud-progress");
      this.hudScoreEl = document.getElementById("hud-score");
      this.hudStreakEl = document.getElementById("hud-streak");
      this.btnMuteEl = document.getElementById("btn-mute");
      this.titleOverlayEl = document.getElementById("title-overlay");
      this.reportOverlayEl = document.getElementById("report-overlay");
      this.codonModalEl = document.getElementById("codon-modal");
      this.badgesModalEl = document.getElementById("badges-modal");
      this.statusDotEl = document.getElementById("status-dot");
      this.renderer = new ProteinViewportRenderer(this.canvas);
      this.analysis = analyzeMutation(this.currentCase.wildDna, this.currentCase.mutDna);
      this.bindEvents();
      this.buildCodonChart();
      this.renderBadgesModal();
      this.loadCase(CAMPAIGN_CASES[0]);
      this.handleResize();
      this.registerGlobalHandle();
      loadSaveData().then((loaded) => {
        this.save = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateMuteButton();
        this.renderBadgesModal();
      });
      registerAutoSave(() => this.save);
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    bindEvents() {
      const unlockOnce = () => {
        this.audio.unlock();
      };
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      window.addEventListener("resize", () => this.handleResize());
      document.getElementById("btn-start-campaign").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.startMode("campaign");
      });
      document.getElementById("btn-start-timetrial").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.startMode("timetrial");
      });
      document.getElementById("btn-start-sandbox").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.startMode("sandbox");
      });
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.click();
          const m = btn.dataset.mode;
          if (m) this.startMode(m);
        });
      });
      document.querySelectorAll(".diag-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const guess = btn.dataset.guess;
          if (guess) this.submitDiagnosis(guess);
        });
      });
      this.btnNextEl.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.advanceCase();
      });
      document.querySelectorAll("[data-swap]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const base = btn.dataset.swap;
          if (base) this.sandboxSwapBase(base);
        });
      });
      document.getElementById("sb-insert").addEventListener("click", () => {
        this.audio.unlock();
        this.sandboxInsertBase();
      });
      document.getElementById("sb-delete").addEventListener("click", () => {
        this.audio.unlock();
        this.sandboxDeleteBase();
      });
      document.getElementById("sb-uv").addEventListener("click", () => {
        this.audio.unlock();
        this.sandboxUvZap();
      });
      document.getElementById("sb-broken").addEventListener("click", () => {
        this.audio.unlock();
        this.sandboxLoadRepairPuzzle();
      });
      document.getElementById("sb-reset").addEventListener("click", () => {
        this.audio.unlock();
        this.sandboxResetWild();
      });
      document.getElementById("btn-codon-chart").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.toggleModal(this.codonModalEl);
      });
      document.getElementById("btn-close-codon").addEventListener("click", () => {
        this.audio.click();
        this.codonModalEl.classList.add("hidden");
      });
      document.getElementById("btn-badges").addEventListener("click", () => {
        this.audio.unlock();
        this.audio.click();
        this.renderBadgesModal();
        this.toggleModal(this.badgesModalEl);
      });
      document.getElementById("btn-close-badges").addEventListener("click", () => {
        this.audio.click();
        this.badgesModalEl.classList.add("hidden");
      });
      this.btnMuteEl.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.updateMuteButton();
        saveProgress(this.save);
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.audio.click();
        this.startMode(this.mode === "sandbox" ? "campaign" : this.mode);
      });
      document.getElementById("btn-go-timetrial").addEventListener("click", () => {
        this.audio.click();
        this.startMode("timetrial");
      });
      document.getElementById("btn-go-sandbox").addEventListener("click", () => {
        this.audio.click();
        this.startMode("sandbox");
      });
      [this.codonModalEl, this.badgesModalEl].forEach((modal) => {
        modal.addEventListener("click", (e) => {
          if (e.target === modal) modal.classList.add("hidden");
        });
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          this.codonModalEl.classList.add("hidden");
          this.badgesModalEl.classList.add("hidden");
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startMode("campaign");
          return;
        }
        if (e.key.toLowerCase() === "c") {
          this.toggleModal(this.codonModalEl);
          return;
        }
        if (e.key.toLowerCase() === "m") {
          const muted = this.audio.toggleMute();
          this.save.muted = muted;
          this.updateMuteButton();
          return;
        }
        if (this.screen !== "playing") return;
        if (this.mode !== "sandbox") {
          if (!this.answeredCurrent) {
            if (e.key === "1") this.submitDiagnosis("silent");
            else if (e.key === "2") this.submitDiagnosis("missense");
            else if (e.key === "3") this.submitDiagnosis("nonsense");
            else if (e.key === "4") this.submitDiagnosis("frameshift");
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.advanceCase();
          }
        }
      });
    }
    toggleModal(modal) {
      const isHidden = modal.classList.contains("hidden");
      this.codonModalEl.classList.add("hidden");
      this.badgesModalEl.classList.add("hidden");
      if (isHidden) {
        modal.classList.remove("hidden");
        if (modal === this.codonModalEl) this.highlightCodonChartSelection();
      }
    }
    updateMuteButton() {
      this.btnMuteEl.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    startMode(mode) {
      this.mode = mode;
      this.screen = "playing";
      document.getElementById("app")?.classList.remove("on-title");
      this.titleOverlayEl.classList.add("hidden");
      this.reportOverlayEl.classList.add("hidden");
      this.codonModalEl.classList.add("hidden");
      this.badgesModalEl.classList.add("hidden");
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === mode);
      });
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestRunStreak = 0;
      this.correctCount = 0;
      this.totalAttempts = 0;
      this.caseIndex = 0;
      this.roundCount = 1;
      this.timeLeft = 90;
      this.caseElapsed = 0;
      this.answeredCurrent = false;
      this.repairPuzzleActive = false;
      if (mode === "campaign") {
        this.actionDeckEl.classList.remove("hidden");
        this.sandboxToolsEl.classList.remove("visible");
        this.loadCase(CAMPAIGN_CASES[0]);
      } else if (mode === "timetrial") {
        this.actionDeckEl.classList.remove("hidden");
        this.sandboxToolsEl.classList.remove("visible");
        this.loadCase(generateEndlessCase(1));
      } else {
        this.actionDeckEl.classList.add("hidden");
        this.feedbackBarEl.classList.remove("visible");
        this.sandboxToolsEl.classList.add("visible");
        this.loadCase({
          id: "sandbox",
          code: "LAB-SBX",
          title: "Interactive DNA Workbench",
          cause: "Click any base below to swap, insert (+), or delete (-)",
          hint: "Watch the 3D protein fold & jellyfish glow respond in real time!",
          wildDna: "ATGAGTTATGGTGTTCAGTGCTTT",
          mutDna: "ATGAGTTATGGTGTTCAGTGCTTT"
        });
      }
      this.updateHud();
      this.syncGlobalState();
    }
    loadCase(sample) {
      this.currentCase = { ...sample };
      this.answeredCurrent = false;
      this.caseElapsed = 0;
      this.feedbackBarEl.classList.remove("visible", "wrong");
      this.analysis = analyzeMutation(this.currentCase.wildDna, this.currentCase.mutDna, {
        kind: this.currentCase.indelKind,
        position: this.currentCase.indelPosition
      });
      this.selectedCodon = Math.max(0, this.analysis.firstMutatedCodon);
      this.selectedBase = Math.max(0, this.analysis.firstMutatedBase >= 0 ? this.analysis.firstMutatedBase : 6);
      this.caseCodeEl.textContent = this.currentCase.code;
      this.caseCodeEl.classList.toggle("multi", Boolean(this.currentCase.multiNote));
      this.caseTitleEl.textContent = this.currentCase.title;
      this.caseCauseEl.textContent = this.currentCase.multiNote ?? this.currentCase.cause;
      document.querySelectorAll(".diag-btn").forEach((b) => {
        b.disabled = false;
      });
      this.renderSequenceStrips();
      this.updateInspector();
      this.updateViewportFooter();
      this.renderer.setAnalysis(this.analysis, this.selectedCodon);
      this.updateHud();
      this.syncGlobalState();
    }
    renderSequenceStrips() {
      const a = this.analysis;
      this.wildLenEl.textContent = `${a.wildDna.length} nt \xB7 ${a.wildCodons.length} codons`;
      this.mutLenEl.textContent = `${a.mutDna.length} nt \xB7 ${a.mutCodons.length} codons`;
      this.wildStripEl.innerHTML = "";
      this.wildStripEl.classList.toggle("nine", a.wildCodons.length >= 9);
      a.wildCodons.forEach((c, idx) => {
        const box = document.createElement("div");
        box.className = `codon-box${idx === this.selectedCodon ? " selected" : ""}`;
        box.innerHTML = `
        <span class="codon-idx">#${idx + 1}</span>
        <div class="bases-triplet">
          ${c.dna.split("").map((b) => `<span class="base-cell">${b}</span>`).join("")}
        </div>
        <span class="aa-pill">${c.aa}</span>
      `;
        box.addEventListener("click", () => this.selectCodon(idx));
        this.wildStripEl.appendChild(box);
      });
      this.mutStripEl.innerHTML = "";
      this.mutStripEl.classList.toggle("nine", a.mutCodons.length >= 9);
      const isSandbox = this.mode === "sandbox";
      a.mutCodons.forEach((c, idx) => {
        const box = document.createElement("div");
        const statusCls = c.status !== "normal" ? ` status-${c.status}` : "";
        box.className = `codon-box${statusCls}${idx === this.selectedCodon ? " selected" : ""}`;
        const idxSpan = document.createElement("span");
        idxSpan.className = "codon-idx";
        idxSpan.textContent = `#${idx + 1}`;
        box.appendChild(idxSpan);
        const tripletDiv = document.createElement("div");
        tripletDiv.className = "bases-triplet";
        for (let b = 0; b < c.dna.length; b++) {
          const globalBaseIdx = idx * 3 + b;
          const diffCell = a.mutBaseDiffs[globalBaseIdx];
          const span = document.createElement("span");
          let cls = "base-cell";
          if (diffCell?.kind === "sub") cls += " diff-sub";
          else if (diffCell?.kind === "ins") cls += " diff-ins";
          else if (diffCell?.kind === "shift") cls += " diff-shift";
          if (isSandbox) {
            cls += " editable";
            if (globalBaseIdx === this.selectedBase) cls += " active-base";
          }
          span.className = cls;
          span.textContent = diffCell?.kind === "ins" ? `+${c.dna[b]}` : c.dna[b];
          if (isSandbox) {
            span.addEventListener("click", (e) => {
              e.stopPropagation();
              this.selectedBase = globalBaseIdx;
              this.selectedCodon = idx;
              this.audio.scanCodon(idx);
              this.renderSequenceStrips();
              this.updateInspector();
              this.renderer.setSelectedCodon(idx);
            });
          }
          tripletDiv.appendChild(span);
        }
        box.appendChild(tripletDiv);
        const aaSpan = document.createElement("span");
        aaSpan.className = "aa-pill";
        aaSpan.textContent = c.aa;
        box.appendChild(aaSpan);
        box.addEventListener("click", () => this.selectCodon(idx));
        this.mutStripEl.appendChild(box);
      });
      this.sbBaseNumEl.textContent = String(this.selectedBase + 1);
    }
    selectCodon(idx) {
      this.selectedCodon = idx;
      this.selectedBase = Math.min(this.analysis.mutDna.length - 1, idx * 3);
      this.audio.scanCodon(idx);
      this.renderSequenceStrips();
      this.updateInspector();
      this.renderer.setSelectedCodon(idx);
      this.syncGlobalState();
    }
    updateInspector() {
      const idx = this.selectedCodon;
      const wc = this.analysis.wildCodons[idx];
      const mc = this.analysis.mutCodons[idx];
      if (!wc && !mc) return;
      const wStr = wc ? `${wc.dna}/${wc.mrna} (${wc.aa})` : "---";
      const mStr = mc ? `${mc.dna}/${mc.mrna} (${mc.aa})` : "---";
      this.inspectorReadoutEl.textContent = `CODON #${idx + 1}: ${wStr} \u2192 ${mStr}`;
    }
    updateViewportFooter() {
      const a = this.analysis;
      const translatedCount = a.mutCodons.filter((c) => c.translated && c.kind !== "stop").length;
      this.vfChainLenEl.textContent = `${translatedCount} AA \xB7 ${a.fluorescence}% GLOW`;
      if (this.mode === "sandbox" || this.answeredCurrent) {
        this.vfStatusEl.textContent = a.summaryTitle.toUpperCase();
        this.vfDescEl.textContent = a.summaryDetail;
        if (a.impact === "wildtype" || a.impact === "silent") {
          this.vfStatusEl.style.color = "var(--emerald)";
          this.statusDotEl.style.background = "var(--emerald)";
        } else if (a.impact === "missense") {
          this.vfStatusEl.style.color = "var(--amber)";
          this.statusDotEl.style.background = "var(--amber)";
        } else if (a.impact === "nonsense") {
          this.vfStatusEl.style.color = "var(--magenta)";
          this.statusDotEl.style.background = "var(--magenta)";
        } else {
          this.vfStatusEl.style.color = "var(--coral)";
          this.statusDotEl.style.background = "var(--coral)";
        }
      } else {
        this.vfStatusEl.textContent = "LIVE PROTEIN FOLDING DIAGNOSTIC";
        this.vfStatusEl.style.color = "var(--cyan)";
        this.vfDescEl.textContent = this.currentCase.hint;
        this.statusDotEl.style.background = "var(--cyan)";
      }
    }
    submitDiagnosis(guess) {
      if (this.answeredCurrent || this.mode === "sandbox") return;
      this.answeredCurrent = true;
      this.totalAttempts++;
      const actual = this.analysis.impact === "wildtype" ? "silent" : this.analysis.impact;
      const isCorrect = guess === actual;
      document.querySelectorAll(".diag-btn").forEach((b) => {
        b.disabled = true;
      });
      if (isCorrect) {
        this.correctCount++;
        this.streak++;
        this.bestRunStreak = Math.max(this.bestRunStreak, this.streak);
        const speedBonus = Math.max(0, Math.round((15 - this.caseElapsed) * 8));
        const streakBonus = this.streak * 25;
        const gained = 150 + speedBonus + streakBonus;
        this.score += gained;
        if (this.mode === "timetrial") {
          this.timeLeft = Math.min(120, this.timeLeft + 6);
        }
        this.audio.correct();
        this.feedbackBarEl.classList.remove("wrong");
        this.feedbackTitleEl.textContent = `CONFIRMED: ${actual.toUpperCase()} (+${gained} PTS${this.mode === "timetrial" ? " \xB7 +6s" : ""})`;
        this.feedbackDetailEl.textContent = this.analysis.summaryDetail;
        this.unlockBadge("first_scan");
        if (this.streak >= 5) this.unlockBadge("streak_5");
        if (actual === "frameshift") this.unlockBadge("frame_hunter");
        if (this.currentCase.multiNote) this.unlockBadge("multi_master");
      } else {
        this.streak = 0;
        if (this.mode === "timetrial") {
          this.timeLeft = Math.max(0, this.timeLeft - 5);
        } else {
          this.lives = Math.max(0, this.lives - 1);
        }
        this.audio.wrong();
        this.feedbackBarEl.classList.add("wrong");
        this.feedbackTitleEl.textContent = `MISMATCH \u2014 ACTUAL IMPACT: ${actual.toUpperCase()}`;
        this.feedbackDetailEl.textContent = this.analysis.summaryDetail;
      }
      this.feedbackBarEl.classList.add("visible");
      const isLastCampaign = this.mode === "campaign" && this.caseIndex >= CAMPAIGN_CASES.length - 1;
      this.btnNextEl.textContent = isLastCampaign ? "VIEW LAB REPORT \u2192" : "NEXT SAMPLE \u2192";
      this.updateViewportFooter();
      this.updateHud();
      this.persistRecords();
      this.syncGlobalState();
    }
    advanceCase() {
      if (this.mode === "campaign") {
        if (this.caseIndex < CAMPAIGN_CASES.length - 1) {
          this.caseIndex++;
          this.loadCase(CAMPAIGN_CASES[this.caseIndex]);
        } else {
          this.finishRun();
        }
      } else if (this.mode === "timetrial") {
        if (this.timeLeft <= 0) {
          this.finishRun();
        } else {
          this.roundCount++;
          this.loadCase(generateEndlessCase(this.roundCount));
        }
      }
    }
    finishRun() {
      this.screen = "gameover";
      const accuracy = this.totalAttempts > 0 ? this.correctCount / this.totalAttempts : 0;
      const rank = computeRank(accuracy, this.score);
      if (rank === "S") {
        this.unlockBadge("speed_seq");
        this.audio.fanfare();
      } else {
        this.audio.correct();
      }
      this.save.casesCleared += this.correctCount;
      this.persistRecords();
      document.getElementById("report-kicker").textContent = this.mode === "timetrial" ? "TIME TRIAL SEQUENCING COMPLETE" : "CAMPAIGN DIAGNOSTICS COMPLETE";
      document.getElementById("report-rank").textContent = rank;
      document.getElementById("report-heading").textContent = rank === "S" ? "CHIEF GENETICIST" : rank === "A" ? "SENIOR MOLECULAR ANALYST" : rank === "B" ? "GENETICS TECHNICIAN" : "LAB INTERN";
      document.getElementById("report-summary").textContent = `Score: ${this.score} \xB7 Accuracy: ${Math.round(
        accuracy * 100
      )}% (${this.correctCount}/${this.totalAttempts}) \xB7 Best Streak: ${this.bestRunStreak}`;
      document.getElementById("app")?.classList.add("on-title");
      this.reportOverlayEl.classList.remove("hidden");
      this.syncGlobalState();
    }
    // Sandbox / Repair Lab methods
    applySandboxDna(nextMut, indelKind = "none", indelPos = -1) {
      this.currentCase.mutDna = nextMut;
      this.currentCase.indelKind = indelKind;
      this.currentCase.indelPosition = indelPos;
      this.analysis = analyzeMutation(this.currentCase.wildDna, nextMut, {
        kind: indelKind,
        position: indelPos
      });
      this.selectedBase = Math.max(0, Math.min(nextMut.length - 1, this.selectedBase));
      this.selectedCodon = Math.floor(this.selectedBase / 3);
      this.renderSequenceStrips();
      this.updateInspector();
      this.updateViewportFooter();
      this.renderer.setAnalysis(this.analysis, this.selectedCodon);
      if (this.repairPuzzleActive && this.analysis.fluorescence === 100) {
        this.repairPuzzleActive = false;
        this.audio.fanfare();
        this.unlockBadge("chromophore_saver");
        this.vfStatusEl.textContent = "REPAIR COMPLETE \u2014 100% GFP GLOW RESTORED!";
        this.vfStatusEl.style.color = "var(--emerald)";
      }
      this.syncGlobalState();
    }
    sandboxSwapBase(base) {
      const seq = this.currentCase.mutDna;
      const idx = Math.max(0, Math.min(seq.length - 1, this.selectedBase));
      const next = seq.slice(0, idx) + base + seq.slice(idx + 1);
      this.audio.editBase();
      this.applySandboxDna(next);
    }
    sandboxInsertBase() {
      const seq = this.currentCase.mutDna;
      if (seq.length >= 27) return;
      const idx = Math.max(0, Math.min(seq.length, this.selectedBase));
      const base = BASES[Math.floor(Math.random() * BASES.length)];
      const next = seq.slice(0, idx) + base + seq.slice(idx);
      this.audio.editBase();
      this.applySandboxDna(next, "insertion", idx);
    }
    sandboxDeleteBase() {
      const seq = this.currentCase.mutDna;
      if (seq.length <= 15) return;
      const idx = Math.max(0, Math.min(seq.length - 1, this.selectedBase));
      const next = seq.slice(0, idx) + seq.slice(idx + 1);
      this.audio.editBase();
      this.applySandboxDna(next, "deletion", idx);
    }
    sandboxUvZap() {
      this.audio.uvZap();
      this.renderer.triggerZap();
      const generated = generateEndlessCase(Math.floor(Math.random() * 99) + 1);
      this.currentCase.wildDna = generated.wildDna;
      this.repairPuzzleActive = false;
      this.applySandboxDna(
        generated.mutDna,
        generated.indelKind ?? "none",
        generated.indelPosition ?? -1
      );
    }
    sandboxLoadRepairPuzzle() {
      this.audio.uvZap();
      this.renderer.triggerZap();
      const broken = CAMPAIGN_CASES[Math.floor(Math.random() * 5) + 1];
      this.currentCase.wildDna = broken.wildDna;
      this.currentCase.title = "REPAIR CHALLENGE: Restore 100% Glow!";
      this.caseTitleEl.textContent = this.currentCase.title;
      this.repairPuzzleActive = true;
      this.applySandboxDna(broken.mutDna, broken.indelKind ?? "none", broken.indelPosition ?? -1);
    }
    sandboxResetWild() {
      this.audio.click();
      this.repairPuzzleActive = false;
      this.currentCase.title = "Interactive DNA Workbench";
      this.caseTitleEl.textContent = this.currentCase.title;
      this.applySandboxDna(this.currentCase.wildDna, "none", -1);
    }
    unlockBadge(id) {
      if (!this.save.badges.includes(id)) {
        this.save.badges.push(id);
        this.renderBadgesModal();
        saveProgress(this.save);
      }
    }
    persistRecords() {
      this.save.highScore = Math.max(this.save.highScore, this.score);
      if (this.mode === "timetrial") {
        this.save.bestTimeTrialScore = Math.max(this.save.bestTimeTrialScore, this.score);
      }
      this.save.bestStreak = Math.max(this.save.bestStreak, this.bestRunStreak);
      saveProgress(this.save);
    }
    updateHud() {
      this.hudScoreEl.textContent = String(this.score);
      this.hudStreakEl.textContent = `${this.streak}x`;
      if (this.mode === "campaign") {
        this.hudProgressLabelEl.textContent = "CASE";
        this.hudProgressEl.textContent = `${String(this.caseIndex + 1).padStart(2, "0")}/${CAMPAIGN_CASES.length}`;
        this.hudProgressEl.className = "stat-val";
      } else if (this.mode === "timetrial") {
        this.hudProgressLabelEl.textContent = "TIME";
        this.hudProgressEl.textContent = `${Math.ceil(this.timeLeft)}s`;
        this.hudProgressEl.className = this.timeLeft <= 15 ? "stat-val danger" : this.timeLeft <= 30 ? "stat-val warn" : "stat-val";
      } else {
        this.hudProgressLabelEl.textContent = "MODE";
        this.hudProgressEl.textContent = "SANDBOX";
        this.hudProgressEl.className = "stat-val good";
      }
    }
    buildCodonChart() {
      const grid = document.getElementById("codon-chart-grid");
      grid.innerHTML = "";
      const all = getAllCodons();
      const groups = { T: [], C: [], A: [], G: [] };
      all.forEach((c) => {
        groups[c.dna[0]].push(c);
      });
      ["T", "C", "A", "G"].forEach((first) => {
        const col = document.createElement("div");
        col.className = "codon-group";
        groups[first].forEach((c) => {
          const row = document.createElement("div");
          row.className = `codon-entry${c.kind === "start" ? " is-start" : ""}${c.kind === "stop" ? " is-stop" : ""}`;
          row.dataset.codon = c.dna;
          row.innerHTML = `<span>${c.dna} / ${c.mrna}</span><span>${c.aa}</span>`;
          col.appendChild(row);
        });
        grid.appendChild(col);
      });
    }
    highlightCodonChartSelection() {
      const selectedDna = this.analysis.mutCodons[this.selectedCodon]?.dna ?? "";
      document.querySelectorAll(".codon-entry").forEach((el) => {
        el.classList.toggle("is-selected", el.dataset.codon === selectedDna);
      });
    }
    renderBadgesModal() {
      const grid = document.getElementById("badges-grid");
      grid.innerHTML = "";
      LAB_BADGES.forEach((b) => {
        const unlocked = this.save.badges.includes(b.id);
        const card = document.createElement("div");
        card.className = `badge-card${unlocked ? " unlocked" : ""}`;
        card.innerHTML = `
        <span class="badge-tier">${b.tier} \xB7 ${unlocked ? "UNLOCKED" : "LOCKED"}</span>
        <span class="badge-name">${b.title}</span>
        <span class="badge-desc">${b.desc}</span>
      `;
        grid.appendChild(card);
      });
    }
    handleResize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        this.renderer.resize(rect.width, rect.height);
      }
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.renderer.step(dt);
      if (this.screen === "playing" && this.mode !== "sandbox") {
        if (!this.answeredCurrent) {
          this.caseElapsed += dt;
        }
        if (this.mode === "timetrial") {
          this.timeLeft = Math.max(0, this.timeLeft - dt);
          this.hudProgressEl.textContent = `${Math.ceil(this.timeLeft)}s`;
          if (this.timeLeft <= 0) {
            this.finishRun();
          }
        }
      }
    }
    loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1e3));
      this.lastTimestamp = now;
      this.stepSimulation(dt);
      this.renderer.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    syncGlobalState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.mode = this.mode;
      window.game.state.score = this.score;
      window.game.state.lives = this.lives;
      window.game.state.streak = this.streak;
      window.game.state.caseIndex = this.caseIndex;
      window.game.state.timeLeft = Math.round(this.timeLeft * 10) / 10;
      window.game.state.currentImpact = this.analysis.impact;
      window.game.state.player = { x: this.selectedCodon, y: this.selectedBase, selectedCodon: this.selectedCodon };
    }
    registerGlobalHandle() {
      window.game = {
        state: {
          screen: this.screen,
          mode: this.mode,
          score: this.score,
          lives: this.lives,
          streak: this.streak,
          caseIndex: this.caseIndex,
          timeLeft: this.timeLeft,
          currentImpact: this.analysis.impact,
          player: { x: this.selectedCodon, y: this.selectedBase, selectedCodon: this.selectedCodon }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderer.render();
          this.syncGlobalState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastTimestamp = performance.now();
        },
        startMode: (mode) => {
          this.startMode(mode);
        }
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const boot = () => {
      new MutationDetectiveApp();
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(boot).catch(boot);
    } else {
      boot();
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9nZW5ldGljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3Byb3RlaW5SZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2xhYl9hbWJpZW50Lm1wMycpO1xuICAgICAgYXVkaW8ubG9vcCA9IHRydWU7XG4gICAgICBhdWRpby52b2x1bWUgPSAwLjI0O1xuICAgICAgYXVkaW8ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgICAgdGhpcy5iZ20gPSBhdWRpbztcbiAgICB9XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbSkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IG11dGU7XG4gICAgICBpZiAoIW11dGUgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5VG9uZShcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSA9ICdzaW5lJyxcbiAgICBnYWluVmFsID0gMC4wOCxcbiAgICBkZWxheSA9IDAsXG4gICAgZW5kRnJlcT86IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgdGhpcy5jdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICBpZiAoZW5kRnJlcSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoNDAsIGVuZEZyZXEpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblZhbCwgbm93ICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyYXRpb24pO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDY4MCwgMC4wNDUsICd0cmlhbmdsZScsIDAuMDYsIDAsIDUyMCk7XG4gIH1cblxuICBwdWJsaWMgc2NhbkNvZG9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlRnJlcSA9IDQ0MCArIChpbmRleCAlIDgpICogNTU7XG4gICAgdGhpcy5wbGF5VG9uZShiYXNlRnJlcSwgMC4wNjUsICdzaW5lJywgMC4wNjUsIDAsIGJhc2VGcmVxICogMS4xMik7XG4gIH1cblxuICBwdWJsaWMgZWRpdEJhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg1NDAsIDAuMDU1LCAndHJpYW5nbGUnLCAwLjA3LCAwLCA3NDApO1xuICB9XG5cbiAgcHVibGljIHV2WmFwKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoOTgwLCAwLjE0LCAnc2F3dG9vdGgnLCAwLjA1LCAwLCAyNjApO1xuICAgIHRoaXMucGxheVRvbmUoNjIwLCAwLjEyLCAndHJpYW5nbGUnLCAwLjA1LCAwLjA0LCAxODApO1xuICB9XG5cbiAgcHVibGljIGNvcnJlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg1MjMuMjUsIDAuMTEsICd0cmlhbmdsZScsIDAuMDksIDApO1xuICAgIHRoaXMucGxheVRvbmUoNjU5LjI1LCAwLjEyLCAndHJpYW5nbGUnLCAwLjA5LCAwLjA3KTtcbiAgICB0aGlzLnBsYXlUb25lKDc4My45OSwgMC4xOCwgJ3NpbmUnLCAwLjEsIDAuMTQpO1xuICB9XG5cbiAgcHVibGljIHdyb25nKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMjMwLCAwLjE1LCAnc2F3dG9vdGgnLCAwLjA3NSwgMCwgMTcwKTtcbiAgICB0aGlzLnBsYXlUb25lKDE3NSwgMC4xOCwgJ3Nhd3Rvb3RoJywgMC4wNzUsIDAuMDksIDEzMCk7XG4gIH1cblxuICBwdWJsaWMgZmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUobiwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4wOTUsIGkgKiAwLjA4NSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBCYWRnZURlZixcbiAgQmFzZSxcbiAgQmFzZURpZmZDZWxsLFxuICBDYXNlU2FtcGxlLFxuICBDb2RvbkluZm8sXG4gIERpZmZBbmFseXNpcyxcbiAgTXV0YXRpb25UeXBlLFxuICBSZXNpZHVlU3RhdHVzLFxuICBUcmFuc2xhdGVkQ29kb24sXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFTRVM6IEJhc2VbXSA9IFsnQScsICdUJywgJ0MnLCAnRyddO1xuXG50eXBlIFBvbGFyaXR5ID0gQ29kb25JbmZvWydwb2xhcml0eSddO1xuXG5pbnRlcmZhY2UgUmF3QUEge1xuICBhYTogc3RyaW5nO1xuICBmdWxsOiBzdHJpbmc7XG4gIGtpbmQ6ICdzdGFydCcgfCAnc3RvcCcgfCAnbm9ybWFsJztcbiAgcG9sYXJpdHk6IFBvbGFyaXR5O1xufVxuXG5jb25zdCBBQV9ERUZTOiBSZWNvcmQ8c3RyaW5nLCBSYXdBQT4gPSB7XG4gIE1ldDogeyBhYTogJ01ldCcsIGZ1bGw6ICdNZXRoaW9uaW5lIChTVEFSVCknLCBraW5kOiAnc3RhcnQnLCBwb2xhcml0eTogJ2h5ZHJvcGhvYmljJyB9LFxuICBTVE9QOiB7IGFhOiAnU1RPUCcsIGZ1bGw6ICdTdG9wIENvZG9uJywga2luZDogJ3N0b3AnLCBwb2xhcml0eTogJ3NwZWNpYWwnIH0sXG4gIFBoZTogeyBhYTogJ1BoZScsIGZ1bGw6ICdQaGVueWxhbGFuaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnaHlkcm9waG9iaWMnIH0sXG4gIExldTogeyBhYTogJ0xldScsIGZ1bGw6ICdMZXVjaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnaHlkcm9waG9iaWMnIH0sXG4gIElsZTogeyBhYTogJ0lsZScsIGZ1bGw6ICdJc29sZXVjaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnaHlkcm9waG9iaWMnIH0sXG4gIFZhbDogeyBhYTogJ1ZhbCcsIGZ1bGw6ICdWYWxpbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdoeWRyb3Bob2JpYycgfSxcbiAgU2VyOiB7IGFhOiAnU2VyJywgZnVsbDogJ1NlcmluZScsIGtpbmQ6ICdub3JtYWwnLCBwb2xhcml0eTogJ3BvbGFyJyB9LFxuICBQcm86IHsgYWE6ICdQcm8nLCBmdWxsOiAnUHJvbGluZScsIGtpbmQ6ICdub3JtYWwnLCBwb2xhcml0eTogJ3NwZWNpYWwnIH0sXG4gIFRocjogeyBhYTogJ1RocicsIGZ1bGw6ICdUaHJlb25pbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdwb2xhcicgfSxcbiAgQWxhOiB7IGFhOiAnQWxhJywgZnVsbDogJ0FsYW5pbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdoeWRyb3Bob2JpYycgfSxcbiAgVHlyOiB7IGFhOiAnVHlyJywgZnVsbDogJ1R5cm9zaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAncG9sYXInIH0sXG4gIEhpczogeyBhYTogJ0hpcycsIGZ1bGw6ICdIaXN0aWRpbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdjaGFyZ2VkJyB9LFxuICBHbG46IHsgYWE6ICdHbG4nLCBmdWxsOiAnR2x1dGFtaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAncG9sYXInIH0sXG4gIEFzbjogeyBhYTogJ0FzbicsIGZ1bGw6ICdBc3BhcmFnaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAncG9sYXInIH0sXG4gIEx5czogeyBhYTogJ0x5cycsIGZ1bGw6ICdMeXNpbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdjaGFyZ2VkJyB9LFxuICBBc3A6IHsgYWE6ICdBc3AnLCBmdWxsOiAnQXNwYXJ0aWMgQWNpZCcsIGtpbmQ6ICdub3JtYWwnLCBwb2xhcml0eTogJ2NoYXJnZWQnIH0sXG4gIEdsdTogeyBhYTogJ0dsdScsIGZ1bGw6ICdHbHV0YW1pYyBBY2lkJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnY2hhcmdlZCcgfSxcbiAgQ3lzOiB7IGFhOiAnQ3lzJywgZnVsbDogJ0N5c3RlaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnc3BlY2lhbCcgfSxcbiAgVHJwOiB7IGFhOiAnVHJwJywgZnVsbDogJ1RyeXB0b3BoYW4nLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdoeWRyb3Bob2JpYycgfSxcbiAgQXJnOiB7IGFhOiAnQXJnJywgZnVsbDogJ0FyZ2luaW5lJywga2luZDogJ25vcm1hbCcsIHBvbGFyaXR5OiAnY2hhcmdlZCcgfSxcbiAgR2x5OiB7IGFhOiAnR2x5JywgZnVsbDogJ0dseWNpbmUnLCBraW5kOiAnbm9ybWFsJywgcG9sYXJpdHk6ICdzcGVjaWFsJyB9LFxufTtcblxuY29uc3QgQ09ET05fVE9fQUE6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIFRUVDogJ1BoZScsIFRUQzogJ1BoZScsIFRUQTogJ0xldScsIFRURzogJ0xldScsXG4gIENUVDogJ0xldScsIENUQzogJ0xldScsIENUQTogJ0xldScsIENURzogJ0xldScsXG4gIEFUVDogJ0lsZScsIEFUQzogJ0lsZScsIEFUQTogJ0lsZScsIEFURzogJ01ldCcsXG4gIEdUVDogJ1ZhbCcsIEdUQzogJ1ZhbCcsIEdUQTogJ1ZhbCcsIEdURzogJ1ZhbCcsXG4gIFRDVDogJ1NlcicsIFRDQzogJ1NlcicsIFRDQTogJ1NlcicsIFRDRzogJ1NlcicsXG4gIENDVDogJ1BybycsIENDQzogJ1BybycsIENDQTogJ1BybycsIENDRzogJ1BybycsXG4gIEFDVDogJ1RocicsIEFDQzogJ1RocicsIEFDQTogJ1RocicsIEFDRzogJ1RocicsXG4gIEdDVDogJ0FsYScsIEdDQzogJ0FsYScsIEdDQTogJ0FsYScsIEdDRzogJ0FsYScsXG4gIFRBVDogJ1R5cicsIFRBQzogJ1R5cicsIFRBQTogJ1NUT1AnLCBUQUc6ICdTVE9QJyxcbiAgQ0FUOiAnSGlzJywgQ0FDOiAnSGlzJywgQ0FBOiAnR2xuJywgQ0FHOiAnR2xuJyxcbiAgQUFUOiAnQXNuJywgQUFDOiAnQXNuJywgQUFBOiAnTHlzJywgQUFHOiAnTHlzJyxcbiAgR0FUOiAnQXNwJywgR0FDOiAnQXNwJywgR0FBOiAnR2x1JywgR0FHOiAnR2x1JyxcbiAgVEdUOiAnQ3lzJywgVEdDOiAnQ3lzJywgVEdBOiAnU1RPUCcsIFRHRzogJ1RycCcsXG4gIENHVDogJ0FyZycsIENHQzogJ0FyZycsIENHQTogJ0FyZycsIENHRzogJ0FyZycsXG4gIEFHVDogJ1NlcicsIEFHQzogJ1NlcicsIEFHQTogJ0FyZycsIEFHRzogJ0FyZycsXG4gIEdHVDogJ0dseScsIEdHQzogJ0dseScsIEdHQTogJ0dseScsIEdHRzogJ0dseScsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZG5hVG9Ncm5hKGRuYTogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIGRuYS50b1VwcGVyQ2FzZSgpLnJlcGxhY2UoL1QvZywgJ1UnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxvb2t1cENvZG9uKHRyaXBsZXQ6IHN0cmluZyk6IENvZG9uSW5mbyB8IG51bGwge1xuICBjb25zdCBkbmEgPSB0cmlwbGV0LnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IGFhS2V5ID0gQ09ET05fVE9fQUFbZG5hXTtcbiAgaWYgKCFhYUtleSkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGRlZiA9IEFBX0RFRlNbYWFLZXldO1xuICByZXR1cm4ge1xuICAgIGRuYSxcbiAgICBtcm5hOiBkbmFUb01ybmEoZG5hKSxcbiAgICBhYTogZGVmLmFhLFxuICAgIGZ1bGw6IGRlZi5mdWxsLFxuICAgIGtpbmQ6IGRlZi5raW5kLFxuICAgIHBvbGFyaXR5OiBkZWYucG9sYXJpdHksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRBbGxDb2RvbnMoKTogQ29kb25JbmZvW10ge1xuICByZXR1cm4gT2JqZWN0LmtleXMoQ09ET05fVE9fQUEpLm1hcCgoZG5hKSA9PiBsb29rdXBDb2RvbihkbmEpISk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc2xhdGVTZXF1ZW5jZShkbmFSYXc6IHN0cmluZyk6IFRyYW5zbGF0ZWRDb2RvbltdIHtcbiAgY29uc3QgZG5hID0gZG5hUmF3LnRvVXBwZXJDYXNlKCkucmVwbGFjZSgvW15BVENHXS9nLCAnJyk7XG4gIGNvbnN0IGNvZG9uczogVHJhbnNsYXRlZENvZG9uW10gPSBbXTtcbiAgbGV0IGhpdFN0b3AgPSBmYWxzZTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGRuYS5sZW5ndGg7IGkgKz0gMykge1xuICAgIGNvbnN0IGNodW5rID0gZG5hLnNsaWNlKGksIGkgKyAzKTtcbiAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKGkgLyAzKTtcbiAgICBpZiAoY2h1bmsubGVuZ3RoIDwgMykge1xuICAgICAgY29kb25zLnB1c2goe1xuICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICBkbmE6IGNodW5rLFxuICAgICAgICBtcm5hOiBkbmFUb01ybmEoY2h1bmspLFxuICAgICAgICBhYTogJy0tLScsXG4gICAgICAgIGZ1bGw6ICdJbmNvbXBsZXRlIHRyaXBsZXQnLFxuICAgICAgICBraW5kOiAnaW5jb21wbGV0ZScsXG4gICAgICAgIHN0YXR1czogaGl0U3RvcCA/ICd0cnVuY2F0ZWQnIDogJ2ZyYW1lc2hpZnQnLFxuICAgICAgICB0cmFuc2xhdGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIGNvbnN0IGluZm8gPSBsb29rdXBDb2RvbihjaHVuaykhO1xuICAgIGNvbnN0IGlzU3RvcCA9IGluZm8ua2luZCA9PT0gJ3N0b3AnO1xuICAgIGNvbnN0IHRyYW5zbGF0ZWQgPSAhaGl0U3RvcDtcbiAgICBjb2RvbnMucHVzaCh7XG4gICAgICBpbmRleDogaWR4LFxuICAgICAgZG5hOiBpbmZvLmRuYSxcbiAgICAgIG1ybmE6IGluZm8ubXJuYSxcbiAgICAgIGFhOiBpbmZvLmFhLFxuICAgICAgZnVsbDogaW5mby5mdWxsLFxuICAgICAga2luZDogaW5mby5raW5kLFxuICAgICAgc3RhdHVzOiBoaXRTdG9wID8gJ3RydW5jYXRlZCcgOiBpc1N0b3AgPyAnc3RvcCcgOiAnbm9ybWFsJyxcbiAgICAgIHRyYW5zbGF0ZWQsXG4gICAgfSk7XG4gICAgaWYgKGlzU3RvcCkgaGl0U3RvcCA9IHRydWU7XG4gIH1cbiAgcmV0dXJuIGNvZG9ucztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFuYWx5emVNdXRhdGlvbihcbiAgd2lsZFJhdzogc3RyaW5nLFxuICBtdXRSYXc6IHN0cmluZyxcbiAgaGludEluZGVsPzogeyBraW5kPzogJ25vbmUnIHwgJ2luc2VydGlvbicgfCAnZGVsZXRpb24nOyBwb3NpdGlvbj86IG51bWJlciB9XG4pOiBEaWZmQW5hbHlzaXMge1xuICBjb25zdCB3aWxkRG5hID0gd2lsZFJhdy50b1VwcGVyQ2FzZSgpLnJlcGxhY2UoL1teQVRDR10vZywgJycpO1xuICBjb25zdCBtdXREbmEgPSBtdXRSYXcudG9VcHBlckNhc2UoKS5yZXBsYWNlKC9bXkFUQ0ddL2csICcnKTtcblxuICBjb25zdCB3aWxkQ29kb25zID0gdHJhbnNsYXRlU2VxdWVuY2Uod2lsZERuYSk7XG4gIGNvbnN0IG11dENvZG9ucyA9IHRyYW5zbGF0ZVNlcXVlbmNlKG11dERuYSk7XG5cbiAgY29uc3QgbGVuZ3RoRGVsdGEgPSBtdXREbmEubGVuZ3RoIC0gd2lsZERuYS5sZW5ndGg7XG4gIGxldCBpbmRlbEtpbmQ6ICdub25lJyB8ICdpbnNlcnRpb24nIHwgJ2RlbGV0aW9uJyA9XG4gICAgaGludEluZGVsPy5raW5kID8/IChsZW5ndGhEZWx0YSA+IDAgPyAnaW5zZXJ0aW9uJyA6IGxlbmd0aERlbHRhIDwgMCA/ICdkZWxldGlvbicgOiAnbm9uZScpO1xuXG4gIC8vIExvY2F0ZSBmaXJzdCBkaXZlcmdlbmNlXG4gIGxldCBmaXJzdE11dGF0ZWRCYXNlID0gLTE7XG4gIGNvbnN0IG1pbkxlbiA9IE1hdGgubWluKHdpbGREbmEubGVuZ3RoLCBtdXREbmEubGVuZ3RoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBtaW5MZW47IGkrKykge1xuICAgIGlmICh3aWxkRG5hW2ldICE9PSBtdXREbmFbaV0pIHtcbiAgICAgIGZpcnN0TXV0YXRlZEJhc2UgPSBpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG4gIGlmIChmaXJzdE11dGF0ZWRCYXNlID09PSAtMSAmJiB3aWxkRG5hLmxlbmd0aCAhPT0gbXV0RG5hLmxlbmd0aCkge1xuICAgIGZpcnN0TXV0YXRlZEJhc2UgPSBtaW5MZW47XG4gIH1cblxuICBjb25zdCBpbmRlbFBvc2l0aW9uID1cbiAgICBpbmRlbEtpbmQgIT09ICdub25lJ1xuICAgICAgPyBoaW50SW5kZWw/LnBvc2l0aW9uICE9PSB1bmRlZmluZWQgJiYgaGludEluZGVsLnBvc2l0aW9uID49IDBcbiAgICAgICAgPyBoaW50SW5kZWwucG9zaXRpb25cbiAgICAgICAgOiBNYXRoLm1heCgwLCBmaXJzdE11dGF0ZWRCYXNlKVxuICAgICAgOiAtMTtcblxuICAvLyBCdWlsZCBiYXNlLWxldmVsIGRpZmYgY2VsbHMgZm9yIHRoZSBtdXRhdGVkIHN0cmlwXG4gIGNvbnN0IG11dEJhc2VEaWZmczogQmFzZURpZmZDZWxsW10gPSBbXTtcbiAgbGV0IHN1YkNvdW50ID0gMDtcbiAgaWYgKGluZGVsS2luZCA9PT0gJ25vbmUnKSB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtdXREbmEubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNhbWUgPSBpIDwgd2lsZERuYS5sZW5ndGggJiYgbXV0RG5hW2ldID09PSB3aWxkRG5hW2ldO1xuICAgICAgaWYgKCFzYW1lKSBzdWJDb3VudCsrO1xuICAgICAgbXV0QmFzZURpZmZzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgYmFzZTogbXV0RG5hW2ldLFxuICAgICAgICBraW5kOiBzYW1lID8gJ21hdGNoJyA6ICdzdWInLFxuICAgICAgfSk7XG4gICAgfVxuICB9IGVsc2UgaWYgKGluZGVsS2luZCA9PT0gJ2luc2VydGlvbicpIHtcbiAgICBjb25zdCBpbnNQb3MgPSBNYXRoLm1pbihtdXREbmEubGVuZ3RoIC0gMSwgTWF0aC5tYXgoMCwgaW5kZWxQb3NpdGlvbikpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbXV0RG5hLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoaSA8IGluc1Bvcykge1xuICAgICAgICBjb25zdCBzYW1lID0gaSA8IHdpbGREbmEubGVuZ3RoICYmIG11dERuYVtpXSA9PT0gd2lsZERuYVtpXTtcbiAgICAgICAgaWYgKCFzYW1lKSBzdWJDb3VudCsrO1xuICAgICAgICBtdXRCYXNlRGlmZnMucHVzaCh7IGluZGV4OiBpLCBiYXNlOiBtdXREbmFbaV0sIGtpbmQ6IHNhbWUgPyAnbWF0Y2gnIDogJ3N1YicgfSk7XG4gICAgICB9IGVsc2UgaWYgKGkgPT09IGluc1Bvcykge1xuICAgICAgICBtdXRCYXNlRGlmZnMucHVzaCh7IGluZGV4OiBpLCBiYXNlOiBtdXREbmFbaV0sIGtpbmQ6ICdpbnMnIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbXV0QmFzZURpZmZzLnB1c2goeyBpbmRleDogaSwgYmFzZTogbXV0RG5hW2ldLCBraW5kOiAnc2hpZnQnIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBkZWxldGlvblxuICAgIGNvbnN0IGRlbFBvcyA9IE1hdGgubWluKG11dERuYS5sZW5ndGgsIE1hdGgubWF4KDAsIGluZGVsUG9zaXRpb24pKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG11dERuYS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGkgPCBkZWxQb3MpIHtcbiAgICAgICAgY29uc3Qgc2FtZSA9IGkgPCB3aWxkRG5hLmxlbmd0aCAmJiBtdXREbmFbaV0gPT09IHdpbGREbmFbaV07XG4gICAgICAgIGlmICghc2FtZSkgc3ViQ291bnQrKztcbiAgICAgICAgbXV0QmFzZURpZmZzLnB1c2goeyBpbmRleDogaSwgYmFzZTogbXV0RG5hW2ldLCBraW5kOiBzYW1lID8gJ21hdGNoJyA6ICdzdWInIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbXV0QmFzZURpZmZzLnB1c2goeyBpbmRleDogaSwgYmFzZTogbXV0RG5hW2ldLCBraW5kOiAnc2hpZnQnIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGlzRXhhY3RXaWxkdHlwZSA9IHdpbGREbmEgPT09IG11dERuYTtcbiAgY29uc3QgaXNGcmFtZXNoaWZ0ID0gbGVuZ3RoRGVsdGEgIT09IDAgJiYgTWF0aC5hYnMobGVuZ3RoRGVsdGEpICUgMyAhPT0gMDtcbiAgY29uc3Qgc2hpZnRTdGFydENvZG9uID0gaW5kZWxLaW5kICE9PSAnbm9uZScgPyBNYXRoLmZsb29yKE1hdGgubWF4KDAsIGluZGVsUG9zaXRpb24pIC8gMykgOiAtMTtcblxuICAvLyBBbm5vdGF0ZSBtdXRDb2RvbnMgc3RhdHVzZXNcbiAgbGV0IGhhc05vbnNlbnNlID0gZmFsc2U7XG4gIGxldCBoYXNNaXNzZW5zZSA9IGZhbHNlO1xuICBsZXQgaGFzU2lsZW50ID0gZmFsc2U7XG4gIGxldCBzdG9wQ29kb25JZHggPSAtMTtcbiAgbGV0IGZpcnN0TWlzc2Vuc2VJZHggPSAtMTtcbiAgbGV0IGZpcnN0U2lsZW50SWR4ID0gLTE7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBtdXRDb2RvbnMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBtYyA9IG11dENvZG9uc1tpXTtcbiAgICBjb25zdCB3YyA9IHdpbGRDb2RvbnNbaV07XG5cbiAgICBpZiAoc3RvcENvZG9uSWR4ICE9PSAtMSkge1xuICAgICAgbWMuc3RhdHVzID0gJ3RydW5jYXRlZCc7XG4gICAgICBtYy50cmFuc2xhdGVkID0gZmFsc2U7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBpZiAoaXNGcmFtZXNoaWZ0ICYmIGkgPj0gc2hpZnRTdGFydENvZG9uKSB7XG4gICAgICBpZiAobWMua2luZCA9PT0gJ3N0b3AnKSB7XG4gICAgICAgIG1jLnN0YXR1cyA9ICdzdG9wJztcbiAgICAgICAgc3RvcENvZG9uSWR4ID0gaTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG1jLnN0YXR1cyA9ICdmcmFtZXNoaWZ0JztcbiAgICAgIH1cbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGlmIChtYy5raW5kID09PSAnaW5jb21wbGV0ZScpIHtcbiAgICAgIG1jLnN0YXR1cyA9ICdmcmFtZXNoaWZ0JztcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIGlmICghd2MpIHtcbiAgICAgIG1jLnN0YXR1cyA9IG1jLmtpbmQgPT09ICdzdG9wJyA/ICdzdG9wJyA6ICdmcmFtZXNoaWZ0JztcbiAgICAgIGlmIChtYy5raW5kID09PSAnc3RvcCcpIHN0b3BDb2RvbklkeCA9IGk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBpZiAobWMuZG5hID09PSB3Yy5kbmEpIHtcbiAgICAgIG1jLnN0YXR1cyA9ICdub3JtYWwnO1xuICAgIH0gZWxzZSBpZiAobWMua2luZCA9PT0gJ3N0b3AnICYmIHdjLmtpbmQgIT09ICdzdG9wJykge1xuICAgICAgbWMuc3RhdHVzID0gJ3N0b3AnO1xuICAgICAgaGFzTm9uc2Vuc2UgPSB0cnVlO1xuICAgICAgc3RvcENvZG9uSWR4ID0gaTtcbiAgICB9IGVsc2UgaWYgKG1jLmFhICE9PSB3Yy5hYSkge1xuICAgICAgbWMuc3RhdHVzID0gJ21pc3NlbnNlJztcbiAgICAgIGhhc01pc3NlbnNlID0gdHJ1ZTtcbiAgICAgIGlmIChmaXJzdE1pc3NlbnNlSWR4ID09PSAtMSkgZmlyc3RNaXNzZW5zZUlkeCA9IGk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG1jLnN0YXR1cyA9ICdzaWxlbnQnO1xuICAgICAgaGFzU2lsZW50ID0gdHJ1ZTtcbiAgICAgIGlmIChmaXJzdFNpbGVudElkeCA9PT0gLTEpIGZpcnN0U2lsZW50SWR4ID0gaTtcbiAgICB9XG4gIH1cblxuICAvLyBDb3VudCBkaXN0aW5jdCBtdXRhdGVkIGNvZG9uc1xuICBsZXQgbXV0YXRlZENvZG9uQ291bnQgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWF4KHdpbGRDb2RvbnMubGVuZ3RoLCBtdXRDb2RvbnMubGVuZ3RoKTsgaSsrKSB7XG4gICAgaWYgKHdpbGRDb2RvbnNbaV0/LmRuYSAhPT0gbXV0Q29kb25zW2ldPy5kbmEpIHtcbiAgICAgIG11dGF0ZWRDb2RvbkNvdW50Kys7XG4gICAgfVxuICB9XG5cbiAgbGV0IGltcGFjdDogTXV0YXRpb25UeXBlIHwgJ3dpbGR0eXBlJyA9ICd3aWxkdHlwZSc7XG4gIGxldCBmbHVvcmVzY2VuY2UgPSAxMDA7XG4gIGxldCBzdW1tYXJ5VGl0bGUgPSAnV2lsZC1UeXBlIEdGUCBTZXF1ZW5jZSc7XG4gIGxldCBzdW1tYXJ5RGV0YWlsID0gJ0Jpb2x1bWluZXNjZW50IHByb3RlaW4gZm9sZHMgbm9ybWFsbHkgYXQgMTAwJSBmbHVvcmVzY2VuY2UuJztcblxuICBpZiAoIWlzRXhhY3RXaWxkdHlwZSkge1xuICAgIGlmIChpc0ZyYW1lc2hpZnQpIHtcbiAgICAgIGltcGFjdCA9ICdmcmFtZXNoaWZ0JztcbiAgICAgIGZsdW9yZXNjZW5jZSA9IHN0b3BDb2RvbklkeCAhPT0gLTEgJiYgc3RvcENvZG9uSWR4IDw9IDMgPyA2IDogMTI7XG4gICAgICBjb25zdCBpbmRlbFdvcmQgPSBpbmRlbEtpbmQgPT09ICdpbnNlcnRpb24nID8gJ0luc2VydGlvbiAoKzEgYmFzZSknIDogJ0RlbGV0aW9uICgtMSBiYXNlKSc7XG4gICAgICBzdW1tYXJ5VGl0bGUgPSBgRnJhbWVzaGlmdCBNdXRhdGlvbiAoJHtpbmRlbFdvcmR9KWA7XG4gICAgICBzdW1tYXJ5RGV0YWlsID0gYEJhc2UgJHtpbmRlbFBvc2l0aW9uICsgMX0gc2hpZnRzIGV2ZXJ5IGRvd25zdHJlYW0gcmVhZGluZyBmcmFtZSBmcm9tIENvZG9uICMke3NoaWZ0U3RhcnRDb2RvbiArIDF9IG9ud2FyZCR7XG4gICAgICAgIHN0b3BDb2RvbklkeCAhPT0gLTEgPyBgICh0cmlnZ2VyaW5nIGEgcHJlbWF0dXJlIFNUT1AgYXQgIyR7c3RvcENvZG9uSWR4ICsgMX0pYCA6ICcnXG4gICAgICB9LCBjYXVzaW5nIGNhdGFzdHJvcGhpYyBwcm90ZWluIG1pc2ZvbGRpbmcuYDtcbiAgICB9IGVsc2UgaWYgKGhhc05vbnNlbnNlKSB7XG4gICAgICBpbXBhY3QgPSAnbm9uc2Vuc2UnO1xuICAgICAgY29uc3QgZnJhYyA9IHN0b3BDb2RvbklkeCAvIE1hdGgubWF4KDEsIHdpbGRDb2RvbnMubGVuZ3RoKTtcbiAgICAgIGZsdW9yZXNjZW5jZSA9IE1hdGgucm91bmQoMTQgKyBmcmFjICogMjgpO1xuICAgICAgY29uc3Qgd2MgPSB3aWxkQ29kb25zW3N0b3BDb2RvbklkeF07XG4gICAgICBjb25zdCBtYyA9IG11dENvZG9uc1tzdG9wQ29kb25JZHhdO1xuICAgICAgc3VtbWFyeVRpdGxlID0gYE5vbnNlbnNlIE11dGF0aW9uIChFYXJseSBTVE9QIGF0IENvZG9uICMke3N0b3BDb2RvbklkeCArIDF9KWA7XG4gICAgICBzdW1tYXJ5RGV0YWlsID0gYCR7d2M/LmRuYSA/PyAnLS0tJ30gKCR7d2M/LmFhID8/ICc/J30pIG11dGF0ZWQgdG8gJHttYz8uZG5hID8/ICctLS0nfSAoU1RPUCksIHRlcm1pbmF0aW5nIHRyYW5zbGF0aW9uIGVhcmx5IGFuZCB0cnVuY2F0aW5nIHRoZSBHRlAgY2hhaW4uYDtcbiAgICB9IGVsc2UgaWYgKGhhc01pc3NlbnNlKSB7XG4gICAgICBpbXBhY3QgPSAnbWlzc2Vuc2UnO1xuICAgICAgZmx1b3Jlc2NlbmNlID0gTWF0aC5tYXgoNTIsIDc4IC0gbXV0YXRlZENvZG9uQ291bnQgKiA2KTtcbiAgICAgIGNvbnN0IHdjID0gd2lsZENvZG9uc1tmaXJzdE1pc3NlbnNlSWR4XTtcbiAgICAgIGNvbnN0IG1jID0gbXV0Q29kb25zW2ZpcnN0TWlzc2Vuc2VJZHhdO1xuICAgICAgc3VtbWFyeVRpdGxlID0gYE1pc3NlbnNlIE11dGF0aW9uIChSZXNpZHVlIFN3YXAgYXQgQ29kb24gIyR7Zmlyc3RNaXNzZW5zZUlkeCArIDF9KWA7XG4gICAgICBzdW1tYXJ5RGV0YWlsID0gYCR7d2M/LmRuYX0gKCR7d2M/LmFhfSkgY2hhbmdlZCB0byAke21jPy5kbmF9ICgke21jPy5hYX0pLCBhbHRlcmluZyB0aGUgcHJvdGVpbidzIGxvY2FsIHN0cnVjdHVyZSBhbmQgc2hpZnRpbmcgamVsbHlmaXNoIGdsb3cuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgaW1wYWN0ID0gJ3NpbGVudCc7XG4gICAgICBmbHVvcmVzY2VuY2UgPSAxMDA7XG4gICAgICBjb25zdCBpZHggPSBmaXJzdFNpbGVudElkeCA+PSAwID8gZmlyc3RTaWxlbnRJZHggOiAwO1xuICAgICAgY29uc3Qgd2MgPSB3aWxkQ29kb25zW2lkeF07XG4gICAgICBjb25zdCBtYyA9IG11dENvZG9uc1tpZHhdO1xuICAgICAgc3VtbWFyeVRpdGxlID0gYFNpbGVudCBNdXRhdGlvbiAoU3lub255bW91cyBDb2RvbiAjJHtpZHggKyAxfSlgO1xuICAgICAgc3VtbWFyeURldGFpbCA9IGAke3djPy5kbmF9IGNoYW5nZWQgdG8gJHttYz8uZG5hfSwgYnV0IGJvdGggc3RpbGwgY29kZSBmb3IgJHttYz8uYWF9LiBUaGUgZm9sZGVkIEdGUCBwcm90ZWluIGFuZCBnbG93IHJlbWFpbiB1bnRvdWNoZWQhYDtcbiAgICB9XG4gIH1cblxuICBjb25zdCBtdXRhdGlvbkNvdW50ID0gc3ViQ291bnQgKyAoaW5kZWxLaW5kICE9PSAnbm9uZScgPyBNYXRoLmFicyhsZW5ndGhEZWx0YSkgOiAwKTtcbiAgY29uc3QgaXNNdWx0aU11dGF0aW9uID0gbXV0YXRpb25Db3VudCA+PSAyO1xuICBjb25zdCBmaXJzdE11dGF0ZWRDb2RvbiA9XG4gICAgZmlyc3RNdXRhdGVkQmFzZSA+PSAwID8gTWF0aC5mbG9vcihmaXJzdE11dGF0ZWRCYXNlIC8gMykgOiAwO1xuXG4gIHJldHVybiB7XG4gICAgd2lsZERuYSxcbiAgICBtdXREbmEsXG4gICAgd2lsZENvZG9ucyxcbiAgICBtdXRDb2RvbnMsXG4gICAgbXV0QmFzZURpZmZzLFxuICAgIGltcGFjdCxcbiAgICBpc0V4YWN0V2lsZHR5cGUsXG4gICAgaXNNdWx0aU11dGF0aW9uLFxuICAgIG11dGF0aW9uQ291bnQsXG4gICAgZmlyc3RNdXRhdGVkQ29kb24sXG4gICAgZmlyc3RNdXRhdGVkQmFzZSxcbiAgICBpbmRlbEtpbmQsXG4gICAgaW5kZWxQb3NpdGlvbixcbiAgICBmbHVvcmVzY2VuY2UsXG4gICAgc3VtbWFyeVRpdGxlLFxuICAgIHN1bW1hcnlEZXRhaWwsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBDQU1QQUlHTl9DQVNFUzogQ2FzZVNhbXBsZVtdID0gW1xuICB7XG4gICAgaWQ6ICdjYXNlLTAxJyxcbiAgICBjb2RlOiAnR0ZQLTAxJyxcbiAgICB0aXRsZTogJ1VWIFdvYmJsZSBHbGl0Y2gnLFxuICAgIGNhdXNlOiAnTWlsZCBVVi1CIGV4cG9zdXJlIGR1cmluZyBjZWxsIGRpdmlzaW9uJyxcbiAgICBoaW50OiAnQ29tcGFyZSBDb2RvbiAjMyAoVEFUIHZzIFRBQykgXHUyMDE0IGRpZCB0aGUgYW1pbm8gYWNpZCBhY3R1YWxseSBjaGFuZ2U/JyxcbiAgICB3aWxkRG5hOiAnQVRHQUdUVEFUR0dUR1RUQ0FHVEdDVFRUJyxcbiAgICBtdXREbmE6ICAnQVRHQUdUVEFDR0dUR1RUQ0FHVEdDVFRUJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZS0wMicsXG4gICAgY29kZTogJ0dGUC0wMicsXG4gICAgdGl0bGU6ICdDaHJvbW9waG9yZSBTaGlmdCcsXG4gICAgY2F1c2U6ICdQb2ludCBzdWJzdGl0dXRpb24gaW5zaWRlIHRoZSBTZXItVHlyLUdseSBnbG93aW5nIGNvcmUnLFxuICAgIGhpbnQ6ICdMb29rIGNsb3NlbHkgYXQgQ29kb24gIzMgXHUyMDE0IFR5cm9zaW5lIChUeXIpIGlzIHJlcGxhY2VkIGJ5IGFub3RoZXIgcmVzaWR1ZS4nLFxuICAgIHdpbGREbmE6ICdBVEdBR1RUQVRHR1RHVFRDQUdUR0NUVFQnLFxuICAgIG11dERuYTogICdBVEdBR1RDQVRHR1RHVFRDQUdUR0NUVFQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLTAzJyxcbiAgICBjb2RlOiAnR0ZQLTAzJyxcbiAgICB0aXRsZTogJ0FicnVwdCBTaWduYWwgRHJvcCcsXG4gICAgY2F1c2U6ICdIaWdoLWVuZXJneSBVViByYXkgc3RydWNrIENvZG9uICMzJyxcbiAgICBoaW50OiAnQ2hlY2sgd2hhdCBUQUEgdHJhbnNsYXRlcyB0byBpbiB0aGUgY29kb24gdGFibGUhJyxcbiAgICB3aWxkRG5hOiAnQVRHQUdUVEFUR0dUR1RUQ0FHVEdDVFRUJyxcbiAgICBtdXREbmE6ICAnQVRHQUdUVEFBR0dUR1RUQ0FHVEdDVFRUJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZS0wNCcsXG4gICAgY29kZTogJ0dGUC0wNCcsXG4gICAgdGl0bGU6ICdQb2x5bWVyYXNlIFN0dXR0ZXIgKCsxKScsXG4gICAgY2F1c2U6ICdETkEgcG9seW1lcmFzZSBpbnNlcnRlZCBhbiBleHRyYSBHdWFuaW5lIChHKScsXG4gICAgaGludDogJ05vdGljZSB0aGUgK0cgaW5zZXJ0aW9uIGF0IGJhc2UgNiBcdTIwMTQgZXZlcnkgdHJpcGxldCBkb3duc3RyZWFtIHNoaWZ0cyEnLFxuICAgIHdpbGREbmE6ICdBVEdBR1RUQVRHR1RHVFRDQUdUR0NUVFQnLFxuICAgIG11dERuYTogICdBVEdBR0dUVEFUR0dUR1RUQ0FHVEdDVFRUJyxcbiAgICBpbmRlbEtpbmQ6ICdpbnNlcnRpb24nLFxuICAgIGluZGVsUG9zaXRpb246IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDUnLFxuICAgIGNvZGU6ICdHRlAtMDUnLFxuICAgIHRpdGxlOiAnTWlzc2luZyBCYXNlIFNsaXAgKC0xKScsXG4gICAgY2F1c2U6ICdSZXBsaWNhdGlvbiBzbGlwcGFnZSBkZWxldGVkIGEgVGh5bWluZSAoVCknLFxuICAgIGhpbnQ6ICdBIHNpbmdsZSBkZWxldGVkIGJhc2Ugc2hpZnRzIGFsbCBkb3duc3RyZWFtIGNvZG9ucyBpbnRvIG5ldyBhbWlubyBhY2lkcy4nLFxuICAgIHdpbGREbmE6ICdBVEdBQ1RHR0FUQUNHVFRDQ0dBQUFUR0MnLFxuICAgIG11dERuYTogICdBVEdBQ0dHQVRBQ0dUVENDR0FBQVRHQycsXG4gICAgaW5kZWxLaW5kOiAnZGVsZXRpb24nLFxuICAgIGluZGVsUG9zaXRpb246IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDYnLFxuICAgIGNvZGU6ICdHRlAtMDYnLFxuICAgIHRpdGxlOiAnUmVkdW5kYW50IENvZGUgU2hpZWxkJyxcbiAgICBjYXVzZTogJ1RoaXJkLWJhc2Ugd29iYmxlIHN1YnN0aXR1dGlvbiBpbiBMZXVjaW5lJyxcbiAgICBoaW50OiAnTGV1Y2luZSBoYXMgNiBkaWZmZXJlbnQgY29kb25zLiBDb21wYXJlIHRoZSBhbWlubyBhY2lkIHN0cmlwIScsXG4gICAgd2lsZERuYTogJ0FUR0NUVEdHQ0FHVFRBVEdHVENDQUdBQScsXG4gICAgbXV0RG5hOiAgJ0FUR0NUR0dHQ0FHVFRBVEdHVENDQUdBQScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDcnLFxuICAgIGNvZGU6ICdHRlAtMDcnLFxuICAgIHRpdGxlOiAnSGVsaXggS2luayBBbm9tYWx5JyxcbiAgICBjYXVzZTogJ0NvcHlpbmcgZXJyb3IgaW4gdGhlIGFscGhhLWhlbGl4IHN1cHBvcnQgc2NhZmZvbGQnLFxuICAgIGhpbnQ6ICdQcm9saW5lIChQcm8pIGludHJvZHVjZXMgYSByaWdpZCBraW5rIGluIHByb3RlaW4gaGVsaWNlcy4nLFxuICAgIHdpbGREbmE6ICdBVEdHR1RHQUFDVFRUVENBQ1RHR0NHVFQnLFxuICAgIG11dERuYTogICdBVEdHR1RHQUFDQ1RUVENBQ1RHR0NHVFQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlLTA4JyxcbiAgICBjb2RlOiAnR0ZQLTA4JyxcbiAgICB0aXRsZTogJ0xhdGUtU3RhZ2UgQ3V0b2ZmJyxcbiAgICBjYXVzZTogJ0RlYW1pbmF0aW9uIGdsaXRjaCBuZWFyIHRoZSBDLXRlcm1pbmFsIHRhaWwnLFxuICAgIGhpbnQ6ICdFdmVuIGxhdGUgaW4gdGhlIHNlcXVlbmNlLCB0dXJuaW5nIEdsbiBpbnRvIFNUT1AgdHJ1bmNhdGVzIHRoZSBmb2xkLicsXG4gICAgd2lsZERuYTogJ0FUR1RDVFRBQ0dHVEdUR0NBQVRHQ1RUQycsXG4gICAgbXV0RG5hOiAgJ0FUR1RDVFRBQ0dHVEdUR1RBQVRHQ1RUQycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMDknLFxuICAgIGNvZGU6ICdHRlAtMDknLFxuICAgIHRpdGxlOiAnRHVhbCBVViBTdHJpa2UgW01VTFRJXScsXG4gICAgY2F1c2U6ICdUd28gc2ltdWx0YW5lb3VzIFVWIGhpdHMgXHUyMDE0IGNsYXNzaWZ5IHRoZSBkb21pbmFudCBpbXBhY3QhJyxcbiAgICBoaW50OiAnQ29kb24gIzIgaXMgc2lsZW50LCBidXQgY2hlY2sgQ29kb24gIzYgZm9yIGEgZmFyIG1vcmUgc2V2ZXJlIGVmZmVjdC4nLFxuICAgIHdpbGREbmE6ICdBVEdBR1RUQVRHR1RHVFRDQUdUR0NUVFQnLFxuICAgIG11dERuYTogICdBVEdBR0NUQVRHR1RHVFRUQUdUR0NUVFQnLFxuICAgIG11bHRpTm90ZTogJ01VTFRJLU1VVEFUSU9OOiBDbGFzc2lmeSB0aGUgbW9zdCBzZXZlcmUgaW1wYWN0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2UtMTAnLFxuICAgIGNvZGU6ICdHRlAtMTAnLFxuICAgIHRpdGxlOiAnQ29ycnVwdGVkIFNhbXBsZSBbTVVMVEldJyxcbiAgICBjYXVzZTogJ1BvaW50IGVycm9yICsgZGVsZXRpb24gXHUyMDE0IGNsYXNzaWZ5IHRoZSBkb21pbmFudCBpbXBhY3QhJyxcbiAgICBoaW50OiAnQSBzdWJzdGl0dXRpb24gQU5EIGEgYmFzZSBkZWxldGlvbiBvY2N1cnJlZC4gV2hpY2ggYnJlYWtzIHRoZSB3aG9sZSByZWFkaW5nIGZyYW1lPycsXG4gICAgd2lsZERuYTogJ0FUR0dHQUFHVFRBVEdHVEdUR0FBR1RUQycsXG4gICAgbXV0RG5hOiAgJ0FUR0NHQUFHVFRUR0dUR1RHQUFHVFRDJyxcbiAgICBpbmRlbEtpbmQ6ICdkZWxldGlvbicsXG4gICAgaW5kZWxQb3NpdGlvbjogMTAsXG4gICAgbXVsdGlOb3RlOiAnTVVMVEktTVVUQVRJT046IENsYXNzaWZ5IHRoZSBtb3N0IHNldmVyZSBpbXBhY3QhJyxcbiAgfSxcbl07XG5cbmNvbnN0IE1PVElGX1BPT0wgPSBbXG4gICdBVEdBR1RUQVRHR1RHVFRDQUdUR0NUVFQnLFxuICAnQVRHQUNUR0dBVEFDR1RUQ0NHQUFBVEdDJyxcbiAgJ0FUR0NUVEdHQ0FHVFRBVEdHVENDQUdBQScsXG4gICdBVEdHR1RHQUFDVFRUVENBQ1RHR0NHVFQnLFxuICAnQVRHVENUVEFDR0dUR1RHQ0FBVEdDVFRDJyxcbiAgJ0FUR0dHQUFHVFRBVEdHVEdUR0FBR1RUQycsXG4gICdBVEdBR0NUQUNHR0FHVFRDQUdUR1RUVEMnLFxuXTtcblxuY29uc3QgU1RPUF9DT0RPTlMgPSBbJ1RBQScsICdUQUcnLCAnVEdBJ107XG5cbmZ1bmN0aW9uIHBpY2tSYW5kb208VD4oYXJyOiBUW10pOiBUIHtcbiAgcmV0dXJuIGFycltNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBhcnIubGVuZ3RoKV07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUVuZGxlc3NDYXNlKHJvdW5kTnVtOiBudW1iZXIpOiBDYXNlU2FtcGxlIHtcbiAgY29uc3Qgd2lsZERuYSA9IHBpY2tSYW5kb20oTU9USUZfUE9PTCk7XG4gIGNvbnN0IHRhcmdldHM6IE11dGF0aW9uVHlwZVtdID0gWydzaWxlbnQnLCAnbWlzc2Vuc2UnLCAnbm9uc2Vuc2UnLCAnZnJhbWVzaGlmdCddO1xuICBjb25zdCBjaG9zZW5UeXBlID0gdGFyZ2V0c1socm91bmROdW0gKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA0KSkgJSA0XTtcbiAgY29uc3QgY29kZSA9IGBSVU4tJHtTdHJpbmcocm91bmROdW0pLnBhZFN0YXJ0KDIsICcwJyl9YDtcblxuICAvLyBQaWNrIGEgY29kb24gaW5kZXggZnJvbSAxLi42IChuZXZlciBicmVhayBNZXQgU1RBUlQgYXQgMClcbiAgY29uc3QgY29kb25JbmRpY2VzID0gWzEsIDIsIDMsIDQsIDUsIDZdO1xuXG4gIGlmIChjaG9zZW5UeXBlID09PSAnc2lsZW50Jykge1xuICAgIGZvciAoY29uc3QgY0lkeCBvZiBjb2RvbkluZGljZXMuc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KSkge1xuICAgICAgY29uc3Qgb3JpZyA9IHdpbGREbmEuc2xpY2UoY0lkeCAqIDMsIGNJZHggKiAzICsgMyk7XG4gICAgICBjb25zdCBvcmlnQUEgPSBDT0RPTl9UT19BQVtvcmlnXTtcbiAgICAgIGNvbnN0IGFsdHMgPSBPYmplY3Qua2V5cyhDT0RPTl9UT19BQSkuZmlsdGVyKFxuICAgICAgICAoaykgPT4gQ09ET05fVE9fQUFba10gPT09IG9yaWdBQSAmJiBrICE9PSBvcmlnXG4gICAgICApO1xuICAgICAgaWYgKGFsdHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCByZXAgPSBwaWNrUmFuZG9tKGFsdHMpO1xuICAgICAgICBjb25zdCBtdXREbmEgPSB3aWxkRG5hLnNsaWNlKDAsIGNJZHggKiAzKSArIHJlcCArIHdpbGREbmEuc2xpY2UoY0lkeCAqIDMgKyAzKTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBpZDogYHJ1bi0ke3JvdW5kTnVtfWAsXG4gICAgICAgICAgY29kZSxcbiAgICAgICAgICB0aXRsZTogJ0xpdmUgU2VxdWVuY2luZyBTYW1wbGUnLFxuICAgICAgICAgIGNhdXNlOiAnQXV0b21hdGVkIFVWIHN0cmVzcyBzY2FuJyxcbiAgICAgICAgICBoaW50OiAnQ29tcGFyZSB0aGUgYW1pbm8gYWNpZHMgY2FyZWZ1bGx5IScsXG4gICAgICAgICAgd2lsZERuYSxcbiAgICAgICAgICBtdXREbmEsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgaWYgKGNob3NlblR5cGUgPT09ICdub25zZW5zZScpIHtcbiAgICAvLyBGaW5kIGEgY29kb24gMSBiYXNlIGF3YXkgZnJvbSBhIFNUT1AgY29kb24sIG9yIHJlcGxhY2UgYSBtaWRkbGUgY29kb24gd2l0aCBTVE9QXG4gICAgZm9yIChjb25zdCBjSWR4IG9mIFsyLCAzLCA0LCA1LCA2XS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpKSB7XG4gICAgICBjb25zdCBvcmlnID0gd2lsZERuYS5zbGljZShjSWR4ICogMywgY0lkeCAqIDMgKyAzKTtcbiAgICAgIGZvciAoY29uc3Qgc3RvcCBvZiBTVE9QX0NPRE9OUykge1xuICAgICAgICBsZXQgZGlmZnMgPSAwO1xuICAgICAgICBmb3IgKGxldCBiID0gMDsgYiA8IDM7IGIrKykgaWYgKG9yaWdbYl0gIT09IHN0b3BbYl0pIGRpZmZzKys7XG4gICAgICAgIGlmIChkaWZmcyA9PT0gMSkge1xuICAgICAgICAgIGNvbnN0IG11dERuYSA9IHdpbGREbmEuc2xpY2UoMCwgY0lkeCAqIDMpICsgc3RvcCArIHdpbGREbmEuc2xpY2UoY0lkeCAqIDMgKyAzKTtcbiAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgaWQ6IGBydW4tJHtyb3VuZE51bX1gLFxuICAgICAgICAgICAgY29kZSxcbiAgICAgICAgICAgIHRpdGxlOiAnTGl2ZSBTZXF1ZW5jaW5nIFNhbXBsZScsXG4gICAgICAgICAgICBjYXVzZTogJ0FjdXRlIFVWIG51Y2xlb3RpZGUgZGFtYWdlJyxcbiAgICAgICAgICAgIGhpbnQ6ICdDaGVjayBmb3IgcHJlbWF0dXJlIHRlcm1pbmF0aW9uIScsXG4gICAgICAgICAgICB3aWxkRG5hLFxuICAgICAgICAgICAgbXV0RG5hLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgY0lkeCA9IDM7XG4gICAgY29uc3QgbXV0RG5hID0gd2lsZERuYS5zbGljZSgwLCBjSWR4ICogMykgKyAnVEFBJyArIHdpbGREbmEuc2xpY2UoY0lkeCAqIDMgKyAzKTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGBydW4tJHtyb3VuZE51bX1gLFxuICAgICAgY29kZSxcbiAgICAgIHRpdGxlOiAnTGl2ZSBTZXF1ZW5jaW5nIFNhbXBsZScsXG4gICAgICBjYXVzZTogJ0FjdXRlIFVWIG51Y2xlb3RpZGUgZGFtYWdlJyxcbiAgICAgIGhpbnQ6ICdDaGVjayBmb3IgcHJlbWF0dXJlIHRlcm1pbmF0aW9uIScsXG4gICAgICB3aWxkRG5hLFxuICAgICAgbXV0RG5hLFxuICAgIH07XG4gIH1cblxuICBpZiAoY2hvc2VuVHlwZSA9PT0gJ2ZyYW1lc2hpZnQnKSB7XG4gICAgY29uc3QgaXNJbnMgPSBNYXRoLnJhbmRvbSgpIDwgMC41O1xuICAgIGNvbnN0IHBvcyA9IDQgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA5KTsgLy8gYmFzZXMgNC4uMTJcbiAgICBpZiAoaXNJbnMpIHtcbiAgICAgIGNvbnN0IGJhc2UgPSBwaWNrUmFuZG9tKEJBU0VTKTtcbiAgICAgIGNvbnN0IG11dERuYSA9IHdpbGREbmEuc2xpY2UoMCwgcG9zKSArIGJhc2UgKyB3aWxkRG5hLnNsaWNlKHBvcyk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogYHJ1bi0ke3JvdW5kTnVtfWAsXG4gICAgICAgIGNvZGUsXG4gICAgICAgIHRpdGxlOiAnTGl2ZSBTZXF1ZW5jaW5nIFNhbXBsZScsXG4gICAgICAgIGNhdXNlOiAnUmVwbGljYXRpb24gcG9seW1lcmFzZSBpbnNlcnRpb24gKCsxKScsXG4gICAgICAgIGhpbnQ6ICdDaGVjayBzZXF1ZW5jZSBsZW5ndGggYW5kIGRvd25zdHJlYW0gY29kb25zIScsXG4gICAgICAgIHdpbGREbmEsXG4gICAgICAgIG11dERuYSxcbiAgICAgICAgaW5kZWxLaW5kOiAnaW5zZXJ0aW9uJyxcbiAgICAgICAgaW5kZWxQb3NpdGlvbjogcG9zLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbXV0RG5hID0gd2lsZERuYS5zbGljZSgwLCBwb3MpICsgd2lsZERuYS5zbGljZShwb3MgKyAxKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlkOiBgcnVuLSR7cm91bmROdW19YCxcbiAgICAgICAgY29kZSxcbiAgICAgICAgdGl0bGU6ICdMaXZlIFNlcXVlbmNpbmcgU2FtcGxlJyxcbiAgICAgICAgY2F1c2U6ICdSZXBsaWNhdGlvbiBzdHJhbmQgc2xpcHBhZ2UgKC0xKScsXG4gICAgICAgIGhpbnQ6ICdDaGVjayBzZXF1ZW5jZSBsZW5ndGggYW5kIGRvd25zdHJlYW0gY29kb25zIScsXG4gICAgICAgIHdpbGREbmEsXG4gICAgICAgIG11dERuYSxcbiAgICAgICAgaW5kZWxLaW5kOiAnZGVsZXRpb24nLFxuICAgICAgICBpbmRlbFBvc2l0aW9uOiBwb3MsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIC8vIE1pc3NlbnNlIGZhbGxiYWNrXG4gIGNvbnN0IGNJZHggPSBwaWNrUmFuZG9tKGNvZG9uSW5kaWNlcyk7XG4gIGNvbnN0IG9yaWcgPSB3aWxkRG5hLnNsaWNlKGNJZHggKiAzLCBjSWR4ICogMyArIDMpO1xuICBjb25zdCBvcmlnQUEgPSBDT0RPTl9UT19BQVtvcmlnXTtcbiAgY29uc3QgY2FuZGlkYXRlczogc3RyaW5nW10gPSBbXTtcbiAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICBmb3IgKGNvbnN0IGJhc2Ugb2YgQkFTRVMpIHtcbiAgICAgIGlmIChiYXNlID09PSBvcmlnW2JdKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGNhbmQgPSBvcmlnLnNsaWNlKDAsIGIpICsgYmFzZSArIG9yaWcuc2xpY2UoYiArIDEpO1xuICAgICAgY29uc3QgY2FuZEFBID0gQ09ET05fVE9fQUFbY2FuZF07XG4gICAgICBpZiAoY2FuZEFBICYmIGNhbmRBQSAhPT0gb3JpZ0FBICYmIGNhbmRBQSAhPT0gJ1NUT1AnKSB7XG4gICAgICAgIGNhbmRpZGF0ZXMucHVzaChjYW5kKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgY29uc3QgcmVwID0gY2FuZGlkYXRlcy5sZW5ndGggPiAwID8gcGlja1JhbmRvbShjYW5kaWRhdGVzKSA6ICdDQVQnO1xuICBjb25zdCBtdXREbmEgPSB3aWxkRG5hLnNsaWNlKDAsIGNJZHggKiAzKSArIHJlcCArIHdpbGREbmEuc2xpY2UoY0lkeCAqIDMgKyAzKTtcbiAgcmV0dXJuIHtcbiAgICBpZDogYHJ1bi0ke3JvdW5kTnVtfWAsXG4gICAgY29kZSxcbiAgICB0aXRsZTogJ0xpdmUgU2VxdWVuY2luZyBTYW1wbGUnLFxuICAgIGNhdXNlOiAnUG9pbnQgc3Vic3RpdHV0aW9uIGRldGVjdGVkJyxcbiAgICBoaW50OiAnTG9vayBmb3IgYSBzaW5nbGUgYWx0ZXJlZCBhbWlubyBhY2lkIHJlc2lkdWUuJyxcbiAgICB3aWxkRG5hLFxuICAgIG11dERuYSxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IExBQl9CQURHRVM6IEJhZGdlRGVmW10gPSBbXG4gIHsgaWQ6ICdmaXJzdF9zY2FuJywgdGl0bGU6ICdDb2RvbiBTY291dCcsIGRlc2M6ICdDb21wbGV0ZSB5b3VyIGZpcnN0IGFjY3VyYXRlIGRpYWdub3NpcycsIHRpZXI6ICdicm9uemUnIH0sXG4gIHsgaWQ6ICdzdHJlYWtfNScsIHRpdGxlOiAnU3RyZWFrIEFuYWx5c3QnLCBkZXNjOiAnUmVhY2ggYSA1eCBkaWFnbm9zdGljIGFjY3VyYWN5IHN0cmVhaycsIHRpZXI6ICdzaWx2ZXInIH0sXG4gIHsgaWQ6ICdmcmFtZV9odW50ZXInLCB0aXRsZTogJ0ZyYW1lIFRyYWNrZXInLCBkZXNjOiAnQ29ycmVjdGx5IGRpYWdub3NlIGEgRnJhbWVzaGlmdCBpbmRlbCcsIHRpZXI6ICdzaWx2ZXInIH0sXG4gIHsgaWQ6ICdjaHJvbW9waG9yZV9zYXZlcicsIHRpdGxlOiAnR0ZQIFJlc3RvcmVyJywgZGVzYzogJ1JlcGFpciBhIGJyb2tlbiBzZXF1ZW5jZSBiYWNrIHRvIDEwMCUgZ2xvdycsIHRpZXI6ICdnb2xkJyB9LFxuICB7IGlkOiAnbXVsdGlfbWFzdGVyJywgdGl0bGU6ICdNdWx0aS1NdXRhbnQgUHJvJywgZGVzYzogJ1NvbHZlIGEgbXVsdGktbXV0YXRpb24gY29ycnVwdGVkIHNhbXBsZScsIHRpZXI6ICdnb2xkJyB9LFxuICB7IGlkOiAnc3BlZWRfc2VxJywgdGl0bGU6ICdDaGllZiBHZW5ldGljaXN0JywgZGVzYzogJ0Vhcm4gYW4gUy1SYW5rIG9uIENhbXBhaWduIG9yIFRpbWUgVHJpYWwnLCB0aWVyOiAncGxhdGludW0nIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVJhbmsoYWNjdXJhY3k6IG51bWJlciwgc2NvcmU6IG51bWJlcik6ICdTJyB8ICdBJyB8ICdCJyB8ICdDJyB7XG4gIGlmIChhY2N1cmFjeSA+PSAwLjkyICYmIHNjb3JlID49IDE0MDApIHJldHVybiAnUyc7XG4gIGlmIChhY2N1cmFjeSA+PSAwLjggJiYgc2NvcmUgPj0gOTAwKSByZXR1cm4gJ0EnO1xuICBpZiAoYWNjdXJhY3kgPj0gMC42NSAmJiBzY29yZSA+PSA0NTApIHJldHVybiAnQic7XG4gIHJldHVybiAnQyc7XG59XG4iLCAiaW1wb3J0IHsgQmFkZ2VJZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbXV0YXRpb25fZGV0ZWN0aXZlX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0VGltZVRyaWFsU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGNhc2VzQ2xlYXJlZDogMCxcbiAgYmFkZ2VzOiBbXSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiBzYWZlTG9jYWxHZXQoa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCB1c2UgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cbiAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gIGlmIChtZW0pIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIEpTT04ucGFyc2UobWVtKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBlbmNvZGVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCBlbmNvZGVkKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBlbmNvZGVkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBcdTIwMTQga2VlcCBpbiBtZW1vcnlcbiAgfVxufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgYmFkZ2VzOiBbXSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdmFsaWRCYWRnZXM6IEJhZGdlSWRbXSA9IFtcbiAgICAnZmlyc3Rfc2NhbicsXG4gICAgJ3N0cmVha181JyxcbiAgICAnZnJhbWVfaHVudGVyJyxcbiAgICAnbXVsdGlfbWFzdGVyJyxcbiAgICAnc3BlZWRfc2VxJyxcbiAgICAnY2hyb21vcGhvcmVfc2F2ZXInLFxuICBdO1xuICBjb25zdCBiYWRnZXMgPSBBcnJheS5pc0FycmF5KG9iai5iYWRnZXMpXG4gICAgPyAob2JqLmJhZGdlcy5maWx0ZXIoXG4gICAgICAgIChiKTogYiBpcyBCYWRnZUlkID0+IHR5cGVvZiBiID09PSAnc3RyaW5nJyAmJiB2YWxpZEJhZGdlcy5pbmNsdWRlcyhiIGFzIEJhZGdlSWQpXG4gICAgICApIGFzIEJhZGdlSWRbXSlcbiAgICA6IFtdO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RUaW1lVHJpYWxTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0VGltZVRyaWFsU2NvcmUpXG4gICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdFRpbWVUcmlhbFNjb3JlKSlcbiAgICAgIDogMCxcbiAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5iZXN0U3RyZWFrKSkgOiAwLFxuICAgIGNhc2VzQ2xlYXJlZDogTnVtYmVyLmlzRmluaXRlKG9iai5jYXNlc0NsZWFyZWQpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5jYXNlc0NsZWFyZWQpKSA6IDAsXG4gICAgYmFkZ2VzLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShzYWZlTG9jYWxHZXQoU1RPUkFHRV9LRVkpKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBiZWxvd1xuICAgIH1cbiAgfVxuICBzYWZlTG9jYWxTZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U2F2ZTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU1RPUkFHRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U2F2ZSgpKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IHsgRGlmZkFuYWx5c2lzLCBSZXNpZHVlU3RhdHVzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBWZWMzIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHo6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIE5vZGVSZW5kZXIge1xuICBpbmRleDogbnVtYmVyO1xuICBhYTogc3RyaW5nO1xuICBzdGF0dXM6IFJlc2lkdWVTdGF0dXM7XG4gIHRyYW5zbGF0ZWQ6IGJvb2xlYW47XG4gIHBvczogVmVjMztcbiAgc2NyZWVuWDogbnVtYmVyO1xuICBzY3JlZW5ZOiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG4gIGRlcHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFByb3RlaW5WaWV3cG9ydFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gNjQwO1xuICBwcml2YXRlIGhlaWdodCA9IDM2MDtcbiAgcHJpdmF0ZSBkcHIgPSAxO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHJvdFkgPSAwLjM1O1xuICBwcml2YXRlIHJvdFggPSAwLjIyO1xuICBwcml2YXRlIHRhcmdldFJvdFkgPSAwLjM1O1xuICBwcml2YXRlIHRhcmdldFJvdFggPSAwLjIyO1xuICBwcml2YXRlIGRyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBsYXN0UG9pbnRlclkgPSAwO1xuXG4gIHByaXZhdGUgYW5hbHlzaXM6IERpZmZBbmFseXNpcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNlbGVjdGVkQ29kb24gPSAtMTtcbiAgcHJpdmF0ZSBkaXNwbGF5Rmx1b3Jlc2NlbmNlID0gMTAwO1xuICBwcml2YXRlIHphcEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBtb3RlczogTW90ZVtdID0gW107XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJEb3duQm91bmQ6IChlOiBQb2ludGVyRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZUJvdW5kOiAoZTogUG9pbnRlckV2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUG9pbnRlclVwQm91bmQ6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMTUsXG4gICAgICAgIHZ5OiAtMC4wMDggLSBNYXRoLnJhbmRvbSgpICogMC4wMTYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLm9uUG9pbnRlckRvd25Cb3VuZCA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclggPSBlLmNsaWVudFg7XG4gICAgICB0aGlzLmxhc3RQb2ludGVyWSA9IGUuY2xpZW50WTtcbiAgICB9O1xuICAgIHRoaXMub25Qb2ludGVyTW92ZUJvdW5kID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMubGFzdFBvaW50ZXJYO1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmxhc3RQb2ludGVyWTtcbiAgICAgIHRoaXMubGFzdFBvaW50ZXJYID0gZS5jbGllbnRYO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBlLmNsaWVudFk7XG4gICAgICB0aGlzLnRhcmdldFJvdFkgKz0gZHggKiAwLjAxMjtcbiAgICAgIHRoaXMudGFyZ2V0Um90WCA9IE1hdGgubWF4KC0wLjksIE1hdGgubWluKDAuOSwgdGhpcy50YXJnZXRSb3RYICsgZHkgKiAwLjAxKSk7XG4gICAgfTtcbiAgICB0aGlzLm9uUG9pbnRlclVwQm91bmQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duQm91bmQpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZUJvdW5kKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcEJvdW5kKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duQm91bmQpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZUJvdW5kKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcEJvdW5kKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoY3NzVzogbnVtYmVyLCBjc3NIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoY3NzVyA8PSAwIHx8IGNzc0ggPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IE1hdGguZmxvb3IoY3NzVyk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLmZsb29yKGNzc0gpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gIH1cblxuICBwdWJsaWMgc2V0QW5hbHlzaXMoYW5hbHlzaXM6IERpZmZBbmFseXNpcywgc2VsZWN0ZWRDb2RvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmFseXNpcyA9IGFuYWx5c2lzO1xuICAgIHRoaXMuc2VsZWN0ZWRDb2RvbiA9IHNlbGVjdGVkQ29kb247XG4gIH1cblxuICBwdWJsaWMgc2V0U2VsZWN0ZWRDb2Rvbihjb2RvbkluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ29kb24gPSBjb2RvbkluZGV4O1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJaYXAoKTogdm9pZCB7XG4gICAgdGhpcy56YXBGbGFzaCA9IDEuMDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMudGltZSArPSBzYWZlRHQ7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nKSB7XG4gICAgICB0aGlzLnRhcmdldFJvdFkgKz0gc2FmZUR0ICogMC40MjtcbiAgICB9XG4gICAgdGhpcy5yb3RZICs9ICh0aGlzLnRhcmdldFJvdFkgLSB0aGlzLnJvdFkpICogTWF0aC5taW4oMSwgc2FmZUR0ICogOCk7XG4gICAgdGhpcy5yb3RYICs9ICh0aGlzLnRhcmdldFJvdFggLSB0aGlzLnJvdFgpICogTWF0aC5taW4oMSwgc2FmZUR0ICogOCk7XG5cbiAgICBjb25zdCB0YXJnZXRGbHVvID0gdGhpcy5hbmFseXNpcyA/IHRoaXMuYW5hbHlzaXMuZmx1b3Jlc2NlbmNlIDogMTAwO1xuICAgIHRoaXMuZGlzcGxheUZsdW9yZXNjZW5jZSArPSAodGFyZ2V0Rmx1byAtIHRoaXMuZGlzcGxheUZsdW9yZXNjZW5jZSkgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiA1KTtcblxuICAgIGlmICh0aGlzLnphcEZsYXNoID4gMCkge1xuICAgICAgdGhpcy56YXBGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuemFwRmxhc2ggLSBzYWZlRHQgKiAyLjgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIHNhZmVEdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogc2FmZUR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSB7XG4gICAgICAgIG0ueSA9IDEuMDU7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTAuMDUpIG0ueCA9IDEuMDU7XG4gICAgICBpZiAobS54ID4gMS4wNSkgbS54ID0gLTAuMDU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBEZWVwIGNsaW5pY2FsIGNyeW8tY2hhbWJlciBiYWNrZHJvcFxuICAgIGNvbnN0IGJnR3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41NSwgaCAqIDAuNDUsIDE2LCB3ICogMC41LCBoICogMC41LCBNYXRoLm1heCh3LCBoKSAqIDAuOCk7XG4gICAgYmdHcmFkLmFkZENvbG9yU3RvcCgwLCAnIzEyMjIzZCcpO1xuICAgIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJyMwYjE1MjgnKTtcbiAgICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDcwZDE5Jyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJnR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgY2xpbmljYWwgY29vcmRpbmF0ZSBncmlkXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA2NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHN0ZXAgPSAyODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IHN0ZXA7IHggPCB3OyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMCk7XG4gICAgICBjdHgubGluZVRvKHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gc3RlcDsgeSA8IGg7IHkgKz0gc3RlcCkge1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IGltcGFjdCA9IHRoaXMuYW5hbHlzaXM/LmltcGFjdCA/PyAnd2lsZHR5cGUnO1xuICAgIGNvbnN0IGZsdW8gPSB0aGlzLmRpc3BsYXlGbHVvcmVzY2VuY2UgLyAxMDA7XG5cbiAgICAvLyAyLiBBbWJpZW50IGJpb2x1bWluZXNjZW50IG1vdGVzXG4gICAgY29uc3QgbW90ZUNvbG9yID0gdGhpcy5nZXRHbG93Q29sb3IoaW1wYWN0LCAwLjU1ICogTWF0aC5tYXgoMC4yLCBmbHVvKSk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lICogMi40ICsgbS5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gbW90ZUNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gKDAuMTggKyAwLjQ1ICogcHVsc2UpICogTWF0aC5tYXgoMC4yNSwgZmx1byk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcblxuICAgIC8vIExheW91dCBzcGxpdDogSmVsbHlmaXNoIHNwZWNpbWVuIG9uIGxlZnQgKH4zNCUpLCAzRCBwcm90ZWluIGNoYWluIG9uIHJpZ2h0ICh+NjYlKVxuICAgIGNvbnN0IGplbGx5WCA9IHcgKiAwLjI0O1xuICAgIGNvbnN0IGplbGx5WSA9IGggKiAwLjQ1O1xuICAgIGNvbnN0IGplbGx5U2NhbGUgPSBNYXRoLm1pbih3ICogMC4yMiwgaCAqIDAuMzQpO1xuXG4gICAgY29uc3QgcHJvdGVpblggPSB3ICogMC42NjtcbiAgICBjb25zdCBwcm90ZWluWSA9IGggKiAwLjQ3O1xuICAgIGNvbnN0IHByb3RlaW5TY2FsZSA9IE1hdGgubWluKHcgKiAwLjI4LCBoICogMC4zNik7XG5cbiAgICAvLyBEaXZpZGVyIHRlbGVtZXRyeSBsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE0KSc7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA2XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odyAqIDAuNDQsIDI0KTtcbiAgICBjdHgubGluZVRvKHcgKiAwLjQ0LCBoIC0gMzYpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gMy4gRHJhdyBCaW9sdW1pbmVzY2VudCBKZWxseWZpc2ggU3BlY2ltZW5cbiAgICB0aGlzLmRyYXdKZWxseWZpc2goY3R4LCBqZWxseVgsIGplbGx5WSwgamVsbHlTY2FsZSwgaW1wYWN0LCBmbHVvKTtcblxuICAgIC8vIDQuIERyYXcgM0QtUHJvamVjdGVkIFJvdGF0aW5nIFByb3RlaW4gRm9sZGluZyBDaGFpblxuICAgIHRoaXMuZHJhd1Byb3RlaW4zRChjdHgsIHByb3RlaW5YLCBwcm90ZWluWSwgcHJvdGVpblNjYWxlLCBpbXBhY3QpO1xuXG4gICAgLy8gNS4gQm90dG9tIEZsdW9yZXNjZW5jZSBPc2NpbGxvc2NvcGUgJiBMYWJlbHNcbiAgICB0aGlzLmRyYXdUZWxlbWV0cnlTdHJpcChjdHgsIHcsIGgsIGltcGFjdCwgZmx1byk7XG5cbiAgICAvLyA2LiBVViBaYXAgRmxhc2hcbiAgICBpZiAodGhpcy56YXBGbGFzaCA+IDApIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgxOTIsIDEzMiwgMjUyLCAke3RoaXMuemFwRmxhc2ggKiAwLjMyfSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEdsb3dDb2xvcihpbXBhY3Q6IERpZmZBbmFseXNpc1snaW1wYWN0J10sIGFscGhhOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIHN3aXRjaCAoaW1wYWN0KSB7XG4gICAgICBjYXNlICd3aWxkdHlwZSc6XG4gICAgICBjYXNlICdzaWxlbnQnOlxuICAgICAgICByZXR1cm4gYHJnYmEoNDUsIDIxMiwgMTkxLCAke2FscGhhfSlgOyAvLyBCcmlnaHQgY3lhbi9lbWVyYWxkIEdGUFxuICAgICAgY2FzZSAnbWlzc2Vuc2UnOlxuICAgICAgICByZXR1cm4gYHJnYmEoMjUxLCAxOTEsIDM2LCAke2FscGhhfSlgOyAvLyBTaGlmdGVkIGFtYmVyL2dvbGRcbiAgICAgIGNhc2UgJ25vbnNlbnNlJzpcbiAgICAgICAgcmV0dXJuIGByZ2JhKDE0OCwgMTYzLCAxODQsICR7YWxwaGF9KWA7IC8vIERpbW1lZCBzbGF0ZS1ibHVlXG4gICAgICBjYXNlICdmcmFtZXNoaWZ0JzpcbiAgICAgICAgcmV0dXJuIGByZ2JhKDI1MSwgMTEzLCAxMzMsICR7YWxwaGF9KWA7IC8vIENvcnJ1cHRlZCBjb3JhbC9yZWRcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdKZWxseWZpc2goXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIGltcGFjdDogRGlmZkFuYWx5c2lzWydpbXBhY3QnXSxcbiAgICBmbHVvOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMudGltZTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0ICogMi4xKSAqIChyYWRpdXMgKiAwLjA4KTtcbiAgICBjb25zdCBjb250cmFjdCA9IE1hdGguc2luKHQgKiAyLjEgLSAwLjYpICogMC4wODtcbiAgICBjb25zdCByeCA9IHJhZGl1cyAqICgwLjc2ICsgY29udHJhY3QpO1xuICAgIGNvbnN0IHJ5ID0gcmFkaXVzICogKDAuNTggLSBjb250cmFjdCAqIDAuNik7XG4gICAgY29uc3QgeSA9IGN5ICsgYm9iIC0gcmFkaXVzICogMC4xMjtcblxuICAgIC8vIEZsaWNrZXIgZm9yIG5vbnNlbnNlL2ZyYW1lc2hpZnRcbiAgICBsZXQgZmxpY2tlciA9IDE7XG4gICAgaWYgKGltcGFjdCA9PT0gJ25vbnNlbnNlJykge1xuICAgICAgZmxpY2tlciA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odCAqIDE0KSAqIE1hdGguY29zKHQgKiA1LjMpO1xuICAgIH0gZWxzZSBpZiAoaW1wYWN0ID09PSAnZnJhbWVzaGlmdCcpIHtcbiAgICAgIGZsaWNrZXIgPSBNYXRoLnNpbih0ICogMjIpID4gMC42NSA/IDAuODUgOiAwLjE2O1xuICAgIH1cblxuICAgIGNvbnN0IGdsb3dTdHJlbmd0aCA9IE1hdGgubWF4KDAuMDgsIGZsdW8gKiBmbGlja2VyKTtcblxuICAgIC8vIE91dGVyIGJpb2x1bWluZXNjZW50IGF1cmFcbiAgICBjb25zdCBhdXJhID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCB5LCByeCAqIDAuMSwgY3gsIHksIHJhZGl1cyAqIDEuNDUpO1xuICAgIGlmIChpbXBhY3QgPT09ICd3aWxkdHlwZScgfHwgaW1wYWN0ID09PSAnc2lsZW50Jykge1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgYHJnYmEoNTIsIDIxMSwgMTUzLCAkezAuNDIgKiBnbG93U3RyZW5ndGh9KWApO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC4xOCAqIGdsb3dTdHJlbmd0aH0pYCk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMSwgMTgsIDMyLCAwKScpO1xuICAgIH0gZWxzZSBpZiAoaW1wYWN0ID09PSAnbWlzc2Vuc2UnKSB7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTEsIDE5MSwgMzYsICR7MC4zNiAqIGdsb3dTdHJlbmd0aH0pYCk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDI0NCwgMTE0LCAxODIsICR7MC4xNiAqIGdsb3dTdHJlbmd0aH0pYCk7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMSwgMTgsIDMyLCAwKScpO1xuICAgIH0gZWxzZSBpZiAoaW1wYWN0ID09PSAnbm9uc2Vuc2UnKSB7XG4gICAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxMjUsIDIxMSwgMjUyLCAkezAuMjIgKiBnbG93U3RyZW5ndGh9KWApO1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTEsIDE4LCAzMiwgMCknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVyYS5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjUxLCAxMTMsIDEzMywgJHswLjI1ICogZ2xvd1N0cmVuZ3RofSlgKTtcbiAgICAgIGF1cmEuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDExLCAxOCwgMzIsIDApJyk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBhdXJhO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCB5LCByYWRpdXMgKiAxLjQ1LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFRyYWlsaW5nIHRlbnRhY2xlc1xuICAgIGNvbnN0IHRlbnRhY2xlQ291bnQgPSA3O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGVudGFjbGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBub3JtID0gKGkgLyAodGVudGFjbGVDb3VudCAtIDEpKSAqIDIgLSAxO1xuICAgICAgY29uc3Qgc3RhcnRYID0gY3ggKyBub3JtICogcnggKiAwLjcyO1xuICAgICAgY29uc3Qgc3RhcnRZID0geSArIHJ5ICogMC4zNTtcbiAgICAgIGNvbnN0IGxlbiA9IHJhZGl1cyAqICgwLjk1ICsgKDEgLSBNYXRoLmFicyhub3JtKSkgKiAwLjQyKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPD0gNjsgcysrKSB7XG4gICAgICAgIGNvbnN0IHAgPSBzIC8gNjtcbiAgICAgICAgY29uc3Qgc3dheSA9XG4gICAgICAgICAgTWF0aC5zaW4odCAqIDIuOCAtIHAgKiAzLjQgKyBpICogMC45KSAqIChyYWRpdXMgKiAwLjEzICogcCkgK1xuICAgICAgICAgIChpbXBhY3QgPT09ICdmcmFtZXNoaWZ0JyA/IE1hdGguc2luKHQgKiAxNyArIGkgKiAzKSAqIDMgOiAwKTtcbiAgICAgICAgY3R4LmxpbmVUbyhzdGFydFggKyBzd2F5LCBzdGFydFkgKyBsZW4gKiBwKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuZ2V0R2xvd0NvbG9yKGltcGFjdCwgKDAuMjggKyAwLjQ1ICogZ2xvd1N0cmVuZ3RoKSAqICgxIC0gTWF0aC5hYnMobm9ybSkgKiAwLjMpKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpID09PSAzID8gMi40IDogMS41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFRyYW5zbHVjZW50IHVtYnJlbGxhIGJlbGxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4IC0gcngsIHkgKyByeSAqIDAuMzYpO1xuICAgIGN0eC5iZXppZXJDdXJ2ZVRvKFxuICAgICAgY3ggLSByeCAqIDEuMDUsXG4gICAgICB5IC0gcnkgKiAxLjA4LFxuICAgICAgY3ggKyByeCAqIDEuMDUsXG4gICAgICB5IC0gcnkgKiAxLjA4LFxuICAgICAgY3ggKyByeCxcbiAgICAgIHkgKyByeSAqIDAuMzZcbiAgICApO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCB5ICsgcnkgKiAwLjYyLCBjeCAtIHJ4LCB5ICsgcnkgKiAwLjM2KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjb25zdCBiZWxsR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCwgeSAtIHJ5LCBjeCwgeSArIHJ5ICogMC41KTtcbiAgICBpZiAoaW1wYWN0ID09PSAnd2lsZHR5cGUnIHx8IGltcGFjdCA9PT0gJ3NpbGVudCcpIHtcbiAgICAgIGJlbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgxMTAsIDIzMSwgMTgzLCAkezAuNzIgKiBnbG93U3RyZW5ndGggKyAwLjE1fSlgKTtcbiAgICAgIGJlbGxHcmFkLmFkZENvbG9yU3RvcCgwLjU1LCBgcmdiYSgzNCwgMjExLCAyMzgsICR7MC40MiAqIGdsb3dTdHJlbmd0aCArIDAuMTJ9KWApO1xuICAgICAgYmVsbEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDE0LCAxMTYsIDE0NCwgJHswLjIyICogZ2xvd1N0cmVuZ3RoICsgMC4wOH0pYCk7XG4gICAgfSBlbHNlIGlmIChpbXBhY3QgPT09ICdtaXNzZW5zZScpIHtcbiAgICAgIGJlbGxHcmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTMsIDIyNCwgNzEsICR7MC42NSAqIGdsb3dTdHJlbmd0aCArIDAuMTV9KWApO1xuICAgICAgYmVsbEdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGByZ2JhKDI0NCwgMTE0LCAxODIsICR7MC4zOCAqIGdsb3dTdHJlbmd0aCArIDAuMTJ9KWApO1xuICAgICAgYmVsbEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDEzMSwgMjQsIDY3LCAkezAuMiAqIGdsb3dTdHJlbmd0aCArIDAuMDh9KWApO1xuICAgIH0gZWxzZSBpZiAoaW1wYWN0ID09PSAnbm9uc2Vuc2UnKSB7XG4gICAgICBiZWxsR3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMTQ4LCAxNjMsIDE4NCwgJHswLjQ1ICogZ2xvd1N0cmVuZ3RoICsgMC4xNX0pYCk7XG4gICAgICBiZWxsR3JhZC5hZGRDb2xvclN0b3AoMSwgYHJnYmEoMzAsIDQxLCA1OSwgMC4yNSlgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYmVsbEdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1MSwgMTEzLCAxMzMsICR7MC40NSAqIGdsb3dTdHJlbmd0aCArIDAuMTR9KWApO1xuICAgICAgYmVsbEdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDUxLCAyMCwgMzIsIDAuMjgpYCk7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSBiZWxsR3JhZDtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5nZXRHbG93Q29sb3IoaW1wYWN0LCAwLjUgKyAwLjUgKiBnbG93U3RyZW5ndGgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgZ2xvd2luZyBHRlAgcmFkaWFsIHJpYnNcbiAgICBmb3IgKGxldCByID0gLTI7IHIgPD0gMjsgcisrKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4LCB5IC0gcnkgKiAwLjY1KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4ICsgciAqIHJ4ICogMC4zMiwgeSAtIHJ5ICogMC4xLCBjeCArIHIgKiByeCAqIDAuMzgsIHkgKyByeSAqIDAuNDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdGhpcy5nZXRHbG93Q29sb3IoaW1wYWN0LCAwLjIgKyAwLjQ1ICogZ2xvd1N0cmVuZ3RoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjE7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyBHRlAgY29yZSBudWNsZXVzIGluc2lkZSBiZWxsXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIHkgLSByeSAqIDAuMTQsIHJ4ICogMC4yMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB0aGlzLmdldEdsb3dDb2xvcihpbXBhY3QsIDAuMjIgKyAwLjYyICogZ2xvd1N0cmVuZ3RoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBMYWJlbCBhYm92ZSBzcGVjaW1lblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSB0aGlzLndpZHRoIDwgNDEwID8gJzcwMCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJyA6ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQodGhpcy53aWR0aCA8IDQxMCA/ICdBLiBWSUNUT1JJQScgOiAnU1BFQ0lNRU46IEEuIFZJQ1RPUklBJywgY3gsIDE4KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb3RlaW4zRChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgICBpbXBhY3Q6IERpZmZBbmFseXNpc1snaW1wYWN0J11cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29kb25zID0gdGhpcy5hbmFseXNpcz8ubXV0Q29kb25zID8/IFtdO1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMSwgY29kb25zLmxlbmd0aCk7XG5cbiAgICAvLyBHZW5lcmF0ZSAzRCBmb2xkZWQgY29vcmRpbmF0ZXMgZm9yIGVhY2ggYW1pbm8gYWNpZCByZXNpZHVlXG4gICAgY29uc3QgcmF3UG9pbnRzOiBWZWMzW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSBjb2RvbnNbaV07XG4gICAgICBjb25zdCB1ID0gY291bnQgPiAxID8gaSAvIChjb3VudCAtIDEpIC0gMC41IDogMDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gaSAqIDEuMTg7XG5cbiAgICAgIGxldCB4ID0gTWF0aC5jb3MoYW5nbGUpICogMC42MjtcbiAgICAgIGxldCB5ID0gdSAqIDEuNDU7XG4gICAgICBsZXQgeiA9IE1hdGguc2luKGFuZ2xlKSAqIDAuNjI7XG5cbiAgICAgIGlmIChjPy5zdGF0dXMgPT09ICdtaXNzZW5zZScpIHtcbiAgICAgICAgLy8gU3RydWN0dXJhbCBraW5rL2J1bGdlIG9uIGFsdGVyZWQgcmVzaWR1ZVxuICAgICAgICB4ICs9IE1hdGguY29zKGFuZ2xlKSAqIDAuMjg7XG4gICAgICAgIHogKz0gTWF0aC5zaW4oYW5nbGUpICogMC4yODtcbiAgICAgIH0gZWxzZSBpZiAoYz8uc3RhdHVzID09PSAnZnJhbWVzaGlmdCcpIHtcbiAgICAgICAgLy8gRXJyYXRpYyBqYWdnZWQgbWlzZm9sZGluZyBmb3Igc2hpZnRlZCByZXNpZHVlc1xuICAgICAgICBjb25zdCBjaGFvcyA9IE1hdGguc2luKGkgKiA0LjcgKyAxLjEpICogMC41ODtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4odGhpcy50aW1lICogNiArIGkgKiAyLjMpICogMC4wNjtcbiAgICAgICAgeCA9IE1hdGguY29zKGkgKiAyLjMpICogMC44NSArIGNoYW9zICogMC40NSArIGppdHRlcjtcbiAgICAgICAgeSA9IHUgKiAwLjcyICsgTWF0aC5jb3MoaSAqIDMuMSkgKiAwLjQ4O1xuICAgICAgICB6ID0gTWF0aC5zaW4oaSAqIDIuNykgKiAwLjg1IC0gY2hhb3MgKiAwLjM1O1xuICAgICAgfSBlbHNlIGlmIChjPy5zdGF0dXMgPT09ICd0cnVuY2F0ZWQnKSB7XG4gICAgICAgIC8vIERldGFjaGVkIGRyaWZ0aW5nIHRhaWwgZm9yIHVudHJhbnNsYXRlZCByZXNpZHVlc1xuICAgICAgICB4ICs9IE1hdGguY29zKGFuZ2xlKSAqIDAuMzg7XG4gICAgICAgIHkgKz0gMC4yMiArIE1hdGguc2luKHRoaXMudGltZSAqIDIgKyBpKSAqIDAuMDU7XG4gICAgICB9XG5cbiAgICAgIHJhd1BvaW50cy5wdXNoKHsgeCwgeSwgeiB9KTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGUgYW5kIHBlcnNwZWN0aXZlLXByb2plY3RcbiAgICBjb25zdCBjb3NZID0gTWF0aC5jb3ModGhpcy5yb3RZKTtcbiAgICBjb25zdCBzaW5ZID0gTWF0aC5zaW4odGhpcy5yb3RZKTtcbiAgICBjb25zdCBjb3NYID0gTWF0aC5jb3ModGhpcy5yb3RYKTtcbiAgICBjb25zdCBzaW5YID0gTWF0aC5zaW4odGhpcy5yb3RYKTtcblxuICAgIGNvbnN0IG5vZGVzOiBOb2RlUmVuZGVyW10gPSByYXdQb2ludHMubWFwKChwdCwgaSkgPT4ge1xuICAgICAgLy8gUm90YXRlIFkgdGhlbiBYXG4gICAgICBjb25zdCByeCA9IHB0LnggKiBjb3NZIC0gcHQueiAqIHNpblk7XG4gICAgICBjb25zdCByejEgPSBwdC54ICogc2luWSArIHB0LnogKiBjb3NZO1xuICAgICAgY29uc3QgcnkgPSBwdC55ICogY29zWCAtIHJ6MSAqIHNpblg7XG4gICAgICBjb25zdCByeiA9IHB0LnkgKiBzaW5YICsgcnoxICogY29zWDtcblxuICAgICAgY29uc3QgY2FtRGlzdCA9IDMuMjtcbiAgICAgIGNvbnN0IHBlcnNwID0gY2FtRGlzdCAvIChjYW1EaXN0IC0gcnopO1xuICAgICAgY29uc3QgYyA9IGNvZG9uc1tpXTtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIGFhOiBjPy5hYSA/PyAnTWV0JyxcbiAgICAgICAgc3RhdHVzOiBjPy5zdGF0dXMgPz8gJ25vcm1hbCcsXG4gICAgICAgIHRyYW5zbGF0ZWQ6IGM/LnRyYW5zbGF0ZWQgPz8gdHJ1ZSxcbiAgICAgICAgcG9zOiB7IHg6IHJ4LCB5OiByeSwgejogcnogfSxcbiAgICAgICAgc2NyZWVuWDogY3ggKyByeCAqIHNjYWxlICogcGVyc3AsXG4gICAgICAgIHNjcmVlblk6IGN5ICsgcnkgKiBzY2FsZSAqIHBlcnNwLFxuICAgICAgICBzY2FsZTogcGVyc3AsXG4gICAgICAgIGRlcHRoOiByeixcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICAvLyBEcmF3IHBlcHRpZGUgYmFja2JvbmUgYm9uZHMgZmlyc3RcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5vZGVzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgYSA9IG5vZGVzW2ldO1xuICAgICAgY29uc3QgYiA9IG5vZGVzW2kgKyAxXTtcbiAgICAgIGlmICghYS50cmFuc2xhdGVkIHx8ICFiLnRyYW5zbGF0ZWQgfHwgYS5zdGF0dXMgPT09ICdzdG9wJykge1xuICAgICAgICAvLyBGYWludCBkYXNoZWQgZGV0YWNoZWQgYm9uZCBmb3IgdHJ1bmNhdGVkIGNoYWluXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjIpJztcbiAgICAgICAgY3R4LnNldExpbmVEYXNoKFszLCA0XSk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhhLnNjcmVlblgsIGEuc2NyZWVuWSk7XG4gICAgICAgIGN0eC5saW5lVG8oYi5zY3JlZW5YLCBiLnNjcmVlblkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhdmdTY2FsZSA9IChhLnNjYWxlICsgYi5zY2FsZSkgKiAwLjU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhLnNjcmVlblgsIGEuc2NyZWVuWSk7XG4gICAgICBjdHgubGluZVRvKGIuc2NyZWVuWCwgYi5zY3JlZW5ZKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLjUsIDUuNSAqIGF2Z1NjYWxlKTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGlmIChiLnN0YXR1cyA9PT0gJ2ZyYW1lc2hpZnQnIHx8IGEuc3RhdHVzID09PSAnZnJhbWVzaGlmdCcpIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUxLCAxMTMsIDEzMywgMC43MiknO1xuICAgICAgfSBlbHNlIGlmIChiLnN0YXR1cyA9PT0gJ21pc3NlbnNlJyB8fCBhLnN0YXR1cyA9PT0gJ21pc3NlbnNlJykge1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNzUpJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ1LCAyMTIsIDE5MSwgMC42MiknO1xuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBIeWRyb2dlbiBib25kIGZhaW50IGFyY3MgZm9yIGhlYWx0aHkgZm9sZHNcbiAgICBpZiAoaW1wYWN0ID09PSAnd2lsZHR5cGUnIHx8IGltcGFjdCA9PT0gJ3NpbGVudCcgfHwgaW1wYWN0ID09PSAnbWlzc2Vuc2UnKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjE4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMiwgM10pO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBub2Rlcy5sZW5ndGggLSAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IG5vZGVzW2ldO1xuICAgICAgICBjb25zdCBiID0gbm9kZXNbaSArIDNdO1xuICAgICAgICBpZiAoIWEudHJhbnNsYXRlZCB8fCAhYi50cmFuc2xhdGVkKSBjb250aW51ZTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGEuc2NyZWVuWCwgYS5zY3JlZW5ZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhiLnNjcmVlblgsIGIuc2NyZWVuWSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gRGVwdGgtc29ydCByZXNpZHVlIG5vZGVzIGJhY2stdG8tZnJvbnRcbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4ubm9kZXNdLnNvcnQoKGEsIGIpID0+IGEuZGVwdGggLSBiLmRlcHRoKTtcblxuICAgIGZvciAoY29uc3QgbiBvZiBzb3J0ZWQpIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCg5LCAxNC41ICogbi5zY2FsZSk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gbi5pbmRleCA9PT0gdGhpcy5zZWxlY3RlZENvZG9uO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgaWYgKCFuLnRyYW5zbGF0ZWQpIHtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yODtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcGFsZXR0ZSA9IHRoaXMuZ2V0Tm9kZVBhbGV0dGUobi5zdGF0dXMpO1xuXG4gICAgICAvLyBTZWxlY3RlZCBwdWxzaW5nIHJldGljbGVcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlUiA9IHIgKyA1ICsgTWF0aC5zaW4odGhpcy50aW1lICogNykgKiAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMobi5zY3JlZW5YLCBuLnNjcmVlblksIHB1bHNlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIDNEIHNwaGVyZSBzaGFkaW5nXG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgICBuLnNjcmVlblggLSByICogMC4zMixcbiAgICAgICAgbi5zY3JlZW5ZIC0gciAqIDAuMzIsXG4gICAgICAgIHIgKiAwLjEyLFxuICAgICAgICBuLnNjcmVlblgsXG4gICAgICAgIG4uc2NyZWVuWSxcbiAgICAgICAgclxuICAgICAgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHBhbGV0dGUuaGkpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42NSwgcGFsZXR0ZS5taWQpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgcGFsZXR0ZS5sbyk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhuLnNjcmVlblgsIG4uc2NyZWVuWSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFsZXR0ZS5zdHJva2U7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZCA/IDIgOiAxLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEFtaW5vIGFjaWQgbGFiZWwgaW5zaWRlIHNwaGVyZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDcxMDFmJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDgsIE1hdGgucm91bmQoOS41ICogbi5zY2FsZSkpfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobi5zdGF0dXMgPT09ICdzdG9wJyA/ICdTVE9QJyA6IG4uYWEsIG4uc2NyZWVuWCwgbi5zY3JlZW5ZICsgMC41KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gTGFiZWwgYWJvdmUgcHJvdGVpblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgY3R4LmZvbnQgPSB0aGlzLndpZHRoIDwgNDEwID8gJzcwMCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJyA6ICc3MDAgMTBweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICB0aGlzLndpZHRoIDwgNDEwID8gJzNEIFBST1RFSU4gRk9MRCcgOiAnTElWRSAzRCBQUk9URUlOIEZPTEQgKERSQUcgVE8gT1JCSVQpJyxcbiAgICAgIGN4LFxuICAgICAgMThcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROb2RlUGFsZXR0ZShzdGF0dXM6IFJlc2lkdWVTdGF0dXMpOiB7XG4gICAgaGk6IHN0cmluZztcbiAgICBtaWQ6IHN0cmluZztcbiAgICBsbzogc3RyaW5nO1xuICAgIHN0cm9rZTogc3RyaW5nO1xuICB9IHtcbiAgICBzd2l0Y2ggKHN0YXR1cykge1xuICAgICAgY2FzZSAnbm9ybWFsJzpcbiAgICAgICAgcmV0dXJuIHsgaGk6ICcjYTdmM2QwJywgbWlkOiAnIzJkZDRiZicsIGxvOiAnIzBmNzY2ZScsIHN0cm9rZTogJyM1ZWVhZDQnIH07XG4gICAgICBjYXNlICdzaWxlbnQnOlxuICAgICAgICByZXR1cm4geyBoaTogJyNiYWU2ZmQnLCBtaWQ6ICcjMzhiZGY4JywgbG86ICcjMDM2OWExJywgc3Ryb2tlOiAnIzdkZDNmYycgfTtcbiAgICAgIGNhc2UgJ21pc3NlbnNlJzpcbiAgICAgICAgcmV0dXJuIHsgaGk6ICcjZmVmMDhhJywgbWlkOiAnI2Y1OWUwYicsIGxvOiAnI2I0NTMwOScsIHN0cm9rZTogJyNmZGUwNDcnIH07XG4gICAgICBjYXNlICdzdG9wJzpcbiAgICAgICAgcmV0dXJuIHsgaGk6ICcjZmVjZGQzJywgbWlkOiAnI2Y0M2Y1ZScsIGxvOiAnIzlmMTIzOScsIHN0cm9rZTogJyNmZGE0YWYnIH07XG4gICAgICBjYXNlICdmcmFtZXNoaWZ0JzpcbiAgICAgICAgcmV0dXJuIHsgaGk6ICcjZmVkN2FhJywgbWlkOiAnI2ZiNzE4NScsIGxvOiAnIzlmMTIzOScsIHN0cm9rZTogJyNmZGE0YWYnIH07XG4gICAgICBjYXNlICd0cnVuY2F0ZWQnOlxuICAgICAgICByZXR1cm4geyBoaTogJyNjYmQ1ZTEnLCBtaWQ6ICcjNjQ3NDhiJywgbG86ICcjMzM0MTU1Jywgc3Ryb2tlOiAnIzk0YTNiOCcgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUZWxlbWV0cnlTdHJpcChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGltcGFjdDogRGlmZkFuYWx5c2lzWydpbXBhY3QnXSxcbiAgICBmbHVvOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RyaXBZID0gaCAtIDI0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3LCAxMywgMjUsIDAuNzIpJztcbiAgICBjdHguZmlsbFJlY3QoMCwgc3RyaXBZIC0gNiwgdywgMzApO1xuXG4gICAgLy8gTWluaSBmbHVvcmVzY2VuY2Ugd2F2ZWZvcm0gb24gcmlnaHRcbiAgICBjb25zdCB3YXZlWCA9IHcgKiAwLjQ4O1xuICAgIGNvbnN0IHdhdmVXID0gdyAqIDAuNDg7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQwOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSBpIC8gNDA7XG4gICAgICBjb25zdCB4ID0gd2F2ZVggKyBwICogd2F2ZVc7XG4gICAgICBsZXQgYW1wID0gNyAqIGZsdW87XG4gICAgICBsZXQgZnJlcSA9IDg7XG4gICAgICBpZiAoaW1wYWN0ID09PSAnZnJhbWVzaGlmdCcpIHtcbiAgICAgICAgYW1wID0gNjtcbiAgICAgICAgZnJlcSA9IDI0O1xuICAgICAgfSBlbHNlIGlmIChpbXBhY3QgPT09ICdub25zZW5zZScpIHtcbiAgICAgICAgYW1wID0gMy41O1xuICAgICAgICBmcmVxID0gMTQ7XG4gICAgICB9XG4gICAgICBjb25zdCB5ID1cbiAgICAgICAgc3RyaXBZICtcbiAgICAgICAgOCArXG4gICAgICAgIE1hdGguc2luKHAgKiBmcmVxICsgdGhpcy50aW1lICogNC41KSAqXG4gICAgICAgICAgYW1wICpcbiAgICAgICAgICAoaW1wYWN0ID09PSAnZnJhbWVzaGlmdCcgPyBNYXRoLmNvcyhwICogMTkgLSB0aGlzLnRpbWUgKiA5KSA6IDEpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRoaXMuZ2V0R2xvd0NvbG9yKGltcGFjdCwgMC44NSk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBGbHVvcmVzY2VuY2UgcmVhZG91dCBvbiBsZWZ0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTJlOGYwJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQodGhpcy5kaXNwbGF5Rmx1b3Jlc2NlbmNlKTtcbiAgICBjdHguZmlsbFRleHQoYEJJT0xVTUlORVNDRU5DRTogJHtwY3R9JWAsIDEyLCBzdHJpcFkgKyA4KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBhbmFseXplTXV0YXRpb24sXG4gIEJBU0VTLFxuICBDQU1QQUlHTl9DQVNFUyxcbiAgY29tcHV0ZVJhbmssXG4gIGdlbmVyYXRlRW5kbGVzc0Nhc2UsXG4gIGdldEFsbENvZG9ucyxcbiAgTEFCX0JBREdFUyxcbn0gZnJvbSAnLi9nZW5ldGljcyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVByb2dyZXNzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBQcm90ZWluVmlld3BvcnRSZW5kZXJlciB9IGZyb20gJy4vcHJvdGVpblJlbmRlcmVyJztcbmltcG9ydCB7XG4gIEJhZGdlSWQsXG4gIEJhc2UsXG4gIENhc2VTYW1wbGUsXG4gIERpZmZBbmFseXNpcyxcbiAgR2FtZU1vZGUsXG4gIE11dGF0aW9uVHlwZSxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgTXV0YXRpb25EZXRlY3RpdmVBcHAge1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IExhYkF1ZGlvKGZhbHNlKTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogUHJvdGVpblZpZXdwb3J0UmVuZGVyZXI7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgYmFkZ2VzOiBbXSB9O1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnY2FtcGFpZ24nO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY2FzZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSByb3VuZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50Q2FzZTogQ2FzZVNhbXBsZSA9IENBTVBBSUdOX0NBU0VTWzBdO1xuICBwcml2YXRlIGFuYWx5c2lzOiBEaWZmQW5hbHlzaXM7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFJ1blN0cmVhayA9IDA7XG4gIHByaXZhdGUgY29ycmVjdENvdW50ID0gMDtcbiAgcHJpdmF0ZSB0b3RhbEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IDkwO1xuICBwcml2YXRlIGNhc2VFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBhbnN3ZXJlZEN1cnJlbnQgPSBmYWxzZTtcblxuICBwcml2YXRlIHNlbGVjdGVkQ29kb24gPSAyO1xuICBwcml2YXRlIHNlbGVjdGVkQmFzZSA9IDY7XG4gIHByaXZhdGUgcmVwYWlyUHV6emxlQWN0aXZlID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRpbWVzdGFtcCA9IDA7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHdpbGRTdHJpcEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRTdHJpcEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXNlQ29kZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXNlVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FzZUNhdXNlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpbGRMZW5FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0TGVuRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3RvclJlYWRvdXRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWN0aW9uRGVja0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRGV0YWlsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRFbDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2FuZGJveFRvb2xzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNiQmFzZU51bUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZlN0YXR1c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2ZkNoYWluTGVuRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZmRGVzY0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQcm9ncmVzc0xhYmVsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFByb2dyZXNzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlRWw6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBvcnRPdmVybGF5RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvZG9uTW9kYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFkZ2VzTW9kYWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdHVzRG90RWw6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb3RlaW4tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy53aWxkU3RyaXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aWxkLXN0cmlwJykhO1xuICAgIHRoaXMubXV0U3RyaXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXQtc3RyaXAnKSE7XG4gICAgdGhpcy5jYXNlQ29kZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtY29kZScpITtcbiAgICB0aGlzLmNhc2VUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2UtdGl0bGUnKSE7XG4gICAgdGhpcy5jYXNlQ2F1c2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWNhdXNlJykhO1xuICAgIHRoaXMud2lsZExlbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbGQtbGVuJykhO1xuICAgIHRoaXMubXV0TGVuRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0LWxlbicpITtcbiAgICB0aGlzLmluc3BlY3RvclJlYWRvdXRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItcmVhZG91dCcpITtcbiAgICB0aGlzLmFjdGlvbkRlY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb24tZGVjaycpITtcbiAgICB0aGlzLmZlZWRiYWNrQmFyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFyJykhO1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRpdGxlJykhO1xuICAgIHRoaXMuZmVlZGJhY2tEZXRhaWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1kZXRhaWwnKSE7XG4gICAgdGhpcy5idG5OZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNhbmRib3hUb29sc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NhbmRib3gtdG9vbHMnKSE7XG4gICAgdGhpcy5zYkJhc2VOdW1FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYi1iYXNlLW51bScpITtcbiAgICB0aGlzLnZmU3RhdHVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmYtc3RhdHVzJykhO1xuICAgIHRoaXMudmZDaGFpbkxlbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZmLWNoYWluLWxlbicpITtcbiAgICB0aGlzLnZmRGVzY0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZmLWRlc2MnKSE7XG4gICAgdGhpcy5odWRQcm9ncmVzc0xhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLWxhYmVsJykhO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MnKSE7XG4gICAgdGhpcy5odWRTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmh1ZFN0cmVha0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gICAgdGhpcy5idG5NdXRlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5yZXBvcnRPdmVybGF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LW92ZXJsYXknKSE7XG4gICAgdGhpcy5jb2Rvbk1vZGFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29kb24tbW9kYWwnKSE7XG4gICAgdGhpcy5iYWRnZXNNb2RhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JhZGdlcy1tb2RhbCcpITtcbiAgICB0aGlzLnN0YXR1c0RvdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1kb3QnKSE7XG5cbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFByb3RlaW5WaWV3cG9ydFJlbmRlcmVyKHRoaXMuY2FudmFzKTtcbiAgICB0aGlzLmFuYWx5c2lzID0gYW5hbHl6ZU11dGF0aW9uKHRoaXMuY3VycmVudENhc2Uud2lsZERuYSwgdGhpcy5jdXJyZW50Q2FzZS5tdXREbmEpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5idWlsZENvZG9uQ2hhcnQoKTtcbiAgICB0aGlzLnJlbmRlckJhZGdlc01vZGFsKCk7XG4gICAgdGhpcy5sb2FkQ2FzZShDQU1QQUlHTl9DQVNFU1swXSk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2xvYmFsSGFuZGxlKCk7XG5cbiAgICAvLyBOb24tYmxvY2tpbmcgc2F2ZSBoeWRyYXRpb25cbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobG9hZGVkLm11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgdGhpcy5yZW5kZXJCYWRnZXNNb2RhbCgpO1xuICAgIH0pO1xuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcblxuICAgIHRoaXMubGFzdFRpbWVzdGFtcCA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpKTtcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1jYW1wYWlnbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TW9kZSgnY2FtcGFpZ24nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LXRpbWV0cmlhbCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TW9kZSgndGltZXRyaWFsJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1zYW5kYm94JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8uY2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRNb2RlKCdzYW5kYm94Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBNb2RlIHRhYnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRhYi1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5jbGljaygpO1xuICAgICAgICBjb25zdCBtID0gYnRuLmRhdGFzZXQubW9kZSBhcyBHYW1lTW9kZTtcbiAgICAgICAgaWYgKG0pIHRoaXMuc3RhcnRNb2RlKG0pO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBEaWFnbm9zaXMgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZGlhZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgZ3Vlc3MgPSBidG4uZGF0YXNldC5ndWVzcyBhcyBNdXRhdGlvblR5cGU7XG4gICAgICAgIGlmIChndWVzcykgdGhpcy5zdWJtaXREaWFnbm9zaXMoZ3Vlc3MpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBOZXh0IGNhc2UgYnV0dG9uXG4gICAgdGhpcy5idG5OZXh0RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5jbGljaygpO1xuICAgICAgdGhpcy5hZHZhbmNlQ2FzZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU2FuZGJveCBlZGl0IGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3dhcF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgYmFzZSA9IGJ0bi5kYXRhc2V0LnN3YXAgYXMgQmFzZTtcbiAgICAgICAgaWYgKGJhc2UpIHRoaXMuc2FuZGJveFN3YXBCYXNlKGJhc2UpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLWluc2VydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNhbmRib3hJbnNlcnRCYXNlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLWRlbGV0ZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNhbmRib3hEZWxldGVCYXNlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLXV2JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2FuZGJveFV2WmFwKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLWJyb2tlbicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNhbmRib3hMb2FkUmVwYWlyUHV6emxlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NiLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2FuZGJveFJlc2V0V2lsZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wYmFyIG1vZGFscyAmIG11dGVcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvZG9uLWNoYXJ0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8uY2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlTW9kYWwodGhpcy5jb2Rvbk1vZGFsRWwpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtY29kb24nKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLmNvZG9uTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhZGdlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLnJlbmRlckJhZGdlc01vZGFsKCk7XG4gICAgICB0aGlzLnRvZ2dsZU1vZGFsKHRoaXMuYmFkZ2VzTW9kYWxFbCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1iYWRnZXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLmJhZGdlc01vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NdXRlRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICBzYXZlUHJvZ3Jlc3ModGhpcy5zYXZlKTtcbiAgICB9KTtcblxuICAgIC8vIFJlcG9ydCBvdmVybGF5IGJ1dHRvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8uY2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRNb2RlKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnID8gJ2NhbXBhaWduJyA6IHRoaXMubW9kZSk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nby10aW1ldHJpYWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLmNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TW9kZSgndGltZXRyaWFsJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nby1zYW5kYm94JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5jbGljaygpO1xuICAgICAgdGhpcy5zdGFydE1vZGUoJ3NhbmRib3gnKTtcbiAgICB9KTtcblxuICAgIC8vIENsb3NlIG1vZGFscyBieSBjbGlja2luZyBiYWNrZHJvcFxuICAgIFt0aGlzLmNvZG9uTW9kYWxFbCwgdGhpcy5iYWRnZXNNb2RhbEVsXS5mb3JFYWNoKChtb2RhbCkgPT4ge1xuICAgICAgbW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS50YXJnZXQgPT09IG1vZGFsKSBtb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmNvZG9uTW9kYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5iYWRnZXNNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE1vZGUoJ2NhbXBhaWduJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnYycpIHtcbiAgICAgICAgdGhpcy50b2dnbGVNb2RhbCh0aGlzLmNvZG9uTW9kYWxFbCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zYXZlLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAodGhpcy5tb2RlICE9PSAnc2FuZGJveCcpIHtcbiAgICAgICAgaWYgKCF0aGlzLmFuc3dlcmVkQ3VycmVudCkge1xuICAgICAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLnN1Ym1pdERpYWdub3Npcygnc2lsZW50Jyk7XG4gICAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zdWJtaXREaWFnbm9zaXMoJ21pc3NlbnNlJyk7XG4gICAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zdWJtaXREaWFnbm9zaXMoJ25vbnNlbnNlJyk7XG4gICAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICc0JykgdGhpcy5zdWJtaXREaWFnbm9zaXMoJ2ZyYW1lc2hpZnQnKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZUNhc2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNb2RhbChtb2RhbDogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBpc0hpZGRlbiA9IG1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG4gICAgdGhpcy5jb2Rvbk1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5iYWRnZXNNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmIChpc0hpZGRlbikge1xuICAgICAgbW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBpZiAobW9kYWwgPT09IHRoaXMuY29kb25Nb2RhbEVsKSB0aGlzLmhpZ2hsaWdodENvZG9uQ2hhcnRTZWxlY3Rpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlRWwudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcCcpPy5jbGFzc0xpc3QucmVtb3ZlKCdvbi10aXRsZScpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXBvcnRPdmVybGF5RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb2Rvbk1vZGFsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5iYWRnZXNNb2RhbEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50YWItYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQubW9kZSA9PT0gbW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0UnVuU3RyZWFrID0gMDtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy50b3RhbEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNhc2VJbmRleCA9IDA7XG4gICAgdGhpcy5yb3VuZENvdW50ID0gMTtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gOTA7XG4gICAgdGhpcy5jYXNlRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5hbnN3ZXJlZEN1cnJlbnQgPSBmYWxzZTtcbiAgICB0aGlzLnJlcGFpclB1enpsZUFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgaWYgKG1vZGUgPT09ICdjYW1wYWlnbicpIHtcbiAgICAgIHRoaXMuYWN0aW9uRGVja0VsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zYW5kYm94VG9vbHNFbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmxvYWRDYXNlKENBTVBBSUdOX0NBU0VTWzBdKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICd0aW1ldHJpYWwnKSB7XG4gICAgICB0aGlzLmFjdGlvbkRlY2tFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2FuZGJveFRvb2xzRWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5sb2FkQ2FzZShnZW5lcmF0ZUVuZGxlc3NDYXNlKDEpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2FuZGJveCAvIFJlcGFpciBMYWJcbiAgICAgIHRoaXMuYWN0aW9uRGVja0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5mZWVkYmFja0JhckVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc2FuZGJveFRvb2xzRWwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy5sb2FkQ2FzZSh7XG4gICAgICAgIGlkOiAnc2FuZGJveCcsXG4gICAgICAgIGNvZGU6ICdMQUItU0JYJyxcbiAgICAgICAgdGl0bGU6ICdJbnRlcmFjdGl2ZSBETkEgV29ya2JlbmNoJyxcbiAgICAgICAgY2F1c2U6ICdDbGljayBhbnkgYmFzZSBiZWxvdyB0byBzd2FwLCBpbnNlcnQgKCspLCBvciBkZWxldGUgKC0pJyxcbiAgICAgICAgaGludDogJ1dhdGNoIHRoZSAzRCBwcm90ZWluIGZvbGQgJiBqZWxseWZpc2ggZ2xvdyByZXNwb25kIGluIHJlYWwgdGltZSEnLFxuICAgICAgICB3aWxkRG5hOiAnQVRHQUdUVEFUR0dUR1RUQ0FHVEdDVFRUJyxcbiAgICAgICAgbXV0RG5hOiAnQVRHQUdUVEFUR0dUR1RUQ0FHVEdDVFRUJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zeW5jR2xvYmFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENhc2Uoc2FtcGxlOiBDYXNlU2FtcGxlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q2FzZSA9IHsgLi4uc2FtcGxlIH07XG4gICAgdGhpcy5hbnN3ZXJlZEN1cnJlbnQgPSBmYWxzZTtcbiAgICB0aGlzLmNhc2VFbGFwc2VkID0gMDtcbiAgICB0aGlzLmZlZWRiYWNrQmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScsICd3cm9uZycpO1xuXG4gICAgdGhpcy5hbmFseXNpcyA9IGFuYWx5emVNdXRhdGlvbih0aGlzLmN1cnJlbnRDYXNlLndpbGREbmEsIHRoaXMuY3VycmVudENhc2UubXV0RG5hLCB7XG4gICAgICBraW5kOiB0aGlzLmN1cnJlbnRDYXNlLmluZGVsS2luZCxcbiAgICAgIHBvc2l0aW9uOiB0aGlzLmN1cnJlbnRDYXNlLmluZGVsUG9zaXRpb24sXG4gICAgfSk7XG5cbiAgICB0aGlzLnNlbGVjdGVkQ29kb24gPSBNYXRoLm1heCgwLCB0aGlzLmFuYWx5c2lzLmZpcnN0TXV0YXRlZENvZG9uKTtcbiAgICB0aGlzLnNlbGVjdGVkQmFzZSA9IE1hdGgubWF4KDAsIHRoaXMuYW5hbHlzaXMuZmlyc3RNdXRhdGVkQmFzZSA+PSAwID8gdGhpcy5hbmFseXNpcy5maXJzdE11dGF0ZWRCYXNlIDogNik7XG5cbiAgICB0aGlzLmNhc2VDb2RlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDYXNlLmNvZGU7XG4gICAgdGhpcy5jYXNlQ29kZUVsLmNsYXNzTGlzdC50b2dnbGUoJ211bHRpJywgQm9vbGVhbih0aGlzLmN1cnJlbnRDYXNlLm11bHRpTm90ZSkpO1xuICAgIHRoaXMuY2FzZVRpdGxlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDYXNlLnRpdGxlO1xuICAgIHRoaXMuY2FzZUNhdXNlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDYXNlLm11bHRpTm90ZSA/PyB0aGlzLmN1cnJlbnRDYXNlLmNhdXNlO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kaWFnLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVyU2VxdWVuY2VTdHJpcHMoKTtcbiAgICB0aGlzLnVwZGF0ZUluc3BlY3RvcigpO1xuICAgIHRoaXMudXBkYXRlVmlld3BvcnRGb290ZXIoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldEFuYWx5c2lzKHRoaXMuYW5hbHlzaXMsIHRoaXMuc2VsZWN0ZWRDb2Rvbik7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnN5bmNHbG9iYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZXF1ZW5jZVN0cmlwcygpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5hbmFseXNpcztcbiAgICB0aGlzLndpbGRMZW5FbC50ZXh0Q29udGVudCA9IGAke2Eud2lsZERuYS5sZW5ndGh9IG50IFx1MDBCNyAke2Eud2lsZENvZG9ucy5sZW5ndGh9IGNvZG9uc2A7XG4gICAgdGhpcy5tdXRMZW5FbC50ZXh0Q29udGVudCA9IGAke2EubXV0RG5hLmxlbmd0aH0gbnQgXHUwMEI3ICR7YS5tdXRDb2RvbnMubGVuZ3RofSBjb2RvbnNgO1xuXG4gICAgLy8gV2lsZC10eXBlIHN0cmlwXG4gICAgdGhpcy53aWxkU3RyaXBFbC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLndpbGRTdHJpcEVsLmNsYXNzTGlzdC50b2dnbGUoJ25pbmUnLCBhLndpbGRDb2RvbnMubGVuZ3RoID49IDkpO1xuICAgIGEud2lsZENvZG9ucy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYm94LmNsYXNzTmFtZSA9IGBjb2Rvbi1ib3gke2lkeCA9PT0gdGhpcy5zZWxlY3RlZENvZG9uID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgYm94LmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjb2Rvbi1pZHhcIj4jJHtpZHggKyAxfTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJhc2VzLXRyaXBsZXRcIj5cbiAgICAgICAgICAke2MuZG5hXG4gICAgICAgICAgICAuc3BsaXQoJycpXG4gICAgICAgICAgICAubWFwKChiKSA9PiBgPHNwYW4gY2xhc3M9XCJiYXNlLWNlbGxcIj4ke2J9PC9zcGFuPmApXG4gICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cImFhLXBpbGxcIj4ke2MuYWF9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJveC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0Q29kb24oaWR4KSk7XG4gICAgICB0aGlzLndpbGRTdHJpcEVsLmFwcGVuZENoaWxkKGJveCk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRhdGVkIHN0cmlwXG4gICAgdGhpcy5tdXRTdHJpcEVsLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMubXV0U3RyaXBFbC5jbGFzc0xpc3QudG9nZ2xlKCduaW5lJywgYS5tdXRDb2RvbnMubGVuZ3RoID49IDkpO1xuICAgIGNvbnN0IGlzU2FuZGJveCA9IHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnO1xuXG4gICAgYS5tdXRDb2RvbnMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBib3ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNvbnN0IHN0YXR1c0NscyA9IGMuc3RhdHVzICE9PSAnbm9ybWFsJyA/IGAgc3RhdHVzLSR7Yy5zdGF0dXN9YCA6ICcnO1xuICAgICAgYm94LmNsYXNzTmFtZSA9IGBjb2Rvbi1ib3gke3N0YXR1c0Nsc30ke2lkeCA9PT0gdGhpcy5zZWxlY3RlZENvZG9uID8gJyBzZWxlY3RlZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBpZHhTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgaWR4U3Bhbi5jbGFzc05hbWUgPSAnY29kb24taWR4JztcbiAgICAgIGlkeFNwYW4udGV4dENvbnRlbnQgPSBgIyR7aWR4ICsgMX1gO1xuICAgICAgYm94LmFwcGVuZENoaWxkKGlkeFNwYW4pO1xuXG4gICAgICBjb25zdCB0cmlwbGV0RGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0cmlwbGV0RGl2LmNsYXNzTmFtZSA9ICdiYXNlcy10cmlwbGV0JztcblxuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBjLmRuYS5sZW5ndGg7IGIrKykge1xuICAgICAgICBjb25zdCBnbG9iYWxCYXNlSWR4ID0gaWR4ICogMyArIGI7XG4gICAgICAgIGNvbnN0IGRpZmZDZWxsID0gYS5tdXRCYXNlRGlmZnNbZ2xvYmFsQmFzZUlkeF07XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGxldCBjbHMgPSAnYmFzZS1jZWxsJztcbiAgICAgICAgaWYgKGRpZmZDZWxsPy5raW5kID09PSAnc3ViJykgY2xzICs9ICcgZGlmZi1zdWInO1xuICAgICAgICBlbHNlIGlmIChkaWZmQ2VsbD8ua2luZCA9PT0gJ2lucycpIGNscyArPSAnIGRpZmYtaW5zJztcbiAgICAgICAgZWxzZSBpZiAoZGlmZkNlbGw/LmtpbmQgPT09ICdzaGlmdCcpIGNscyArPSAnIGRpZmYtc2hpZnQnO1xuICAgICAgICBpZiAoaXNTYW5kYm94KSB7XG4gICAgICAgICAgY2xzICs9ICcgZWRpdGFibGUnO1xuICAgICAgICAgIGlmIChnbG9iYWxCYXNlSWR4ID09PSB0aGlzLnNlbGVjdGVkQmFzZSkgY2xzICs9ICcgYWN0aXZlLWJhc2UnO1xuICAgICAgICB9XG4gICAgICAgIHNwYW4uY2xhc3NOYW1lID0gY2xzO1xuICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gZGlmZkNlbGw/LmtpbmQgPT09ICdpbnMnID8gYCske2MuZG5hW2JdfWAgOiBjLmRuYVtiXTtcbiAgICAgICAgaWYgKGlzU2FuZGJveCkge1xuICAgICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRCYXNlID0gZ2xvYmFsQmFzZUlkeDtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDb2RvbiA9IGlkeDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8uc2NhbkNvZG9uKGlkeCk7XG4gICAgICAgICAgICB0aGlzLnJlbmRlclNlcXVlbmNlU3RyaXBzKCk7XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUluc3BlY3RvcigpO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRTZWxlY3RlZENvZG9uKGlkeCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgdHJpcGxldERpdi5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgIH1cblxuICAgICAgYm94LmFwcGVuZENoaWxkKHRyaXBsZXREaXYpO1xuXG4gICAgICBjb25zdCBhYVNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBhYVNwYW4uY2xhc3NOYW1lID0gJ2FhLXBpbGwnO1xuICAgICAgYWFTcGFuLnRleHRDb250ZW50ID0gYy5hYTtcbiAgICAgIGJveC5hcHBlbmRDaGlsZChhYVNwYW4pO1xuXG4gICAgICBib3guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNlbGVjdENvZG9uKGlkeCkpO1xuICAgICAgdGhpcy5tdXRTdHJpcEVsLmFwcGVuZENoaWxkKGJveCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNiQmFzZU51bUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2VsZWN0ZWRCYXNlICsgMSk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdENvZG9uKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZENvZG9uID0gaWR4O1xuICAgIHRoaXMuc2VsZWN0ZWRCYXNlID0gTWF0aC5taW4odGhpcy5hbmFseXNpcy5tdXREbmEubGVuZ3RoIC0gMSwgaWR4ICogMyk7XG4gICAgdGhpcy5hdWRpby5zY2FuQ29kb24oaWR4KTtcbiAgICB0aGlzLnJlbmRlclNlcXVlbmNlU3RyaXBzKCk7XG4gICAgdGhpcy51cGRhdGVJbnNwZWN0b3IoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNlbGVjdGVkQ29kb24oaWR4KTtcbiAgICB0aGlzLnN5bmNHbG9iYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5zZWxlY3RlZENvZG9uO1xuICAgIGNvbnN0IHdjID0gdGhpcy5hbmFseXNpcy53aWxkQ29kb25zW2lkeF07XG4gICAgY29uc3QgbWMgPSB0aGlzLmFuYWx5c2lzLm11dENvZG9uc1tpZHhdO1xuICAgIGlmICghd2MgJiYgIW1jKSByZXR1cm47XG4gICAgY29uc3Qgd1N0ciA9IHdjID8gYCR7d2MuZG5hfS8ke3djLm1ybmF9ICgke3djLmFhfSlgIDogJy0tLSc7XG4gICAgY29uc3QgbVN0ciA9IG1jID8gYCR7bWMuZG5hfS8ke21jLm1ybmF9ICgke21jLmFhfSlgIDogJy0tLSc7XG4gICAgdGhpcy5pbnNwZWN0b3JSZWFkb3V0RWwudGV4dENvbnRlbnQgPSBgQ09ET04gIyR7aWR4ICsgMX06ICR7d1N0cn0gXHUyMTkyICR7bVN0cn1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWaWV3cG9ydEZvb3RlcigpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5hbmFseXNpcztcbiAgICBjb25zdCB0cmFuc2xhdGVkQ291bnQgPSBhLm11dENvZG9ucy5maWx0ZXIoKGMpID0+IGMudHJhbnNsYXRlZCAmJiBjLmtpbmQgIT09ICdzdG9wJykubGVuZ3RoO1xuICAgIHRoaXMudmZDaGFpbkxlbkVsLnRleHRDb250ZW50ID0gYCR7dHJhbnNsYXRlZENvdW50fSBBQSBcdTAwQjcgJHthLmZsdW9yZXNjZW5jZX0lIEdMT1dgO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnIHx8IHRoaXMuYW5zd2VyZWRDdXJyZW50KSB7XG4gICAgICB0aGlzLnZmU3RhdHVzRWwudGV4dENvbnRlbnQgPSBhLnN1bW1hcnlUaXRsZS50b1VwcGVyQ2FzZSgpO1xuICAgICAgdGhpcy52ZkRlc2NFbC50ZXh0Q29udGVudCA9IGEuc3VtbWFyeURldGFpbDtcbiAgICAgIGlmIChhLmltcGFjdCA9PT0gJ3dpbGR0eXBlJyB8fCBhLmltcGFjdCA9PT0gJ3NpbGVudCcpIHtcbiAgICAgICAgdGhpcy52ZlN0YXR1c0VsLnN0eWxlLmNvbG9yID0gJ3ZhcigtLWVtZXJhbGQpJztcbiAgICAgICAgdGhpcy5zdGF0dXNEb3RFbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ3ZhcigtLWVtZXJhbGQpJztcbiAgICAgIH0gZWxzZSBpZiAoYS5pbXBhY3QgPT09ICdtaXNzZW5zZScpIHtcbiAgICAgICAgdGhpcy52ZlN0YXR1c0VsLnN0eWxlLmNvbG9yID0gJ3ZhcigtLWFtYmVyKSc7XG4gICAgICAgIHRoaXMuc3RhdHVzRG90RWwuc3R5bGUuYmFja2dyb3VuZCA9ICd2YXIoLS1hbWJlciknO1xuICAgICAgfSBlbHNlIGlmIChhLmltcGFjdCA9PT0gJ25vbnNlbnNlJykge1xuICAgICAgICB0aGlzLnZmU3RhdHVzRWwuc3R5bGUuY29sb3IgPSAndmFyKC0tbWFnZW50YSknO1xuICAgICAgICB0aGlzLnN0YXR1c0RvdEVsLnN0eWxlLmJhY2tncm91bmQgPSAndmFyKC0tbWFnZW50YSknO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy52ZlN0YXR1c0VsLnN0eWxlLmNvbG9yID0gJ3ZhcigtLWNvcmFsKSc7XG4gICAgICAgIHRoaXMuc3RhdHVzRG90RWwuc3R5bGUuYmFja2dyb3VuZCA9ICd2YXIoLS1jb3JhbCknO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZmU3RhdHVzRWwudGV4dENvbnRlbnQgPSAnTElWRSBQUk9URUlOIEZPTERJTkcgRElBR05PU1RJQyc7XG4gICAgICB0aGlzLnZmU3RhdHVzRWwuc3R5bGUuY29sb3IgPSAndmFyKC0tY3lhbiknO1xuICAgICAgdGhpcy52ZkRlc2NFbC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudENhc2UuaGludDtcbiAgICAgIHRoaXMuc3RhdHVzRG90RWwuc3R5bGUuYmFja2dyb3VuZCA9ICd2YXIoLS1jeWFuKSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXREaWFnbm9zaXMoZ3Vlc3M6IE11dGF0aW9uVHlwZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFuc3dlcmVkQ3VycmVudCB8fCB0aGlzLm1vZGUgPT09ICdzYW5kYm94JykgcmV0dXJuO1xuICAgIHRoaXMuYW5zd2VyZWRDdXJyZW50ID0gdHJ1ZTtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdHMrKztcblxuICAgIGNvbnN0IGFjdHVhbCA9IHRoaXMuYW5hbHlzaXMuaW1wYWN0ID09PSAnd2lsZHR5cGUnID8gJ3NpbGVudCcgOiB0aGlzLmFuYWx5c2lzLmltcGFjdDtcbiAgICBjb25zdCBpc0NvcnJlY3QgPSBndWVzcyA9PT0gYWN0dWFsO1xuXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5kaWFnLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH0pO1xuXG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgdGhpcy5jb3JyZWN0Q291bnQrKztcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICB0aGlzLmJlc3RSdW5TdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RSdW5TdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKCgxNSAtIHRoaXMuY2FzZUVsYXBzZWQpICogOCkpO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSB0aGlzLnN0cmVhayAqIDI1O1xuICAgICAgY29uc3QgZ2FpbmVkID0gMTUwICsgc3BlZWRCb251cyArIHN0cmVha0JvbnVzO1xuICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG5cbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aW1ldHJpYWwnKSB7XG4gICAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1pbigxMjAsIHRoaXMudGltZUxlZnQgKyA2KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5hdWRpby5jb3JyZWN0KCk7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaXRsZUVsLnRleHRDb250ZW50ID0gYENPTkZJUk1FRDogJHthY3R1YWwudG9VcHBlckNhc2UoKX0gKCske2dhaW5lZH0gUFRTJHtcbiAgICAgICAgdGhpcy5tb2RlID09PSAndGltZXRyaWFsJyA/ICcgXHUwMEI3ICs2cycgOiAnJ1xuICAgICAgfSlgO1xuICAgICAgdGhpcy5mZWVkYmFja0RldGFpbEVsLnRleHRDb250ZW50ID0gdGhpcy5hbmFseXNpcy5zdW1tYXJ5RGV0YWlsO1xuXG4gICAgICAvLyBCYWRnZSBjaGVja3NcbiAgICAgIHRoaXMudW5sb2NrQmFkZ2UoJ2ZpcnN0X3NjYW4nKTtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+PSA1KSB0aGlzLnVubG9ja0JhZGdlKCdzdHJlYWtfNScpO1xuICAgICAgaWYgKGFjdHVhbCA9PT0gJ2ZyYW1lc2hpZnQnKSB0aGlzLnVubG9ja0JhZGdlKCdmcmFtZV9odW50ZXInKTtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRDYXNlLm11bHRpTm90ZSkgdGhpcy51bmxvY2tCYWRnZSgnbXVsdGlfbWFzdGVyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aW1ldHJpYWwnKSB7XG4gICAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvLndyb25nKCk7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFyRWwuY2xhc3NMaXN0LmFkZCgnd3JvbmcnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaXRsZUVsLnRleHRDb250ZW50ID0gYE1JU01BVENIIFx1MjAxNCBBQ1RVQUwgSU1QQUNUOiAke2FjdHVhbC50b1VwcGVyQ2FzZSgpfWA7XG4gICAgICB0aGlzLmZlZWRiYWNrRGV0YWlsRWwudGV4dENvbnRlbnQgPSB0aGlzLmFuYWx5c2lzLnN1bW1hcnlEZXRhaWw7XG4gICAgfVxuXG4gICAgdGhpcy5mZWVkYmFja0JhckVsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBjb25zdCBpc0xhc3RDYW1wYWlnbiA9XG4gICAgICB0aGlzLm1vZGUgPT09ICdjYW1wYWlnbicgJiYgdGhpcy5jYXNlSW5kZXggPj0gQ0FNUEFJR05fQ0FTRVMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmJ0bk5leHRFbC50ZXh0Q29udGVudCA9IGlzTGFzdENhbXBhaWduID8gJ1ZJRVcgTEFCIFJFUE9SVCBcdTIxOTInIDogJ05FWFQgU0FNUExFIFx1MjE5Mic7XG5cbiAgICB0aGlzLnVwZGF0ZVZpZXdwb3J0Rm9vdGVyKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG4gICAgdGhpcy5zeW5jR2xvYmFsU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUNhc2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2NhbXBhaWduJykge1xuICAgICAgaWYgKHRoaXMuY2FzZUluZGV4IDwgQ0FNUEFJR05fQ0FTRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmNhc2VJbmRleCsrO1xuICAgICAgICB0aGlzLmxvYWRDYXNlKENBTVBBSUdOX0NBU0VTW3RoaXMuY2FzZUluZGV4XSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bigpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlID09PSAndGltZXRyaWFsJykge1xuICAgICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCkge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yb3VuZENvdW50Kys7XG4gICAgICAgIHRoaXMubG9hZENhc2UoZ2VuZXJhdGVFbmRsZXNzQ2FzZSh0aGlzLnJvdW5kQ291bnQpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgY29uc3QgYWNjdXJhY3kgPSB0aGlzLnRvdGFsQXR0ZW1wdHMgPiAwID8gdGhpcy5jb3JyZWN0Q291bnQgLyB0aGlzLnRvdGFsQXR0ZW1wdHMgOiAwO1xuICAgIGNvbnN0IHJhbmsgPSBjb21wdXRlUmFuayhhY2N1cmFjeSwgdGhpcy5zY29yZSk7XG5cbiAgICBpZiAocmFuayA9PT0gJ1MnKSB7XG4gICAgICB0aGlzLnVubG9ja0JhZGdlKCdzcGVlZF9zZXEnKTtcbiAgICAgIHRoaXMuYXVkaW8uZmFuZmFyZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLmNvcnJlY3QoKTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmUuY2FzZXNDbGVhcmVkICs9IHRoaXMuY29ycmVjdENvdW50O1xuICAgIHRoaXMucGVyc2lzdFJlY29yZHMoKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQta2lja2VyJykhLnRleHRDb250ZW50ID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3RpbWV0cmlhbCcgPyAnVElNRSBUUklBTCBTRVFVRU5DSU5HIENPTVBMRVRFJyA6ICdDQU1QQUlHTiBESUFHTk9TVElDUyBDT01QTEVURSc7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1yYW5rJykhLnRleHRDb250ZW50ID0gcmFuaztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LWhlYWRpbmcnKSEudGV4dENvbnRlbnQgPVxuICAgICAgcmFuayA9PT0gJ1MnXG4gICAgICAgID8gJ0NISUVGIEdFTkVUSUNJU1QnXG4gICAgICAgIDogcmFuayA9PT0gJ0EnXG4gICAgICAgID8gJ1NFTklPUiBNT0xFQ1VMQVIgQU5BTFlTVCdcbiAgICAgICAgOiByYW5rID09PSAnQidcbiAgICAgICAgPyAnR0VORVRJQ1MgVEVDSE5JQ0lBTidcbiAgICAgICAgOiAnTEFCIElOVEVSTic7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1zdW1tYXJ5JykhLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3RoaXMuc2NvcmV9IFx1MDBCNyBBY2N1cmFjeTogJHtNYXRoLnJvdW5kKFxuICAgICAgYWNjdXJhY3kgKiAxMDBcbiAgICApfSUgKCR7dGhpcy5jb3JyZWN0Q291bnR9LyR7dGhpcy50b3RhbEF0dGVtcHRzfSkgXHUwMEI3IEJlc3QgU3RyZWFrOiAke3RoaXMuYmVzdFJ1blN0cmVha31gO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcCcpPy5jbGFzc0xpc3QuYWRkKCdvbi10aXRsZScpO1xuICAgIHRoaXMucmVwb3J0T3ZlcmxheUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3luY0dsb2JhbFN0YXRlKCk7XG4gIH1cblxuICAvLyBTYW5kYm94IC8gUmVwYWlyIExhYiBtZXRob2RzXG4gIHByaXZhdGUgYXBwbHlTYW5kYm94RG5hKFxuICAgIG5leHRNdXQ6IHN0cmluZyxcbiAgICBpbmRlbEtpbmQ6ICdub25lJyB8ICdpbnNlcnRpb24nIHwgJ2RlbGV0aW9uJyA9ICdub25lJyxcbiAgICBpbmRlbFBvcyA9IC0xXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENhc2UubXV0RG5hID0gbmV4dE11dDtcbiAgICB0aGlzLmN1cnJlbnRDYXNlLmluZGVsS2luZCA9IGluZGVsS2luZDtcbiAgICB0aGlzLmN1cnJlbnRDYXNlLmluZGVsUG9zaXRpb24gPSBpbmRlbFBvcztcbiAgICB0aGlzLmFuYWx5c2lzID0gYW5hbHl6ZU11dGF0aW9uKHRoaXMuY3VycmVudENhc2Uud2lsZERuYSwgbmV4dE11dCwge1xuICAgICAga2luZDogaW5kZWxLaW5kLFxuICAgICAgcG9zaXRpb246IGluZGVsUG9zLFxuICAgIH0pO1xuICAgIHRoaXMuc2VsZWN0ZWRCYXNlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obmV4dE11dC5sZW5ndGggLSAxLCB0aGlzLnNlbGVjdGVkQmFzZSkpO1xuICAgIHRoaXMuc2VsZWN0ZWRDb2RvbiA9IE1hdGguZmxvb3IodGhpcy5zZWxlY3RlZEJhc2UgLyAzKTtcbiAgICB0aGlzLnJlbmRlclNlcXVlbmNlU3RyaXBzKCk7XG4gICAgdGhpcy51cGRhdGVJbnNwZWN0b3IoKTtcbiAgICB0aGlzLnVwZGF0ZVZpZXdwb3J0Rm9vdGVyKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRBbmFseXNpcyh0aGlzLmFuYWx5c2lzLCB0aGlzLnNlbGVjdGVkQ29kb24pO1xuXG4gICAgaWYgKHRoaXMucmVwYWlyUHV6emxlQWN0aXZlICYmIHRoaXMuYW5hbHlzaXMuZmx1b3Jlc2NlbmNlID09PSAxMDApIHtcbiAgICAgIHRoaXMucmVwYWlyUHV6emxlQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmF1ZGlvLmZhbmZhcmUoKTtcbiAgICAgIHRoaXMudW5sb2NrQmFkZ2UoJ2Nocm9tb3Bob3JlX3NhdmVyJyk7XG4gICAgICB0aGlzLnZmU3RhdHVzRWwudGV4dENvbnRlbnQgPSAnUkVQQUlSIENPTVBMRVRFIFx1MjAxNCAxMDAlIEdGUCBHTE9XIFJFU1RPUkVEISc7XG4gICAgICB0aGlzLnZmU3RhdHVzRWwuc3R5bGUuY29sb3IgPSAndmFyKC0tZW1lcmFsZCknO1xuICAgIH1cbiAgICB0aGlzLnN5bmNHbG9iYWxTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW5kYm94U3dhcEJhc2UoYmFzZTogQmFzZSk6IHZvaWQge1xuICAgIGNvbnN0IHNlcSA9IHRoaXMuY3VycmVudENhc2UubXV0RG5hO1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHNlcS5sZW5ndGggLSAxLCB0aGlzLnNlbGVjdGVkQmFzZSkpO1xuICAgIGNvbnN0IG5leHQgPSBzZXEuc2xpY2UoMCwgaWR4KSArIGJhc2UgKyBzZXEuc2xpY2UoaWR4ICsgMSk7XG4gICAgdGhpcy5hdWRpby5lZGl0QmFzZSgpO1xuICAgIHRoaXMuYXBwbHlTYW5kYm94RG5hKG5leHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW5kYm94SW5zZXJ0QmFzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZXEgPSB0aGlzLmN1cnJlbnRDYXNlLm11dERuYTtcbiAgICBpZiAoc2VxLmxlbmd0aCA+PSAyNykgcmV0dXJuO1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHNlcS5sZW5ndGgsIHRoaXMuc2VsZWN0ZWRCYXNlKSk7XG4gICAgY29uc3QgYmFzZSA9IEJBU0VTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEJBU0VTLmxlbmd0aCldO1xuICAgIGNvbnN0IG5leHQgPSBzZXEuc2xpY2UoMCwgaWR4KSArIGJhc2UgKyBzZXEuc2xpY2UoaWR4KTtcbiAgICB0aGlzLmF1ZGlvLmVkaXRCYXNlKCk7XG4gICAgdGhpcy5hcHBseVNhbmRib3hEbmEobmV4dCwgJ2luc2VydGlvbicsIGlkeCk7XG4gIH1cblxuICBwcml2YXRlIHNhbmRib3hEZWxldGVCYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlcSA9IHRoaXMuY3VycmVudENhc2UubXV0RG5hO1xuICAgIGlmIChzZXEubGVuZ3RoIDw9IDE1KSByZXR1cm47XG4gICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oc2VxLmxlbmd0aCAtIDEsIHRoaXMuc2VsZWN0ZWRCYXNlKSk7XG4gICAgY29uc3QgbmV4dCA9IHNlcS5zbGljZSgwLCBpZHgpICsgc2VxLnNsaWNlKGlkeCArIDEpO1xuICAgIHRoaXMuYXVkaW8uZWRpdEJhc2UoKTtcbiAgICB0aGlzLmFwcGx5U2FuZGJveERuYShuZXh0LCAnZGVsZXRpb24nLCBpZHgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW5kYm94VXZaYXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51dlphcCgpO1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclphcCgpO1xuICAgIGNvbnN0IGdlbmVyYXRlZCA9IGdlbmVyYXRlRW5kbGVzc0Nhc2UoTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogOTkpICsgMSk7XG4gICAgdGhpcy5jdXJyZW50Q2FzZS53aWxkRG5hID0gZ2VuZXJhdGVkLndpbGREbmE7XG4gICAgdGhpcy5yZXBhaXJQdXp6bGVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmFwcGx5U2FuZGJveERuYShcbiAgICAgIGdlbmVyYXRlZC5tdXREbmEsXG4gICAgICBnZW5lcmF0ZWQuaW5kZWxLaW5kID8/ICdub25lJyxcbiAgICAgIGdlbmVyYXRlZC5pbmRlbFBvc2l0aW9uID8/IC0xXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FuZGJveExvYWRSZXBhaXJQdXp6bGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51dlphcCgpO1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclphcCgpO1xuICAgIGNvbnN0IGJyb2tlbiA9IENBTVBBSUdOX0NBU0VTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDUpICsgMV07XG4gICAgdGhpcy5jdXJyZW50Q2FzZS53aWxkRG5hID0gYnJva2VuLndpbGREbmE7XG4gICAgdGhpcy5jdXJyZW50Q2FzZS50aXRsZSA9ICdSRVBBSVIgQ0hBTExFTkdFOiBSZXN0b3JlIDEwMCUgR2xvdyEnO1xuICAgIHRoaXMuY2FzZVRpdGxlRWwudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRDYXNlLnRpdGxlO1xuICAgIHRoaXMucmVwYWlyUHV6emxlQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmFwcGx5U2FuZGJveERuYShicm9rZW4ubXV0RG5hLCBicm9rZW4uaW5kZWxLaW5kID8/ICdub25lJywgYnJva2VuLmluZGVsUG9zaXRpb24gPz8gLTEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW5kYm94UmVzZXRXaWxkKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uY2xpY2soKTtcbiAgICB0aGlzLnJlcGFpclB1enpsZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudENhc2UudGl0bGUgPSAnSW50ZXJhY3RpdmUgRE5BIFdvcmtiZW5jaCc7XG4gICAgdGhpcy5jYXNlVGl0bGVFbC50ZXh0Q29udGVudCA9IHRoaXMuY3VycmVudENhc2UudGl0bGU7XG4gICAgdGhpcy5hcHBseVNhbmRib3hEbmEodGhpcy5jdXJyZW50Q2FzZS53aWxkRG5hLCAnbm9uZScsIC0xKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5sb2NrQmFkZ2UoaWQ6IEJhZGdlSWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2F2ZS5iYWRnZXMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICB0aGlzLnNhdmUuYmFkZ2VzLnB1c2goaWQpO1xuICAgICAgdGhpcy5yZW5kZXJCYWRnZXNNb2RhbCgpO1xuICAgICAgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UmVjb3JkcygpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3RpbWV0cmlhbCcpIHtcbiAgICAgIHRoaXMuc2F2ZS5iZXN0VGltZVRyaWFsU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFRpbWVUcmlhbFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFN0cmVhaywgdGhpcy5iZXN0UnVuU3RyZWFrKTtcbiAgICBzYXZlUHJvZ3Jlc3ModGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVha0VsLnRleHRDb250ZW50ID0gYCR7dGhpcy5zdHJlYWt9eGA7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnY2FtcGFpZ24nKSB7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzTGFiZWxFbC50ZXh0Q29udGVudCA9ICdDQVNFJztcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NFbC50ZXh0Q29udGVudCA9IGAke1N0cmluZyh0aGlzLmNhc2VJbmRleCArIDEpLnBhZFN0YXJ0KDIsICcwJyl9LyR7Q0FNUEFJR05fQ0FTRVMubGVuZ3RofWA7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzRWwuY2xhc3NOYW1lID0gJ3N0YXQtdmFsJztcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3RpbWV0cmlhbCcpIHtcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NMYWJlbEVsLnRleHRDb250ZW50ID0gJ1RJTUUnO1xuICAgICAgdGhpcy5odWRQcm9ncmVzc0VsLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHRoaXMudGltZUxlZnQpfXNgO1xuICAgICAgdGhpcy5odWRQcm9ncmVzc0VsLmNsYXNzTmFtZSA9XG4gICAgICAgIHRoaXMudGltZUxlZnQgPD0gMTUgPyAnc3RhdC12YWwgZGFuZ2VyJyA6IHRoaXMudGltZUxlZnQgPD0gMzAgPyAnc3RhdC12YWwgd2FybicgOiAnc3RhdC12YWwnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzTGFiZWxFbC50ZXh0Q29udGVudCA9ICdNT0RFJztcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NFbC50ZXh0Q29udGVudCA9ICdTQU5EQk9YJztcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NFbC5jbGFzc05hbWUgPSAnc3RhdC12YWwgZ29vZCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvZG9uQ2hhcnQoKTogdm9pZCB7XG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2Rvbi1jaGFydC1ncmlkJykhO1xuICAgIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3QgYWxsID0gZ2V0QWxsQ29kb25zKCk7XG4gICAgY29uc3QgZ3JvdXBzOiBSZWNvcmQ8c3RyaW5nLCB0eXBlb2YgYWxsPiA9IHsgVDogW10sIEM6IFtdLCBBOiBbXSwgRzogW10gfTtcbiAgICBhbGwuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgZ3JvdXBzW2MuZG5hWzBdXS5wdXNoKGMpO1xuICAgIH0pO1xuXG4gICAgWydUJywgJ0MnLCAnQScsICdHJ10uZm9yRWFjaCgoZmlyc3QpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29sLmNsYXNzTmFtZSA9ICdjb2Rvbi1ncm91cCc7XG4gICAgICBncm91cHNbZmlyc3RdLmZvckVhY2goKGMpID0+IHtcbiAgICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHJvdy5jbGFzc05hbWUgPSBgY29kb24tZW50cnkke2Mua2luZCA9PT0gJ3N0YXJ0JyA/ICcgaXMtc3RhcnQnIDogJyd9JHtcbiAgICAgICAgICBjLmtpbmQgPT09ICdzdG9wJyA/ICcgaXMtc3RvcCcgOiAnJ1xuICAgICAgICB9YDtcbiAgICAgICAgcm93LmRhdGFzZXQuY29kb24gPSBjLmRuYTtcbiAgICAgICAgcm93LmlubmVySFRNTCA9IGA8c3Bhbj4ke2MuZG5hfSAvICR7Yy5tcm5hfTwvc3Bhbj48c3Bhbj4ke2MuYWF9PC9zcGFuPmA7XG4gICAgICAgIGNvbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfSk7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGNvbCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodENvZG9uQ2hhcnRTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZWN0ZWREbmEgPSB0aGlzLmFuYWx5c2lzLm11dENvZG9uc1t0aGlzLnNlbGVjdGVkQ29kb25dPy5kbmEgPz8gJyc7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5jb2Rvbi1lbnRyeScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1zZWxlY3RlZCcsIGVsLmRhdGFzZXQuY29kb24gPT09IHNlbGVjdGVkRG5hKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmFkZ2VzTW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgZ3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWRnZXMtZ3JpZCcpITtcbiAgICBncmlkLmlubmVySFRNTCA9ICcnO1xuICAgIExBQl9CQURHRVMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUuYmFkZ2VzLmluY2x1ZGVzKGIuaWQpO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgYmFkZ2UtY2FyZCR7dW5sb2NrZWQgPyAnIHVubG9ja2VkJyA6ICcnfWA7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS10aWVyXCI+JHtiLnRpZXJ9IFx1MDBCNyAke3VubG9ja2VkID8gJ1VOTE9DS0VEJyA6ICdMT0NLRUQnfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS1uYW1lXCI+JHtiLnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiYWRnZS1kZXNjXCI+JHtiLmRlc2N9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgaWYgKHJlY3QgJiYgcmVjdC53aWR0aCA+IDAgJiYgcmVjdC5oZWlnaHQgPiAwKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZShyZWN0LndpZHRoLCByZWN0LmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubW9kZSAhPT0gJ3NhbmRib3gnKSB7XG4gICAgICBpZiAoIXRoaXMuYW5zd2VyZWRDdXJyZW50KSB7XG4gICAgICAgIHRoaXMuY2FzZUVsYXBzZWQgKz0gZHQ7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAndGltZXRyaWFsJykge1xuICAgICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcbiAgICAgICAgdGhpcy5odWRQcm9ncmVzc0VsLnRleHRDb250ZW50ID0gYCR7TWF0aC5jZWlsKHRoaXMudGltZUxlZnQpfXNgO1xuICAgICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hSdW4oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdFRpbWVzdGFtcCkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VGltZXN0YW1wID0gbm93O1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgc3luY0dsb2JhbFN0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5tb2RlID0gdGhpcy5tb2RlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5saXZlcyA9IHRoaXMubGl2ZXM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc3RyZWFrID0gdGhpcy5zdHJlYWs7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY2FzZUluZGV4ID0gdGhpcy5jYXNlSW5kZXg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudGltZUxlZnQgPSBNYXRoLnJvdW5kKHRoaXMudGltZUxlZnQgKiAxMCkgLyAxMDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jdXJyZW50SW1wYWN0ID0gdGhpcy5hbmFseXNpcy5pbXBhY3Q7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0geyB4OiB0aGlzLnNlbGVjdGVkQ29kb24sIHk6IHRoaXMuc2VsZWN0ZWRCYXNlLCBzZWxlY3RlZENvZG9uOiB0aGlzLnNlbGVjdGVkQ29kb24gfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHbG9iYWxIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgICAgY2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgICAgdGltZUxlZnQ6IHRoaXMudGltZUxlZnQsXG4gICAgICAgIGN1cnJlbnRJbXBhY3Q6IHRoaXMuYW5hbHlzaXMuaW1wYWN0LFxuICAgICAgICBwbGF5ZXI6IHsgeDogdGhpcy5zZWxlY3RlZENvZG9uLCB5OiB0aGlzLnNlbGVjdGVkQmFzZSwgc2VsZWN0ZWRDb2RvbjogdGhpcy5zZWxlY3RlZENvZG9uIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICAgIHRoaXMuc3luY0dsb2JhbFN0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhc3RUaW1lc3RhbXAgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIH0sXG4gICAgICBzdGFydE1vZGU6IChtb2RlOiBHYW1lTW9kZSkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0TW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4ge1xuICBjb25zdCBib290ID0gKCkgPT4ge1xuICAgIG5ldyBNdXRhdGlvbkRldGVjdGl2ZUFwcCgpO1xuICB9O1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290KS5jYXRjaChib290KTtcbiAgfSBlbHNlIHtcbiAgICBib290KCk7XG4gIH1cbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFBTyxNQUFNLFdBQU4sTUFBZTtBQUFBLElBQ1osTUFBMkI7QUFBQSxJQUMzQixNQUErQjtBQUFBLElBQy9CLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUVoQixZQUFZLGVBQWUsT0FBTztBQUNoQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixjQUFNLFdBQ0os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LElBQU8sS0FBSztBQUFBLElBQ3pDLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUN6QyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFDekMsS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQ3pDLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUN6QyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFDekMsS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQ3pDLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUN6QyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBUSxLQUFLO0FBQUEsSUFDMUMsS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQ3pDLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUN6QyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFDekMsS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQU8sS0FBSztBQUFBLElBQVEsS0FBSztBQUFBLElBQzFDLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUFPLEtBQUs7QUFBQSxJQUN6QyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFBTyxLQUFLO0FBQUEsSUFDekMsS0FBSztBQUFBLElBQU8sS0FBSztBQUFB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
