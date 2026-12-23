import { SPECIMENS, TRAITS } from '../data/biology';
import type {
  CuratorFeedback,
  HashMarkSlot,
  LevelDef,
  SlotStatus,
  SpecimenId,
  TraitId,
} from '../types';

export interface BoardEvaluation {
  hashStatus: Record<string, SlotStatus>;
  tipStatus: Record<string, SlotStatus>;
  allComplete: boolean;
  validCount: number;
  totalInteractive: number;
}

export function getEffectiveSpecimen(
  level: LevelDef,
  tipId: string,
  placedSpecimens: Record<string, SpecimenId>,
): SpecimenId | null {
  const slot = level.tipSlots.find((t) => t.id === tipId);
  if (!slot) return null;
  if (slot.fixed) return slot.expectedSpecimen;
  return placedSpecimens[tipId] ?? null;
}

export function getEffectiveTrait(
  level: LevelDef,
  hashId: string,
  placedTraits: Record<string, TraitId>,
): TraitId | null {
  const slot = level.hashSlots.find((h) => h.id === hashId);
  if (!slot) return null;
  if (slot.fixedTrait) return slot.fixedTrait;
  return placedTraits[hashId] ?? null;
}

/**
 * Evaluates every hash-mark and tip slot against biological parsimony.
 */
export function evaluateBoard(
  level: LevelDef,
  placedTraits: Record<string, TraitId>,
  placedSpecimens: Record<string, SpecimenId>,
): BoardEvaluation {
  const hashStatus: Record<string, SlotStatus> = {};
  const tipStatus: Record<string, SlotStatus> = {};
  let validCount = 0;
  let totalInteractive = 0;

  for (const h of level.hashSlots) {
    if (h.fixedTrait) {
      hashStatus[h.id] = 'valid';
      continue;
    }
    totalInteractive++;
    const placed = placedTraits[h.id];
    if (!placed) {
      hashStatus[h.id] = 'empty';
    } else if (placed === h.expectedTrait) {
      hashStatus[h.id] = 'valid';
      validCount++;
    } else {
      hashStatus[h.id] = 'invalid';
    }
  }

  for (const t of level.tipSlots) {
    if (t.fixed) {
      tipStatus[t.id] = 'valid';
      continue;
    }
    totalInteractive++;
    const placed = placedSpecimens[t.id];
    if (!placed) {
      tipStatus[t.id] = 'empty';
    } else if (placed === t.expectedSpecimen) {
      tipStatus[t.id] = 'valid';
      validCount++;
    } else {
      tipStatus[t.id] = 'invalid';
    }
  }

  return {
    hashStatus,
    tipStatus,
    allComplete: validCount === totalInteractive && totalInteractive > 0,
    validCount,
    totalInteractive,
  };
}

/**
 * Generates a specific, scientifically accurate Curator Note when a trait is placed.
 */
export function diagnoseTraitPlacement(
  level: LevelDef,
  slot: HashMarkSlot,
  traitId: TraitId,
  placedSpecimens: Record<string, SpecimenId>,
): CuratorFeedback {
  const trait = TRAITS[traitId];

  if (traitId === slot.expectedTrait) {
    const names = slot.descendantTipIds
      .map((tid) => getEffectiveSpecimen(level, tid, placedSpecimens))
      .filter((s): s is SpecimenId => s !== null)
      .map((s) => SPECIMENS[s].name);
    const cladeText =
      names.length > 0 ? `Inherited by ${names.join(', ')}.` : 'Parsimony locked cleanly.';
    return {
      tone: 'success',
      title: `${trait.name} — Clade Locked`,
      message: `${trait.anatomicalCue}. ${cladeText}`,
      timestamp: performance.now(),
    };
  }

  // Check if any currently visible descendant lacks this trait
  const descendants = slot.descendantTipIds
    .map((tid) => getEffectiveSpecimen(level, tid, placedSpecimens))
    .filter((s): s is SpecimenId => s !== null);

  const lacking = descendants.filter((sid) => !SPECIMENS[sid].traits.includes(traitId));
  if (lacking.length > 0) {
    const missingNames = lacking.map((s) => SPECIMENS[s].name).join(' & ');
    return {
      tone: 'warning',
      title: 'Parsimony Broken',
      message: `Every clade above "${trait.shortName}" must inherit it—but ${missingNames} lack${lacking.length === 1 ? 's' : ''} this feature! Move it higher up the tree.`,
      timestamp: performance.now(),
    };
  }

  // Otherwise, every descendant has it, meaning it was placed TOO HIGH (sister clade also has it!)
  return {
    tone: 'warning',
    title: 'Breaks Maximum Parsimony',
    message: `"${trait.shortName}" is shared by a wider clade! Placing it this high would require the trait to evolve twice. Try a deeper branch closer to the root.`,
    timestamp: performance.now(),
  };
}

/**
 * Generates a specific Curator Note when a specimen is placed on a tip slot.
 */
