import type { SpecimenId } from '../types';

/**
 * Draws crisp, natural-history museum ivory (#F4EFE6) skeletal / fossil diagrams
 * centered at (cx, cy) scaled to fit within `size` pixels.
 */
export function drawFossilDiagram(
  ctx: CanvasRenderingContext2D,
  specimenId: SpecimenId,
  cx: number,
  cy: number,
  size: number,
  options?: { color?: string; accent?: string; glow?: boolean },
): void {
  const color = options?.color ?? '#F4EFE6';
  const accent = options?.accent ?? '#E8CA7A';
  const s = size / 100; // normalized to 100x100 local space centered at (0,0)

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4;

  if (options?.glow) {
    ctx.shadowColor = 'rgba(232, 202, 122, 0.55)';
    ctx.shadowBlur = 8;
  }

  switch (specimenId) {
    case 'lamprey':
      drawLamprey(ctx, color, accent);
      break;
    case 'shark':
      drawShark(ctx, color, accent);
      break;
    case 'perch':
      drawPerch(ctx, color, accent);
      break;
    case 'frog':
      drawFrog(ctx, color, accent);
      break;
    case 'lizard':
      drawLizard(ctx, color, accent);
      break;
    case 'crocodile':
      drawCrocodile(ctx, color, accent);
      break;
    case 'triceratops':
      drawTriceratops(ctx, color, accent);
      break;
    case 'velociraptor':
      drawVelociraptor(ctx, color, accent);
      break;
    case 'eagle':
      drawEagle(ctx, color, accent);
      break;
    case 'bat':
      drawBat(ctx, color, accent);
      break;
    case 'dragonfly':
      drawDragonfly(ctx, color, accent);
      break;
  }

  ctx.restore();
}

function drawVertebraeDots(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  r = 1.6,
): void {
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLamprey(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Sinuous eel-like notochord / cartilaginous vertebral spine
  ctx.beginPath();
  ctx.moveTo(-36, 4);
  ctx.bezierCurveTo(-18, -16, 4, 18, 22, -4);
  ctx.bezierCurveTo(30, -12, 36, -6, 40, 2);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Cartilaginous vertebral segments along curve
  ctx.fillStyle = accent;
  drawVertebraeDots(
    ctx,
    [
      [-26, -3],
      [-18, -6],
      [-10, -2],
      [-2, 5],
      [6, 7],
      [14, 3],
      [22, -4],
      [30, -7],
    ],
    1.9,
  );

  // Round jawless suction disc mouth on left
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(-38, 5, 6, 8.5, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  // Rasping teeth dots inside disc
  ctx.fillStyle = color;
  drawVertebraeDots(
    ctx,
    [
      [-38, 1],
      [-38, 9],
      [-41, 5],
      [-35, 5],
    ],
    1.1,
  );

  // 7 gill pores
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(-28 + i * 3.8, 4 - i * 0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle dorsal & tail fin outline
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(14, -1);
  ctx.quadraticCurveTo(26, -18, 39, -3);
  ctx.stroke();
}

function drawShark(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Sleek shark spine
  ctx.beginPath();
  ctx.moveTo(-26, -2);
  ctx.quadraticCurveTo(4, -5, 36, -2);
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Upper cranium & pointed snout
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.quadraticCurveTo(-30, -14, -14, -10);
  ctx.lineTo(-16, 2);
  ctx.closePath();
  ctx.stroke();

  // Prominent hinged jaw with serrated triangular teeth
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(-16, 2);
  ctx.lineTo(-20, 12);
  ctx.lineTo(-35, 9);
  ctx.stroke();
  // Teeth
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-33, 5);
  ctx.lineTo(-30, 8);
  ctx.lineTo(-27, 4.5);
  ctx.lineTo(-24, 8.5);
  ctx.lineTo(-21, 4.5);
  ctx.stroke();

  // Eye socket
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-25, -4, 3, 0, Math.PI * 2);
  ctx.stroke();

  // Gill slits
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-11 + i * 3.5, -5);
    ctx.lineTo(-12 + i * 3.5, 6);
    ctx.stroke();
  }

  // Dorsal fin cartilage
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.lineTo(6, -24);
  ctx.lineTo(14, -5);
  ctx.stroke();

  // Pectoral fin
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(-10, 20);
  ctx.lineTo(6, 8);
  ctx.stroke();

  // Asymmetric heterocercal tail fin
  ctx.beginPath();
  ctx.moveTo(30, -2);
  ctx.lineTo(43, -18);
  ctx.lineTo(38, 0);
  ctx.lineTo(42, 12);
  ctx.lineTo(30, 2);
  ctx.stroke();
}

