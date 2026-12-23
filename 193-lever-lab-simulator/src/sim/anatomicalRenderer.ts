import Phaser from 'phaser';
import {
  BALL_RADIUS,
  BiomechanicalSim,
  GOAL_TOP_Y,
  GOAL_X,
  GROUND_Y,
  LADDER_RUNGS_Y,
  LADDER_X,
} from './biomechanics';
import { JointPairState, MuscleState } from '../types';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: number, c2: number, t: number): number {
  const ct = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(lerp(r1, r2, ct));
  const g = Math.round(lerp(g1, g2, ct));
  const b = Math.round(lerp(b1, b2, ct));
  return (r << 16) | (g << 8) | b;
}

export class AnatomicalRenderer {
  private gfx: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.Text[] = [];
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.gfx = scene.add.graphics();
    this.gfx.setDepth(20);

    // Pre-allocate reusable diegetic schematic text readouts (angle degrees & muscle callouts)
    for (let i = 0; i < 8; i++) {
      const txt = scene.add.text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#bae6fd',
        backgroundColor: 'rgba(8, 18, 33, 0.78)',
        padding: { left: 5, right: 5, top: 2, bottom: 2 },
      });
      txt.setDepth(30);
      txt.setOrigin(0.5, 0.5);
      txt.setVisible(false);
      this.labels.push(txt);
    }
  }

  public setTransform(cx: number, cy: number, scale: number): void {
    this.gfx.setPosition(cx, cy);
    this.gfx.setScale(scale);
  }

  public render(sim: BiomechanicalSim, cx: number, cy: number, scale: number): void {
    this.gfx.clear();
    this.gfx.setPosition(cx, cy);
    this.gfx.setScale(scale);

    for (const lbl of this.labels) lbl.setVisible(false);
    let labelIdx = 0;
    const placeLabel = (wx: number, wy: number, text: string, color = '#bae6fd') => {
      if (labelIdx >= this.labels.length) return;
      const lbl = this.labels[labelIdx++];
      lbl.setText(text);
      lbl.setColor(color);
      lbl.setPosition(cx + wx * scale, cy + wy * scale);
      lbl.setScale(Math.max(0.75, Math.min(1.15, scale)));
      lbl.setVisible(true);
    };

    // Draw lab floor baseline & technical ruler ticks
    this.drawLabFloor();

    if (sim.challenge === 'weight') {
      this.renderWeightScene(sim, placeLabel);
    } else if (sim.challenge === 'soccer') {
      this.renderSoccerScene(sim, placeLabel);
    } else {
      this.renderLadderScene(sim, placeLabel);
    }
  }

  private drawLabFloor(): void {
    const g = this.gfx;
    g.lineStyle(2, 0x38bdf8, 0.42);
    g.lineBetween(-440, GROUND_Y, 440, GROUND_Y);

    g.lineStyle(1, 0x38bdf8, 0.2);
    for (let x = -400; x <= 400; x += 40) {
      g.lineBetween(x, GROUND_Y, x, GROUND_Y + (x % 80 === 0 ? 10 : 5));
    }
  }

  private renderWeightScene(
    sim: BiomechanicalSim,
    placeLabel: (x: number, y: number, t: string, c?: string) => void
  ): void {
    const g = this.gfx;
    const geom = sim.getGeometry();
    const { originX, originY, jointX, jointY, tipX, tipY } = geom;

    // 1. Target Lift Zone (emerald dashed bracket above shoulder)
    const zoneTop = -175;
    const zoneBot = -92;
    const zoneLeft = -110;
    const zoneRight = 155;
    const zoneColor = sim.weight.inTargetZone ? 0x10b981 : 0x38bdf8;
    g.fillStyle(zoneColor, sim.weight.inTargetZone ? 0.16 : 0.06);
    g.fillRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBot - zoneTop);
    g.lineStyle(2, zoneColor, sim.weight.inTargetZone ? 0.9 : 0.45);
    g.strokeRect(zoneLeft, zoneTop, zoneRight - zoneLeft, zoneBot - zoneTop);

    // Hold progress fill bar inside target zone
    if (sim.weight.holdProgress > 0.01) {
      g.fillStyle(0x10b981, 0.45);
      g.fillRect(zoneLeft + 4, zoneBot - 10, (zoneRight - zoneLeft - 8) * sim.weight.holdProgress, 6);
    }
    placeLabel(
      (zoneLeft + zoneRight) * 0.5,
      zoneTop - 14,
      sim.weight.inTargetZone
        ? `HOLD STEADY ${Math.round(sim.weight.holdProgress * 100)}%`
        : `TARGET LIFT ZONE (${sim.weight.weightKg} KG)`,
      sim.weight.inTargetZone ? '#6ee7b7' : '#7dd3fc'
    );

    // 2. Anatomical Torso / Scapula Rig Mount
    this.drawTorsoMount(originX - 42, originY - 26, 76, 178);

    // Vibration jitter offsets
    const j1x = sim.pair1.vibrationStrain > 0 ? Math.sin(sim.time * 75) * sim.pair1.vibrationStrain * 4.5 : 0;
    const j1y = sim.pair1.vibrationStrain > 0 ? Math.cos(sim.time * 68) * sim.pair1.vibrationStrain * 3.5 : 0;
    const j0x = sim.pair0.vibrationStrain > 0 ? Math.sin(sim.time * 82) * sim.pair0.vibrationStrain * 5.0 : 0;
    const j0y = sim.pair0.vibrationStrain > 0 ? Math.cos(sim.time * 72) * sim.pair0.vibrationStrain * 4.0 : 0;

    const ex = jointX + j1x;
    const ey = jointY + j1y;
    const hx = tipX + j0x;
    const hy = tipY + j0y;

    // 3. Antagonistic Muscle Bands (drawn behind/around bones with white tendons)
    // Shoulder pair: Deltoid (top) & Latissimus (underneath)
    const humMidX = lerp(originX, ex, 0.55);
    const humMidY = lerp(originY, ey, 0.55);
    this.drawStriatedMuscle(
      originX - 18,
      originY - 34,
      humMidX + 8,
      humMidY - 8,
      sim.pair1.flexor,
      sim.pair1,
      sim.time,
      -1
    );
    this.drawStriatedMuscle(
      originX - 24,
      originY + 46,
      humMidX - 6,
      humMidY + 10,
      sim.pair1.extensor,
      sim.pair1,
      sim.time,
      1
    );

    // Elbow pair: Biceps (anterior/inner) & Triceps (posterior/outer)
    const foreInsX = lerp(ex, hx, 0.30);
    const foreInsY = lerp(ey, hy, 0.30);
    const dir1x = (ex - originX) / 112;
    const dir1y = (ey - originY) / 112;
    const perp1x = dir1y;
    const perp1y = -dir1x;

    // Biceps (inner/front of humerus -> forearm radius)
    this.drawStriatedMuscle(
      originX + perp1x * 16 + dir1x * 14,
      originY + perp1y * 16 + dir1y * 14,
      foreInsX + perp1x * 8,
      foreInsY + perp1y * 8,
      sim.pair0.flexor,
      sim.pair0,
      sim.time,
      1
    );
    // Triceps (back of humerus -> olecranon behind elbow)
    const dir2x = (hx - ex) / 112;
    const dir2y = (hy - ey) / 112;
    this.drawStriatedMuscle(
      originX - perp1x * 16 + dir1x * 10,
      originY - perp1y * 16 + dir1y * 10,
      ex - dir2x * 16 - perp1x * 8,
      ey - dir2y * 16 - perp1y * 8,
      sim.pair0.extensor,
      sim.pair0,
      sim.time,
      -1
    );

    // 4. Clean White Bone Levers (Humerus + Radius/Ulna)
    this.drawBoneLever(originX, originY, ex, ey, 16, sim.pair1.vibrationStrain, sim.pair1.snapped);
    this.drawBoneLever(ex, ey, hx, hy, 13, sim.pair0.vibrationStrain, sim.pair0.snapped);

    // 5. Ligaments, Joint Hinges, Angle Arcs & Fatigue Friction Shimmer
    this.drawJointHinge(originX, originY, sim.pair1, sim.time);
    this.drawJointHinge(ex, ey, sim.pair0, sim.time);

    this.drawJointAngleArc(originX, originY, 44, Math.PI * 0.5, Math.PI * 0.5 - sim.pair1.angle, sim.pair1);
    this.drawJointAngleArc(ex, ey, 42, Math.PI * 0.5 - sim.pair1.angle, Math.PI * 0.5 - (sim.pair1.angle + sim.pair0.angle), sim.pair0);

    // Hand grip clamp
    g.fillStyle(0xe2e8f0, 1);
    g.lineStyle(2, 0x0f172a, 1);
    g.fillCircle(hx, hy, 10);
    g.strokeCircle(hx, hy, 10);

    // Barbell bar (plates rendered as Phaser sprites in LabScene for crisp raster look)
    const barX = hx;
    const barY = sim.weight.barbellDropped ? sim.weight.droppedY : hy;
    const sway = sim.weight.barbellDropped ? 0 : sim.weight.barbellSway;
    const barLen = 58;
    const bx1 = barX - Math.cos(sway) * barLen;
    const by1 = barY - Math.sin(sway) * barLen;
    const bx2 = barX + Math.cos(sway) * barLen;
    const by2 = barY + Math.sin(sway) * barLen;
    g.lineStyle(6, 0xcbd5e1, 1);
    g.lineBetween(bx1, by1, bx2, by2);
    g.lineStyle(2, 0x38bdf8, 0.8);
    g.lineBetween(bx1, by1, bx2, by2);

    // Live degree & muscle labels
    placeLabel(originX - 18, originY - 54, `SHOULDER ${Math.round((sim.pair1.angle * 180) / Math.PI)}°`);
    placeLabel(ex + 34, ey + 34, `ELBOW ${Math.round((sim.pair0.angle * 180) / Math.PI)}°`);
  }

  private renderSoccerScene(
    sim: BiomechanicalSim,
    placeLabel: (x: number, y: number, t: string, c?: string) => void
  ): void {
    const g = this.gfx;
    const geom = sim.getGeometry();
    const { originX, originY, jointX, jointY, tipX, tipY } = geom;

    // Turf strip & distance markers
    g.fillStyle(0x10b981, 0.12);
    g.fillRect(-380, GROUND_Y, 760, 10);
    placeLabel(-142, GROUND_Y + 22, 'TEE', '#94a3b8');
    placeLabel(65, GROUND_Y + 22, '10m', '#94a3b8');
    placeLabel(GOAL_X + 20, GOAL_TOP_Y - 16, `GOAL (${sim.soccer.goalsScored})`, '#6ee7b7');

    // Pelvis / Hip schematic mount
    this.drawTorsoMount(originX - 30, originY - 68, 62, 86);

    const j0x = sim.pair0.vibrationStrain > 0 ? Math.sin(sim.time * 75) * sim.pair0.vibrationStrain * 4.5 : 0;
    const j0y = sim.pair0.vibrationStrain > 0 ? Math.cos(sim.time * 68) * sim.pair0.vibrationStrain * 3.5 : 0;
    const j1x = sim.pair1.vibrationStrain > 0 ? Math.sin(sim.time * 82) * sim.pair1.vibrationStrain * 5.0 : 0;
    const j1y = sim.pair1.vibrationStrain > 0 ? Math.cos(sim.time * 72) * sim.pair1.vibrationStrain * 4.0 : 0;

    const kx = jointX + j0x;
    const ky = jointY + j0y;
    const fx = tipX + j1x;
    const fy = tipY + j1y;

    const dir1x = (kx - originX) / 128;
    const dir1y = (ky - originY) / 128;
    const perp1x = dir1y;
    const perp1y = -dir1x;

    // Hip pair: Iliopsoas (front) & Gluteus (back)
    const thighMidX = lerp(originX, kx, 0.5);
    const thighMidY = lerp(originY, ky, 0.5);
    this.drawStriatedMuscle(originX + 18, originY - 26, thighMidX + perp1x * 12, thighMidY + perp1y * 12, sim.pair0.flexor, sim.pair0, sim.time, 1);
    this.drawStriatedMuscle(originX - 24, originY - 12, thighMidX - perp1x * 12, thighMidY - perp1y * 12, sim.pair0.extensor, sim.pair0, sim.time, -1);

    // Knee pair: Quadriceps (front of femur -> patella/tibia) & Hamstrings (back of femur -> calf)
    const shinInsX = lerp(kx, fx, 0.28);
    const shinInsY = lerp(ky, fy, 0.28);
    this.drawStriatedMuscle(
      originX + perp1x * 16 + dir1x * 18,
      originY + perp1y * 16 + dir1y * 18,
      shinInsX + perp1x * 10,
      shinInsY + perp1y * 10,
      sim.pair1.flexor,
      sim.pair1,
      sim.time,
      1
    );
    this.drawStriatedMuscle(
      originX - perp1x * 16 + dir1x * 14,
      originY - perp1y * 16 + dir1y * 14,
      shinInsX - perp1x * 10,
      shinInsY - perp1y * 10,
      sim.pair1.extensor,
      sim.pair1,
      sim.time,
      -1
    );

    // Bones: Femur & Tibia
    this.drawBoneLever(originX, originY, kx, ky, 18, sim.pair0.vibrationStrain, sim.pair0.snapped);
    this.drawBoneLever(kx, ky, fx, fy, 14, sim.pair1.vibrationStrain, sim.pair1.snapped);

    // Schematic Foot Lever
    const footAngle = Math.atan2(fy - ky, fx - kx) - Math.PI * 0.45;
    const toeX = fx + Math.cos(footAngle) * 34;
    const toeY = fy + Math.sin(footAngle) * 34;
    this.drawBoneLever(fx, fy, toeX, toeY, 10, sim.pair1.vibrationStrain, false);

    // Hinges & Angle Arcs
    this.drawJointHinge(originX, originY, sim.pair0, sim.time);
    this.drawJointHinge(kx, ky, sim.pair1, sim.time);

    this.drawJointAngleArc(originX, originY, 44, Math.PI * 0.5, Math.PI * 0.5 - sim.pair0.angle, sim.pair0);
    this.drawJointAngleArc(kx, ky, 40, Math.PI * 0.5 - sim.pair0.angle, Math.PI * 0.5 - (sim.pair0.angle + sim.pair1.angle), sim.pair1);

    placeLabel(originX - 18, originY - 82, `HIP ${Math.round((sim.pair0.angle * 180) / Math.PI)}°`);
    placeLabel(kx - 42, ky + 6, `KNEE ${Math.round((sim.pair1.angle * 180) / Math.PI)}°`);

    // Subtle target arc guide when ball hasn't been kicked
    if (!sim.soccer.kicked) {
      g.lineStyle(1.5, 0x38bdf8, 0.25);
      for (let t = 0.08; t < 0.92; t += 0.08) {
        const px = lerp(-142, GOAL_X + 10, t);
        const py = lerp(GROUND_Y - BALL_RADIUS, GOAL_TOP_Y + 80, t) - Math.sin(t * Math.PI) * 85;
        g.fillStyle(0x38bdf8, 0.35);
        g.fillCircle(px, py, 2.5);
      }
    }
  }

  private renderLadderScene(
    sim: BiomechanicalSim,
    placeLabel: (x: number, y: number, t: string, c?: string) => void
  ): void {
    const g = this.gfx;
    const geom = sim.getGeometry();

    // 1. Vertical Steel Lab Ladder
    const railL = LADDER_X - 8;
    const railR = LADDER_X + 14;
    g.lineStyle(5, 0x94a3b8, 0.9);
    g.lineBetween(railL, -180, railL, GROUND_Y);
    g.lineBetween(railR, -180, railR, GROUND_Y);

    // Summit platform at top rung
    g.fillStyle(0x10b981, 0.18);
    g.fillRect(LADDER_X + 14, LADDER_RUNGS_Y[5] - 10, 140, 16);
    g.lineStyle(2, 0x10b981, 0.85);
    g.strokeRect(LADDER_X + 14, LADDER_RUNGS_Y[5] - 10, 140, 16);
    placeLabel(LADDER_X + 86, LADDER_RUNGS_Y[5] - 24, 'SUMMIT PLATFORM', '#6ee7b7');

    // Rungs 1..6 with glowing latch indicators
    for (let i = 0; i < LADDER_RUNGS_Y.length; i++) {
      const ry = LADDER_RUNGS_Y[i];
      const handOn = sim.ladder.handLatchedRung === i;
      const footOn = sim.ladder.footLatchedRung === i;
      g.lineStyle(6, handOn || footOn ? 0x38bdf8 : 0xe2e8f0, 1);
      g.lineBetween(railL - 4, ry, railR + 4, ry);

      if (handOn || footOn) {
        g.lineStyle(2, handOn ? 0x10b981 : 0x38bdf8, 0.85);
        g.strokeCircle(LADDER_X, ry, 16);
      }
      if (i % 2 === 0 || i === 5) {
        placeLabel(LADDER_X + 42, ry, `R${i + 1}`, handOn || footOn ? '#6ee7b7' : '#64748b');
      }
    }

    // 2. Climbing Biomechanical Puppet Torso
    const torsoX = geom.originX - 12;
    const torsoTopY = geom.originY - 12;
    const torsoH = (geom.hipY ?? geom.originY + 76) - torsoTopY + 14;
    this.drawTorsoMount(torsoX - 24, torsoTopY, 44, torsoH);
    // Head schematic circle
    g.fillStyle(0xf8fafc, 0.92);
    g.lineStyle(2, 0x1e293b, 1);
    g.fillCircle(torsoX - 2, torsoTopY - 22, 16);
    g.strokeCircle(torsoX - 2, torsoTopY - 22, 16);

    const { originX, originY, jointX, jointY, tipX, tipY } = geom;
    const hipX = geom.hipX ?? originX;
    const hipY = geom.hipY ?? originY + 76;
    const kneeX = geom.kneeX ?? jointX;
    const kneeY = geom.kneeY ?? jointY + 76;
    const footX = geom.footX ?? tipX;
    const footY = geom.footY ?? tipY + 76;

    // 3. Arm Muscles (Biceps + Triceps)
    this.drawStriatedMuscle(originX + 4, originY - 6, lerp(jointX, tipX, 0.35), lerp(jointY, tipY, 0.35) - 6, sim.pair0.flexor, sim.pair0, sim.time, -1);
    this.drawStriatedMuscle(originX - 4, originY + 10, jointX - 6, jointY + 8, sim.pair0.extensor, sim.pair0, sim.time, 1);

    // 4. Leg Muscles (Quadriceps + Hamstrings)
    this.drawStriatedMuscle(hipX + 8, hipY - 4, lerp(kneeX, footX, 0.35), lerp(kneeY, footY, 0.35) - 6, sim.pair1.flexor, sim.pair1, sim.time, -1);
    this.drawStriatedMuscle(hipX - 6, hipY + 10, lerp(kneeX, footX, 0.35) - 4, lerp(kneeY, footY, 0.35) + 8, sim.pair1.extensor, sim.pair1, sim.time, 1);

    // 5. Arm & Leg White Bone Levers
    this.drawBoneLever(originX, originY, jointX, jointY, 12, sim.pair0.vibrationStrain, sim.pair0.snapped);
    this.drawBoneLever(jointX, jointY, tipX, tipY, 10, sim.pair0.vibrationStrain, sim.pair0.snapped);
    this.drawBoneLever(hipX, hipY, kneeX, kneeY, 14, sim.pair1.vibrationStrain, sim.pair1.snapped);
    this.drawBoneLever(kneeX, kneeY, footX, footY, 12, sim.pair1.vibrationStrain, sim.pair1.snapped);

    // Joints & Angle Arcs
    this.drawJointHinge(jointX, jointY, sim.pair0, sim.time);
    this.drawJointHinge(kneeX, kneeY, sim.pair1, sim.time);
    this.drawJointAngleArc(jointX, jointY, 30, Math.atan2(originY - jointY, originX - jointX), Math.atan2(tipY - jointY, tipX - jointX), sim.pair0);
    this.drawJointAngleArc(kneeX, kneeY, 30, Math.atan2(hipY - kneeY, hipX - kneeX), Math.atan2(footY - kneeY, footX - kneeX), sim.pair1);

    // Hand & Foot grip clamps
    g.fillStyle(sim.ladder.handLatchedRung >= 0 ? 0x10b981 : 0xe2e8f0, 1);
    g.fillCircle(tipX, tipY, 8);
    g.fillStyle(sim.ladder.footLatchedRung >= 0 ? 0x38bdf8 : 0xe2e8f0, 1);
    g.fillCircle(footX, footY, 8);

    const climbPct = Math.round((sim.ladder.bodyY / 245) * 100);
    placeLabel(torsoX - 74, torsoTopY + 10, `CLIMB ${climbPct}%`, '#7dd3fc');
    placeLabel(torsoX - 74, torsoTopY + 34, `ARM ${Math.round((sim.pair0.angle * 180) / Math.PI)}°`);
    placeLabel(torsoX - 74, torsoTopY + 58, `LEG ${Math.round((sim.pair1.angle * 180) / Math.PI)}°`);
  }

  private drawTorsoMount(x: number, y: number, w: number, h: number): void {
    const g = this.gfx;
    g.fillStyle(0x0f223a, 0.82);
    g.fillRoundedRect(x, y, w, h, 10);
    g.lineStyle(2, 0x38bdf8, 0.55);
    g.strokeRoundedRect(x, y, w, h, 10);

    // Subtle schematic rib/spine lines
    g.lineStyle(1.5, 0xe2e8f0, 0.35);
    g.lineBetween(x + w * 0.35, y + 14, x + w * 0.35, y + h - 14);
    for (let ry = y + 24; ry < y + h - 18; ry += 18) {
      g.lineBetween(x + w * 0.35, ry, x + w * 0.78, ry - 4);
    }
  }

  private drawBoneLever(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    vibrationStrain: number,
    snapped: boolean
  ): void {
    const g = this.gfx;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;

    // Flash red during vibration strain or snap
    const flash = snapped
      ? 0.85
      : vibrationStrain > 0.1
        ? 0.35 + 0.5 * Math.abs(Math.sin(performance.now() * 0.028)) * vibrationStrain
        : 0;
    const boneFill = flash > 0 ? lerpColor(0xf8fafc, 0xff2a4b, flash) : 0xf8fafc;
    const condyleFill = flash > 0 ? lerpColor(0xe2e8f0, 0xff4d6d, flash) : 0xe2e8f0;

    // Outer schematic outline
    g.lineStyle(thickness + 4, 0x0f172a, 0.95);
    g.lineBetween(x1, y1, x2, y2);

    // Main white bone shaft
    g.lineStyle(thickness, boneFill, 1);
    g.lineBetween(x1, y1, x2, y2);

    // Anatomical condyles (rounded bone ends)
    const endR = thickness * 0.78;
    g.fillStyle(condyleFill, 1);
    g.lineStyle(2, 0x0f172a, 0.95);
    g.fillCircle(x1, y1, endR);
    g.strokeCircle(x1, y1, endR);
    g.fillCircle(x2, y2, endR * 0.92);
    g.strokeCircle(x2, y2, endR * 0.92);

    // Crisp schematic highlight & axis line along bone
    g.lineStyle(2, 0xffffff, 0.7);
    g.lineBetween(x1 + nx * (thickness * 0.22), y1 + ny * (thickness * 0.22), x2 + nx * (thickness * 0.22), y2 + ny * (thickness * 0.22));
    g.lineStyle(1, 0x38bdf8, 0.35);
    g.lineBetween(x1, y1, x2, y2);
  }

  private drawStriatedMuscle(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    muscle: MuscleState,
    pair: JointPairState,
    time: number,
    bowSide: number
  ): void {
    const g = this.gfx;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(10, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy * bowSide;
    const ny = ux * bowSide;

    // Tendon anchor zones (first 16% and last 16% are fibrous white tendons!)
    const t1x = x1 + dx * 0.16;
    const t1y = y1 + dy * 0.16;
    const t2x = x1 + dx * 0.84;
    const t2y = y1 + dy * 0.84;

    // Draw crisp white fibrous tendons
    g.lineStyle(5, 0xe2e8f0, 0.95);
    g.lineBetween(x1, y1, t1x, t1y);
    g.lineBetween(t2x, t2y, x2, y2);

    // Muscle belly visibly THICKENS as it contracts!
    const act = muscle.activation;
    const fatigued = muscle.fatigue > 0.68;
    const rapidPulse = fatigued ? 1 + Math.sin(time * 24) * 0.14 : 1 + Math.sin(time * 12) * muscle.loadPulse * 0.1;
    const bellyWidth = (9 + act * 14) * rapidPulse;

    // Color shifts: Crimson -> Bright Orange at max load -> Bruised Purple when dangerously fatigued
    let baseColor = 0xc81e3a;
    let striationColor = 0xfb7185;

    if (fatigued) {
      const fPulse = 0.5 + 0.5 * Math.sin(time * 22);
      baseColor = lerpColor(0x6b21a8, 0x9333ea, fPulse);
      striationColor = 0xd8b4fe;
    } else if (muscle.loadPulse > 0.05 || pair.vibrationStrain > 0.2) {
      const oPulse = 0.45 + 0.55 * Math.sin(time * 18);
      const blend = Math.max(muscle.loadPulse, pair.vibrationStrain) * oPulse;
      baseColor = lerpColor(0xdc2626, 0xff6a00, blend);
      striationColor = lerpColor(0xfca5a5, 0xfde047, blend);
    } else {
      baseColor = lerpColor(0x991b1b, 0xe11d48, act);
      striationColor = lerpColor(0xdc2626, 0xfda4af, act);
    }

    // Build smooth fusiform (spindle-shaped) muscle belly polygon
    const steps = 10;
    const topPts: { x: number; y: number }[] = [];
    const botPts: { x: number; y: number }[] = [];
    const bowOffset = 6 + act * 7;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const profile = Math.sin(s * Math.PI);
      const cx = lerp(t1x, t2x, s) + nx * (bowOffset * profile);
      const cy = lerp(t1y, t2y, s) + ny * (bowOffset * profile);
      const halfW = bellyWidth * 0.5 * Math.pow(profile, 0.72) + 2;
      topPts.push({ x: cx + nx * halfW, y: cy + ny * halfW });
      botPts.push({ x: cx - nx * halfW, y: cy - ny * halfW });
    }

    g.fillStyle(baseColor, 0.94);
    g.beginPath();
    g.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i <= steps; i++) g.lineTo(topPts[i].x, topPts[i].y);
    for (let i = steps; i >= 0; i--) g.lineTo(botPts[i].x, botPts[i].y);
    g.closePath();
    g.fillPath();

    // Crisp outline around muscle belly
    g.lineStyle(1.5, 0x0f172a, 0.85);
    g.strokePath();

    // Longitudinal anatomical striations (5 curved fiber lines inside belly)
    g.lineStyle(1.2, striationColor, 0.55 + act * 0.35);
    for (const frac of [-0.55, -0.25, 0, 0.25, 0.55]) {
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const profile = Math.sin(s * Math.PI);
        const cx = lerp(t1x, t2x, s) + nx * (bowOffset * profile);
        const cy = lerp(t1y, t2y, s) + ny * (bowOffset * profile);
        const offset = bellyWidth * 0.44 * frac * Math.pow(profile, 0.72);
        const px = cx + nx * offset;
        const py = cy + ny * offset;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  }

  private drawJointHinge(x: number, y: number, pair: JointPairState, time: number): void {
    const g = this.gfx;

    // Crossed ligament straps at the hinge joint
    const ligColor = pair.snapped ? 0xff2a4b : pair.stress > 0.5 ? 0xf97316 : 0xe2e8f0;
    g.lineStyle(2.5, ligColor, pair.snapped ? 0.5 : 0.8);
    if (!pair.snapped) {
      g.lineBetween(x - 10, y - 10, x + 10, y + 10);
      g.lineBetween(x - 10, y + 10, x + 10, y - 10);
    } else {
      // Snapped torn ligament ends + spark burst
      g.lineBetween(x - 14, y - 12, x - 4, y - 4);
      g.lineBetween(x + 14, y + 12, x + 5, y + 5);
      g.lineStyle(2, 0xfde047, 0.9);
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + time * 6;
        g.lineBetween(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10, x + Math.cos(ang) * 22, y + Math.sin(ang) * 22);
      }
    }

    // Center pivot ring
    g.fillStyle(0x0b1628, 1);
    g.fillCircle(x, y, 7);
    g.lineStyle(2.5, pair.snapped ? 0xff2a4b : 0x38bdf8, 1);
    g.strokeCircle(x, y, 7);

    // Wavy friction shimmer lines around dangerously fatigued joint
    const maxFat = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
    if (maxFat > 0.65) {
      const intensity = (maxFat - 0.65) / 0.35;
      g.lineStyle(2, 0xc084fc, 0.5 + intensity * 0.45);
      for (let ring = 0; ring < 2; ring++) {
        const baseR = 24 + ring * 11;
        g.beginPath();
        for (let i = 0; i <= 24; i++) {
          const ang = (i / 24) * Math.PI * 2;
          const wave = Math.sin(ang * 7 + time * 16 + ring * 2) * (2.5 + intensity * 3);
          const px = x + Math.cos(ang) * (baseR + wave);
          const py = y + Math.sin(ang) * (baseR + wave);
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.strokePath();
      }
    }
  }

  private drawJointAngleArc(
    x: number,
    y: number,
    radius: number,
    startRad: number,
    endRad: number,
    pair: JointPairState
  ): void {
    const g = this.gfx;
    const color = pair.snapped ? 0xff2a4b : pair.stress > 0.55 ? 0xf97316 : 0x38bdf8;
    g.lineStyle(2, color, 0.72);
    const ccw = endRad < startRad;
    g.beginPath();
    g.arc(x, y, radius, startRad, endRad, ccw);
    g.strokePath();

    // Small end ticks on the arc
    g.lineStyle(1.5, color, 0.9);
    g.lineBetween(
      x + Math.cos(endRad) * (radius - 5),
      y + Math.sin(endRad) * (radius - 5),
      x + Math.cos(endRad) * (radius + 5),
      y + Math.sin(endRad) * (radius + 5)
    );
  }
}
