import { GeneDefinition, OrganProtocol } from '../types';

export const UNIVERSAL_GENES: GeneDefinition[] = [
  {
    id: 'OCT4',
    name: 'OCT4',
    role: 'Pluripotency Lock',
    color: '#38e8ff',
    colorHex: 0x38e8ff,
  },
  {
    id: 'NKX2-5',
    name: 'NKX2-5',
    role: 'Cardiac Master Gene',
    color: '#ff5b77',
    colorHex: 0xff5b77,
  },
  {
    id: 'PDX1',
    name: 'PDX1',
    role: 'Pancreatic Master Gene',
    color: '#ffbe3b',
    colorHex: 0xffbe3b,
  },
  {
    id: 'PAX6',
    name: 'PAX6',
    role: 'Retinal Neural Gene',
    color: '#a970ff',
    colorHex: 0xa970ff,
  },
];

export const ORGAN_PROTOCOLS: OrganProtocol[] = [
  {
    id: 'heart',
    organName: 'DAMAGED HEART',
    tissueName: 'CARDIAC MUSCLE',
    accentColor: '#ff5b77',
    accentHex: 0xff5b77,
    matureTexture: 'cell_cardiac',
    healedSummary:
      'Synchronized cardiomyocytes are now beating rhythmically! Turning OCT4 OFF and activating NKX2-5 directed identical stem cells into functional heart muscle.',
    steps: [
      {
        stageName: 'Mesoderm',
        shortName: '1. MESODERM',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: false, PAX6: false },
        requiredReagent: 'BMP4',
        cueText: 'Turn <strong>OCT4 OFF</strong>, then pipette <strong>BMP4</strong> onto the dish',
        biologyNote: 'Silencing OCT4 exits pluripotency; BMP4 induces mesoderm.',
      },
      {
        stageName: 'Cardiac Progenitor',
        shortName: '2. PROGENITOR',
        requiredGenes: { OCT4: false, 'NKX2-5': true, PDX1: false, PAX6: false },
        requiredReagent: 'WNT-i',
        cueText: 'Turn <strong>NKX2-5 ON</strong>, then pipette <strong>WNT-i</strong> onto the dish',
        biologyNote: 'NKX2-5 + Wnt inhibition commits cells to the cardiac lineage.',
      },
      {
        stageName: 'Cardiomyocytes',
        shortName: '3. CARDIOMYOCYTE',
        requiredGenes: { OCT4: false, 'NKX2-5': true, PDX1: false, PAX6: false },
        requiredReagent: 'FGF2',
        cueText: 'Keep <strong>NKX2-5 ON</strong> and pipette <strong>FGF2</strong> to mature muscle',
        biologyNote: 'FGF2 matures striated myofibrils for rhythmic contraction.',
      },
    ],
    reagents: [
      { id: 'BMP4', label: 'BMP4', sub: 'Mesoderm Cue', color: '#ff6b81', colorHex: 0xff6b81, decayRate: 0.036 },
      { id: 'WNT-i', label: 'WNT-i', sub: 'Wnt Inhibitor', color: '#ff9f43', colorHex: 0xff9f43, decayRate: 0.042 },
      { id: 'FGF2', label: 'FGF2', sub: 'Cardiac Growth', color: '#34f5a8', colorHex: 0x34f5a8, decayRate: 0.045 },
      { id: 'NOGGIN', label: 'NOGGIN', sub: 'Neural Cue', color: '#a970ff', colorHex: 0xa970ff, decayRate: 0.038 },
    ],
  },
  {
    id: 'pancreas',
    organName: 'DAMAGED PANCREAS',
    tissueName: 'INSULIN BETA CELLS',
    accentColor: '#ffbe3b',
    accentHex: 0xffbe3b,
    matureTexture: 'cell_beta',
    healedSummary:
      'Golden beta cells are secreting insulin granules! Using the exact same DNA genome, switching on PDX1 with endodermal cues engineered pancreatic islet tissue.',
    steps: [
      {
        stageName: 'Endoderm',
        shortName: '1. ENDODERM',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: false, PAX6: false },
        requiredReagent: 'ACTIVIN',
        cueText: 'Turn <strong>OCT4 OFF</strong>, then pipette <strong>ACTIVIN A</strong> onto the dish',
        biologyNote: 'High Activin A drives definitive endoderm specification.',
      },
      {
        stageName: 'Pancreatic Progenitor',
        shortName: '2. PROGENITOR',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: true, PAX6: false },
        requiredReagent: 'RA',
        cueText: 'Turn <strong>PDX1 ON</strong>, then pipette <strong>RETINOIC ACID</strong> onto the dish',
        biologyNote: 'PDX1 + Retinoic Acid activates pancreatic bud development.',
      },
      {
        stageName: 'Beta Cells',
        shortName: '3. BETA CELLS',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: true, PAX6: false },
        requiredReagent: 'GLP-1',
        cueText: 'Keep <strong>PDX1 ON</strong> and pipette <strong>GLP-1</strong> for insulin secretion',
        biologyNote: 'GLP-1 matures glucose-responsive insulin-making beta cells.',
      },
    ],
    reagents: [
      { id: 'ACTIVIN', label: 'ACTIVIN A', sub: 'Endoderm Cue', color: '#ffd166', colorHex: 0xffd166, decayRate: 0.045 },
      { id: 'RA', label: 'RETINOIC', sub: 'Pancreas Signal', color: '#ff9f43', colorHex: 0xff9f43, decayRate: 0.05 },
      { id: 'GLP-1', label: 'GLP-1', sub: 'Insulin Maturer', color: '#34f5a8', colorHex: 0x34f5a8, decayRate: 0.052 },
      { id: 'BMP4', label: 'BMP4', sub: 'Mesoderm Cue', color: '#ff5b77', colorHex: 0xff5b77, decayRate: 0.044 },
    ],
  },
  {
    id: 'retina',
    organName: 'DAMAGED RETINA',
    tissueName: 'RETINAL NEURONS',
    accentColor: '#38e8ff',
    accentHex: 0x38e8ff,
    matureTexture: 'cell_neuron',
    healedSummary:
      'Luminous retinal neurons are firing dendritic signals! Turning PAX6 ON with neural induction cues transformed the exact same stem cell DNA into optical nerve tissue.',
    steps: [
      {
        stageName: 'Ectoderm',
        shortName: '1. ECTODERM',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: false, PAX6: false },
        requiredReagent: 'NOGGIN',
        cueText: 'Turn <strong>OCT4 OFF</strong>, then pipette <strong>NOGGIN</strong> onto the dish',
        biologyNote: 'Noggin blocks BMP signaling to induce neuroectoderm.',
      },
      {
        stageName: 'Neural Progenitor',
        shortName: '2. PROGENITOR',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: false, PAX6: true },
        requiredReagent: 'FGF8',
        cueText: 'Turn <strong>PAX6 ON</strong>, then pipette <strong>FGF8</strong> onto the dish',
        biologyNote: 'PAX6 + FGF8 specifies optic-cup retinal progenitors.',
      },
      {
        stageName: 'Retinal Neurons',
        shortName: '3. NEURONS',
        requiredGenes: { OCT4: false, 'NKX2-5': false, PDX1: false, PAX6: true },
        requiredReagent: 'DAPT',
        cueText: 'Keep <strong>PAX6 ON</strong> and pipette <strong>DAPT</strong> to grow dendrites',
        biologyNote: 'DAPT inhibits Notch, triggering mature retinal neurogenesis.',
      },
    ],
    reagents: [
      { id: 'NOGGIN', label: 'NOGGIN', sub: 'Ectoderm Cue', color: '#38e8ff', colorHex: 0x38e8ff, decayRate: 0.052 },
      { id: 'FGF8', label: 'FGF8', sub: 'Optic Signal', color: '#a970ff', colorHex: 0xa970ff, decayRate: 0.056 },
      { id: 'DAPT', label: 'DAPT', sub: 'Notch Inhibitor', color: '#34f5a8', colorHex: 0x34f5a8, decayRate: 0.058 },
      { id: 'ACTIVIN', label: 'ACTIVIN A', sub: 'Endoderm Cue', color: '#ffbe3b', colorHex: 0xffbe3b, decayRate: 0.048 },
    ],
  },
];