function drawPerch(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Bony skull
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-38, 2);
  ctx.quadraticCurveTo(-28, -14, -14, -12);
  ctx.lineTo(-14, 10);
  ctx.quadraticCurveTo(-28, 12, -38, 2);
  ctx.stroke();
  // Orbit
  ctx.beginPath();
  ctx.arc(-26, -3, 3.6, 0, Math.PI * 2);
  ctx.stroke();

  // Ossified backbone
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();

  // Crisp bony ribs & neural spines
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 9; i++) {
    const x = -10 + i * 4.5;
    const ribLen = i < 6 ? 15 - i * 1.1 : 8 - (i - 6) * 1.5;
    const topLen = 12 - Math.abs(i - 3) * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 2, ribLen * 0.6, x + 4, ribLen);
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 2.5, -topLen);
    ctx.stroke();
  }

  // Spiny dorsal fin rays
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -13);
  ctx.lineTo(14, -16);
  ctx.lineTo(18, -7);
  ctx.stroke();

  // Symmetrical homocercal tail fan
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(42, -15);
  ctx.lineTo(38, 0);
  ctx.lineTo(42, 15);
  ctx.closePath();
  ctx.stroke();
}

function drawFrog(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Broad rounded amphibian skull (top-3/4 view)
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-34, -2);
  ctx.quadraticCurveTo(-24, -16, -12, -12);
  ctx.lineTo(-12, 8);
  ctx.quadraticCurveTo(-24, 12, -34, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-22, -6, 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Short spine + urostyle
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(18, -2);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = -8 + i * 5;
    ctx.beginPath();
    ctx.moveTo(x, -6);
    ctx.lineTo(x, 2);
    ctx.stroke();
  }

  // Pelvic girdle
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(22, -2);
  ctx.lineTo(8, 4);
  ctx.stroke();

  // Four jointed tetrapod limbs (highlighted in warm ivory-gold)
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  // Forelimb
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-22, 22);
  // Digits
  ctx.moveTo(-22, 22);
  ctx.lineTo(-28, 22);
  ctx.moveTo(-22, 22);
  ctx.lineTo(-26, 27);
  ctx.moveTo(-22, 22);
  ctx.lineTo(-19, 28);
  ctx.stroke();

  // Powerful folded hindlimb
  ctx.beginPath();
  ctx.moveTo(20, -2);
  ctx.lineTo(32, -14);
  ctx.lineTo(14, 14);
  ctx.lineTo(30, 22);
  // Long hind toes
  ctx.moveTo(30, 22);
  ctx.lineTo(39, 19);
  ctx.moveTo(30, 22);
  ctx.lineTo(39, 25);
  ctx.moveTo(30, 22);
  ctx.lineTo(34, 29);
  ctx.stroke();
  ctx.strokeStyle = color;
}

function drawLizard(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Diapsid skull
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-39, -6);
  ctx.lineTo(-24, -14);
  ctx.lineTo(-18, -4);
  ctx.lineTo(-38, -2);
  ctx.closePath();
  ctx.stroke();
  // Orbit + temporal fenestra
  ctx.beginPath();
  ctx.arc(-27, -8, 2.5, 0, Math.PI * 2);
  ctx.stroke();

  // Sinuous vertebral spine & long tail
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.quadraticCurveTo(0, -10, 16, -2);
  ctx.quadraticCurveTo(32, 6, 43, -8);
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Ribcage
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const x = -13 + i * 4.2;
    ctx.beginPath();
    ctx.moveTo(x, -7);
    ctx.quadraticCurveTo(x - 1, 2, x + 2, 6);
    ctx.stroke();
  }

  // Sprawling pentadactyl limbs
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  // Forelimb
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-18, 12);
  ctx.lineTo(-26, 18);
  ctx.moveTo(-26, 18);
  ctx.lineTo(-32, 18);
  ctx.moveTo(-26, 18);
  ctx.lineTo(-28, 24);
  ctx.stroke();

  // Hindlimb
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(10, 14);
  ctx.lineTo(2, 20);
  ctx.moveTo(2, 20);
  ctx.lineTo(-4, 21);
  ctx.moveTo(2, 20);
  ctx.lineTo(1, 26);
  ctx.stroke();
  ctx.strokeStyle = color;
}