export function diagnoseSpecimenPlacement(
  level: LevelDef,
  tipId: string,
  specimenId: SpecimenId,
): CuratorFeedback {
  const tip = level.tipSlots.find((t) => t.id === tipId);
  const spec = SPECIMENS[specimenId];

  if (!tip) {
    return {
      tone: 'info',
      title: spec.name,
      message: spec.curatorNote,
      timestamp: performance.now(),
    };
  }

  if (tip.expectedSpecimen === specimenId) {
    return {
      tone: 'success',
      title: `${spec.name} — Homology Confirmed`,
      message: `${spec.cladeLabel}. ${spec.curatorNote}`,
      timestamp: performance.now(),
    };
  }

  // Special Wing Trap (Level 4) homology vs. analogy message!
  if (level.id === 'wing-trap-homology') {
    if (specimenId === 'dragonfly' && tipId !== 't0') {
      return {
        tone: 'warning',
        title: 'Analogous Wings Trap!',
        message:
          'Dragonfly wings are chitin exoskeleton, NOT vertebrate bone! Grouping Dragonfly with Bat or Eagle mistakes convergent analogy for common ancestry. Place it on the outgroup branch.',
        timestamp: performance.now(),
      };
    }
    if (tipId === 't0' && specimenId !== 'dragonfly') {
      return {
        tone: 'warning',
        title: 'Check the Outgroup',
        message: `${spec.name} has an internal backbone and tetrapod limb bones—it belongs inside the vertebrate clade, not the invertebrate outgroup!`,
        timestamp: performance.now(),
      };
    }
    if (specimenId === 'bat' && (tipId === 't2' || tipId === 't3')) {
      return {
        tone: 'warning',
        title: 'Homology Check: Mammal vs. Diapsid',
        message:
          'Bats and Eagles both have wings, but Bats are mammals (fur & milk) without a diapsid skull or feathers. Look for the mammalian branch!',
        timestamp: performance.now(),
      };
    }
    if (specimenId === 'lizard' && tipId === 't3') {
      return {
        tone: 'warning',
        title: 'Check Derived Plumage',
        message:
          'Lizards share a diapsid skull with Eagles, but lack feathers. Swap it to the sister diapsid branch!',
        timestamp: performance.now(),
      };
    }
  }

  // Dinosaurs & Birds specific clues
  if (level.id === 'dinosaurs-and-birds') {
    if (specimenId === 'triceratops' && tipId !== 't1') {
      return {
        tone: 'warning',
        title: 'Check Feathers & Sternum',
        message:
          'Triceratops is an ornithischian dinosaur without vaned feathers or a flight keel. Place it below the Feathers split!',
        timestamp: performance.now(),
      };
    }
    if (specimenId === 'velociraptor' && tipId === 't3') {
      return {
        tone: 'warning',
        title: 'Flightless Theropod',
        message:
          'Velociraptor had feathers, but lacked a deep keeled sternum for powered flight. Place it just below the flight-keel branch!',
        timestamp: performance.now(),
      };
    }
    if (specimenId === 'eagle' && tipId !== 't3') {
      return {
        tone: 'warning',
        title: 'Most Derived Avian',
        message:
          'Eagles possess all three traits: diapsid skull, feathers, and a keeled flight sternum. Place it at the crown tip!',
        timestamp: performance.now(),
      };
    }
  }

  return {
    tone: 'warning',
    title: 'Anatomical Mismatch',
    message: `${spec.name} (${spec.cladeLabel}) does not match the derived traits inherited by this branch. Click a specimen to inspect its bones!`,
    timestamp: performance.now(),
  };
}

/**
 * Finds the next helpful hint without auto-solving the board.
 */
export function getNextHint(
  level: LevelDef,
  placedTraits: Record<string, TraitId>,
  placedSpecimens: Record<string, SpecimenId>,
): { targetSlotId: string; kind: 'hash' | 'tip'; feedback: CuratorFeedback } | null {
  // Prioritize misplaced or empty specimen tips first in mixed levels
  for (const tip of level.tipSlots) {
    if (tip.fixed) continue;
    if (placedSpecimens[tip.id] !== tip.expectedSpecimen) {
      const spec = SPECIMENS[tip.expectedSpecimen];
      return {
        targetSlotId: tip.id,
        kind: 'tip',
        feedback: {
          tone: 'hint',
          title: 'Curator Hint · Specimen Tip',
          message: `The highlighted tip belongs to a member of ${spec.cladeLabel}. Inspect specimens to match its skeletal features!`,
          timestamp: performance.now(),
        },
      };
    }
  }

  // Next, highlight an empty or misplaced hash-mark
  for (const h of level.hashSlots) {
    if (h.fixedTrait) continue;
    if (placedTraits[h.id] !== h.expectedTrait) {
      const trait = TRAITS[h.expectedTrait];
      const count = h.descendantTipIds.length;
      return {
        targetSlotId: h.id,
        kind: 'hash',
        feedback: {
          tone: 'hint',
          title: 'Curator Hint · Trait Node',
          message: `The highlighted node unites ${count} ${count === 1 ? 'species' : 'species'} above it. Look for a trait matching: "${trait.anatomicalCue}".`,
          timestamp: performance.now(),
        },
      };
    }
  }

  return null;
}

export function computeStars(mistakes: number, hintsUsed: number): number {
  const penalty = mistakes + hintsUsed * 1.5;
  if (penalty <= 1) return 3;
  if (penalty <= 3.5) return 2;
  return 1;
}