function drawCrocodile(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Long armored diapsid skull with interlocking teeth
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-43, -2);
  ctx.lineTo(-18, -11);
  ctx.lineTo(-12, -2);
  ctx.lineTo(-42, 4);
  ctx.closePath();
  ctx.stroke();

  // Twin temporal fenestrae + orbit
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-22, -6, 2.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-16, -6, 1.8, 0, Math.PI * 2);
  ctx.stroke();

  // Teeth along snout
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) {
    const x = -40 + i * 4.2;
    ctx.beginPath();
    ctx.moveTo(x, 2);
    ctx.lineTo(x + 1.5, 5.5);
    ctx.stroke();
  }

  // Heavy spine + osteoderm ridge + powerful tail
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(20, -2);
  ctx.quadraticCurveTo(34, -1, 44, -6);
  ctx.stroke();

  // Ribcage
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 7; i++) {
    const x = -8 + i * 4.2;
    ctx.beginPath();
    ctx.moveTo(x, -3);
    ctx.lineTo(x + 1, 9);
    ctx.stroke();
  }

  // Sturdy legs
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.lineTo(-12, 18);
  ctx.lineTo(-18, 20);
  ctx.moveTo(16, 4);
  ctx.lineTo(12, 18);
  ctx.lineTo(6, 20);
  ctx.stroke();
}

function drawTriceratops(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Iconic horned skull & sweeping bony frill
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-38, 4); // beak
  ctx.lineTo(-26, -6); // nasal horn base
  ctx.lineTo(-12, -22); // top of frill
  ctx.quadraticCurveTo(-2, -16, -8, 2); // back of frill
  ctx.lineTo(-22, 8);
  ctx.closePath();
  ctx.stroke();

  // Three horns!
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-34, -1);
  ctx.lineTo(-39, -9); // nasal horn
  ctx.moveTo(-22, -10);
  ctx.lineTo(-36, -22); // brow horn 1
  ctx.moveTo(-19, -12);
  ctx.lineTo(-30, -25); // brow horn 2
  ctx.stroke();

  // Orbit
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-22, -4, 2.5, 0, Math.PI * 2);
  ctx.stroke();

  // Barrel ribcage & arched spine
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.quadraticCurveTo(10, -14, 26, -2);
  ctx.lineTo(42, 6);
  ctx.stroke();

  ctx.lineWidth = 1.7;
  for (let i = 0; i < 6; i++) {
    const x = -2 + i * 4.6;
    ctx.beginPath();
    ctx.moveTo(x, -8);
    ctx.quadraticCurveTo(x - 1, 4, x + 2, 10);
    ctx.stroke();
  }

  // Pillar-like dinosaur legs
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(-6, 22);
  ctx.lineTo(-11, 24);
  ctx.moveTo(22, 2);
  ctx.lineTo(24, 22);
  ctx.lineTo(19, 24);
  ctx.stroke();
}

function drawVelociraptor(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Agile bipedal theropod skull
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-36, -16);
  ctx.lineTo(-20, -24);
  ctx.lineTo(-16, -14);
  ctx.lineTo(-34, -11);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-24, -18, 2.3, 0, Math.PI * 2);
  ctx.stroke();

  // S-curved neck, horizontal spine & stiff counterbalance tail
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.quadraticCurveTo(-12, -2, -4, -4);
  ctx.lineTo(14, -4);
  ctx.lineTo(42, -12);
  ctx.stroke();

  // Ribcage
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const x = -4 + i * 3.8;
    ctx.beginPath();
    ctx.moveTo(x, -4);
    ctx.lineTo(x + 1, 7);
    ctx.stroke();
  }

  // Feathered forelimb + quill feathers (gold accent!)
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-12, 10);
  ctx.lineTo(-20, 6);
  ctx.stroke();
  // Quill feather barbs on forelimb & tail fan
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-11 - i * 2.4, 9 - i * 0.9);
    ctx.lineTo(-14 - i * 2.4, 17 - i * 0.8);
    ctx.stroke();
  }
  // Tail plume
  ctx.beginPath();
  ctx.moveTo(30, -9);
  ctx.quadraticCurveTo(38, -20, 44, -13);
  ctx.quadraticCurveTo(38, -5, 30, -9);
  ctx.stroke();

  // Bipedal running leg with curved sickle claw!
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(4, 12);
  ctx.lineTo(14, 22);
  ctx.lineTo(2, 26);
  // Raised sickle claw
  ctx.moveTo(4, 25);
  ctx.quadraticCurveTo(-2, 19, -5, 24);
  ctx.stroke();
}

function drawEagle(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Hooked raptor beak & avian skull
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-36, -12);
  ctx.quadraticCurveTo(-31, -22, -20, -20);
  ctx.quadraticCurveTo(-16, -14, -22, -10);
  ctx.lineTo(-32, -10);
  ctx.quadraticCurveTo(-34, -7, -36, -12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-25, -16, 2.5, 0, Math.PI * 2);
  ctx.stroke();

  // Curved neck & spine
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, -12);
  ctx.quadraticCurveTo(-12, -2, -2, -2);
  ctx.lineTo(18, 4);
  ctx.stroke();

  // Prominent keeled sternum (highlighted in gold!)
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(-2, 18, 12, 10);
  ctx.lineTo(8, 2);
  ctx.stroke();

  // Homologous wing bones (humerus, radius/ulna, fused hand) + primary feathers
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(6, -18);
  ctx.lineTo(26, -24);
  ctx.lineTo(38, -16);
  ctx.stroke();
  // Primary vaned flight feathers
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const bx = 6 + i * 5.6;
    const by = -18 - (i < 3 ? i * 2 : (5 - i) * 2);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 6, by + 16);
    ctx.stroke();
  }

  // Talons & tail fan
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(4, 22);
  ctx.lineTo(-2, 26);
  ctx.moveTo(4, 22);
  ctx.lineTo(8, 26);
  // Tail feathers
  ctx.moveTo(18, 4);
  ctx.lineTo(36, 12);
  ctx.moveTo(18, 4);
  ctx.lineTo(34, 18);
  ctx.stroke();
}

function drawBat(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Small mammalian skull with ears & spine
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, -14, 6.5, 0, Math.PI * 2);
  ctx.stroke();
  // Ears
  ctx.beginPath();
  ctx.moveTo(-4, -19);
  ctx.lineTo(-7, -27);
  ctx.lineTo(-1, -21);
  ctx.moveTo(4, -19);
  ctx.lineTo(7, -27);
  ctx.lineTo(1, -21);
  ctx.stroke();

  // Backbone & ribcage
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const y = -3 + i * 4;
    ctx.beginPath();
    ctx.moveTo(-5, y);
    ctx.lineTo(5, y);
    ctx.stroke();
  }

  // Homologous mammalian wing bones (humerus, forearm, and 4 elongated fingers!)
  for (const dir of [-1, 1]) {
    // Upper arm + forearm
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(dir * 3, -5);
    ctx.lineTo(dir * 14, -10);
    ctx.lineTo(dir * 26, -16);
    ctx.stroke();

    // Thumb claw
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(dir * 26, -16);
    ctx.lineTo(dir * 28, -22);
    ctx.stroke();

    // Elongated finger bones (highlighted in gold to show homology!)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    const tips: [number, number][] = [
      [dir * 42, -10],
      [dir * 39, 4],
      [dir * 28, 12],
      [dir * 16, 14],
    ];
    for (const [tx, ty] of tips) {
      ctx.beginPath();
      ctx.moveTo(dir * 26, -16);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // Scalloped wing membrane contour
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dir * 42, -10);
    ctx.quadraticCurveTo(dir * 36, -2, dir * 39, 4);
    ctx.quadraticCurveTo(dir * 31, 6, dir * 28, 12);
    ctx.quadraticCurveTo(dir * 20, 10, dir * 16, 14);
    ctx.quadraticCurveTo(dir * 9, 13, dir * 5, 18);
    ctx.stroke();
  }

  // Hind feet
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4, 16);
  ctx.lineTo(-6, 25);
  ctx.moveTo(4, 16);
  ctx.lineTo(6, 25);
  ctx.stroke();
}

function drawDragonfly(ctx: CanvasRenderingContext2D, color: string, accent: string): void {
  // Segmented arthropod exoskeleton (NO internal bones!)
  ctx.lineWidth = 2.1;
  // Compound eyes head
  ctx.beginPath();
  ctx.arc(-3, -24, 3.8, 0, Math.PI * 2);
  ctx.arc(3, -24, 3.8, 0, Math.PI * 2);
  ctx.stroke();

  // Chitinous thorax
  ctx.beginPath();
  ctx.ellipse(0, -12, 5, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Long segmented abdomen
  ctx.lineWidth = 1.9;
  for (let i = 0; i < 6; i++) {
    const y = -3 + i * 5.2;
    ctx.strokeRect(-2.4, y, 4.8, 4.2);
  }

  // Four chitinous veined insect wings (no bones—fine cross-veins!)
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.9;
    // Forewing
    ctx.beginPath();
    ctx.moveTo(dir * 4, -15);
    ctx.quadraticCurveTo(dir * 28, -24, dir * 42, -16);
    ctx.quadraticCurveTo(dir * 30, -9, dir * 4, -12);
    ctx.stroke();
    // Hindwing
    ctx.beginPath();
    ctx.moveTo(dir * 4, -11);
    ctx.quadraticCurveTo(dir * 26, -8, dir * 38, 0);
    ctx.quadraticCurveTo(dir * 24, 5, dir * 4, -8);
    ctx.stroke();

    // Chitin wing veins (amber accent to highlight non-bony structure)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(dir * 6, -14);
    ctx.lineTo(dir * 38, -16);
    ctx.moveTo(dir * 6, -10);
    ctx.lineTo(dir * 34, -1);
    for (let v = 1; v <= 3; v++) {
      ctx.moveTo(dir * (10 + v * 7), -18);
      ctx.lineTo(dir * (9 + v * 7), -12);
    }
    ctx.stroke();
  }
}
