'use client';

import { useEffect, useRef } from 'react';

type Building = {
  x: number;
  width: number;
  height: number;
  windowRows: number;
  windowCols: number;
};

type Spark = {
  life: number;
  maxLife: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const createSkyline = (width: number, height: number): Building[] => {
  const horizon = height * 0.55;
  const buildings: Building[] = [];
  let x = 0;

  while (x < width) {
    const w = lerp(width * 0.08, width * 0.18, Math.random());
    const h = lerp(height * 0.2, height * 0.45, Math.random());
    buildings.push({
      x,
      width: w,
      height: h,
      windowRows: 3 + Math.floor(Math.random() * 5),
      windowCols: 2 + Math.floor(Math.random() * 4)
    });
    x += w * 0.8;
  }

  return buildings.map((building) => ({
    ...building,
    height: Math.min(building.height, horizon)
  }));
};

const createSparks = (count: number): Spark[] =>
  Array.from({ length: count }, () => ({
    life: Math.random(),
    maxLife: 0.6 + Math.random() * 0.9,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0
  }));

const SpiderAnimation = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const state = {
      width: 0,
      height: 0,
      buildings: [] as Building[],
      sparks: createSparks(120),
      start: performance.now()
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.width = rect.width;
      state.height = rect.height;
      state.buildings = createSkyline(state.width, state.height);
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const drawBackground = (time: number) => {
      const { width, height } = state;
      context.save();

      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#05081a');
      gradient.addColorStop(0.5, '#0f1f42');
      gradient.addColorStop(1, '#1c2b56');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      const starCount = 70;
      for (let i = 0; i < starCount; i += 1) {
        const flicker = (Math.sin(time * 0.0007 + i) + 1) * 0.5;
        context.globalAlpha = 0.4 + flicker * 0.5;
        context.fillStyle = '#9dc8ff';
        const size = 1 + flicker * 1.5;
        context.fillRect((i * 97) % width, (i * 53) % (height * 0.5), size, size);
      }

      context.globalAlpha = 1;
      state.buildings.forEach((building, index) => {
        const baseY = height * 0.95;
        const buildingTop = baseY - building.height;
        const layerGradient = context.createLinearGradient(
          0,
          buildingTop,
          0,
          baseY
        );
        layerGradient.addColorStop(0, ['#08112d', '#0b1737', '#0f1f43'][index % 3]);
        layerGradient.addColorStop(1, '#05081a');
        context.fillStyle = layerGradient;
        context.fillRect(building.x, buildingTop, building.width, building.height);

        context.fillStyle = 'rgba(255, 210, 120, 0.35)';
        const windowSpacingX = building.width / (building.windowCols + 1);
        const windowSpacingY = building.height / (building.windowRows + 1);
        for (let r = 1; r <= building.windowRows; r += 1) {
          for (let c = 1; c <= building.windowCols; c += 1) {
            if ((r + c + index) % 2 === 0) {
              const wx = building.x + c * windowSpacingX - windowSpacingX * 0.2;
              const wy = baseY - r * windowSpacingY - windowSpacingY * 0.2;
              context.fillRect(wx, wy, windowSpacingX * 0.4, windowSpacingY * 0.4);
            }
          }
        }
      });

      context.restore();
    };

    const drawGround = () => {
      const { width, height } = state;
      const groundY = height * 0.95;

      const groundGradient = context.createLinearGradient(0, groundY, 0, height);
      groundGradient.addColorStop(0, 'rgba(20, 28, 54, 0.9)');
      groundGradient.addColorStop(1, 'rgba(9, 12, 24, 0.95)');
      context.fillStyle = groundGradient;
      context.fillRect(0, groundY, width, height - groundY);

      context.strokeStyle = 'rgba(255, 60, 90, 0.15)';
      context.lineWidth = 2;
      for (let i = 0; i < 12; i += 1) {
        const dashY = groundY + i * 6;
        context.beginPath();
        context.moveTo(0, dashY);
        context.lineTo(width, dashY);
        context.stroke();
      }

      context.save();
      context.translate(width * 0.5, groundY + 10);
      context.scale(1, 0.3);
      const shadowRadius = width * 0.18;
      const radialShadow = context.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        shadowRadius
      );
      radialShadow.addColorStop(0, 'rgba(0, 0, 0, 0.4)');
      radialShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = radialShadow;
      context.beginPath();
      context.arc(0, 0, shadowRadius, 0, Math.PI * 2);
      context.fill();
      context.restore();
    };

    const updateSparks = (
      foot: { x: number; y: number },
      energy: number,
      scale: number
    ) => {
      const { sparks } = state;
      const flameAreaRadius = 90 * scale;

      sparks.forEach((spark) => {
        if (spark.life >= spark.maxLife * 0.95 || energy < 0.05) {
          spark.life = 0;
          spark.maxLife = 0.4 + Math.random() * 0.5;
          const angle = Math.random() * Math.PI * 2;
          const speed = (0.6 + Math.random() * 1.4) * energy * 160 * scale;
          spark.vx = Math.cos(angle) * speed;
          spark.vy = Math.sin(angle) * speed * 0.45;
          spark.x = foot.x + (Math.random() - 0.5) * flameAreaRadius * 0.4;
          spark.y = foot.y + (Math.random() - 0.5) * flameAreaRadius * 0.4;
        } else {
          spark.life += 0.016;
          spark.x += spark.vx * 0.016;
          spark.y += spark.vy * 0.016 - 18 * energy * scale * 0.016;
          spark.vx *= 0.98;
          spark.vy *= 0.96;
        }

        const alpha =
          (1 - spark.life / spark.maxLife) * (0.35 + energy * 0.6);
        context.fillStyle = `rgba(255, ${Math.floor(
          160 + energy * 80
        )}, 100, ${alpha})`;
        context.beginPath();
        context.arc(
          spark.x,
          spark.y,
          6 * scale * (0.3 + energy),
          0,
          Math.PI * 2
        );
        context.fill();
      });
    };

    const drawSpiderman = (time: number) => {
      const { width, height } = state;
      const baseY = height * 0.8;
      const baseX = width * 0.5;
      const scale = Math.min(width, height) / 520;
      const cycle = 5200;
      const elapsed = (time - state.start) % cycle;
      const t = elapsed / cycle;

      const crouchProgress = clamp(t / 0.18, 0, 1);
      const airProgress = clamp((t - 0.18) / 0.54, 0, 1);
      const landingProgress = clamp((t - 0.78) / 0.22, 0, 1);
      const kickProgress = clamp((t - 0.46) / 0.18, 0, 1);
      const tuckProgress = clamp((airProgress - 0.2) / 0.5, 0, 1);

      const crouchDepth = easeInOutCubic(crouchProgress) * 28 * scale;
      const jumpHeight = Math.sin(Math.PI * airProgress) * 180 * scale;
      const landingDip = easeInOutCubic(landingProgress) * 24 * scale;
      const translateY = baseY + crouchDepth - jumpHeight + landingDip;

      const rotation =
        -Math.PI * 2 * easeInOutCubic(Math.pow(airProgress, 0.82));

      const torsoLength = 160 * scale;
      const headRadius = 28 * scale;
      const upperLimb = 70 * scale;
      const lowerLimb = 58 * scale;
      const limbThickness = 16 * scale;

      const drawSuitSegment = (
        fromX: number,
        fromY: number,
        toX: number,
        toY: number,
        color: string
      ) => {
        context.strokeStyle = color;
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.lineWidth = limbThickness;
        context.beginPath();
        context.moveTo(fromX, fromY);
        context.lineTo(toX, toY);
        context.stroke();
      };

      const segmentEnd = (
        originX: number,
        originY: number,
        angle: number,
        length: number
      ) => ({
        x: originX + Math.sin(angle) * length,
        y: originY + Math.cos(angle) * length
      });

      const hipY = 32 * scale;
      const leftLegHipAngle =
        lerp(0.55, -1.45, tuckProgress) + kickProgress * 0.3;
      const leftLegKneeAngle = lerp(0.9, 1.7, 1 - tuckProgress);
      const rightLegHipAngle =
        lerp(0.45, -2.4, tuckProgress) - kickProgress * 1.1;
      const rightLegKneeAngle = lerp(1.1, 0.15, kickProgress);

      const rightArmShoulder =
        lerp(-1.1, 1.8, tuckProgress) + kickProgress * 0.6;
      const rightArmElbow = lerp(1.4, 0.8, kickProgress);
      const leftArmShoulder = lerp(1.3, -1.6, tuckProgress);
      const leftArmElbow = lerp(1.2, 0.85, tuckProgress);

      context.save();
      context.translate(baseX, translateY);
      context.rotate(rotation);

      const torsoGradient = context.createLinearGradient(
        0,
        -torsoLength * 0.45,
        0,
        torsoLength * 0.35
      );
      torsoGradient.addColorStop(0, '#d62828');
      torsoGradient.addColorStop(0.4, '#ab1f33');
      torsoGradient.addColorStop(0.7, '#114b92');
      torsoGradient.addColorStop(1, '#092f65');

      context.fillStyle = torsoGradient;
      const torsoWidth = 62 * scale;
      context.beginPath();
      context.moveTo(-torsoWidth * 0.6, -torsoLength * 0.4);
      context.bezierCurveTo(
        -torsoWidth,
        -torsoLength * 0.15,
        -torsoWidth * 0.75,
        torsoLength * 0.25,
        -torsoWidth * 0.3,
        torsoLength * 0.45
      );
      context.lineTo(torsoWidth * 0.3, torsoLength * 0.45);
      context.bezierCurveTo(
        torsoWidth * 0.75,
        torsoLength * 0.25,
        torsoWidth,
        -torsoLength * 0.15,
        torsoWidth * 0.6,
        -torsoLength * 0.4
      );
      context.closePath();
      context.fill();

      context.fillStyle = '#d62828';
      context.beginPath();
      context.arc(0, -torsoLength * 0.55, headRadius, 0, Math.PI * 2);
      context.fill();

      context.strokeStyle = 'rgba(10, 23, 60, 0.4)';
      context.lineWidth = 2 * scale;
      for (let i = 0; i < 4; i += 1) {
        const arcFactor = (i + 1) / 5;
        context.beginPath();
        context.ellipse(
          0,
          -torsoLength * 0.55,
          headRadius * arcFactor,
          headRadius * Math.pow(arcFactor, 1.6),
          0,
          0,
          Math.PI * 2
        );
        context.stroke();
      }

      const eyeWidth = headRadius * 0.95;
      const eyeHeight = headRadius * 0.55;
      context.fillStyle = '#f7f7f7';
      context.beginPath();
      context.moveTo(-eyeWidth * 0.6, -torsoLength * 0.55 - eyeHeight * 0.1);
      context.quadraticCurveTo(
        -eyeWidth * 0.15,
        -torsoLength * 0.55 - eyeHeight * 0.8,
        0,
        -torsoLength * 0.55 - eyeHeight * 0.55
      );
      context.quadraticCurveTo(
        -eyeWidth * 0.1,
        -torsoLength * 0.55,
        -eyeWidth * 0.6,
        -torsoLength * 0.55 + eyeHeight * 0.15
      );
      context.closePath();
      context.fill();

      context.beginPath();
      context.moveTo(eyeWidth * 0.6, -torsoLength * 0.55 - eyeHeight * 0.1);
      context.quadraticCurveTo(
        eyeWidth * 0.15,
        -torsoLength * 0.55 - eyeHeight * 0.8,
        0,
        -torsoLength * 0.55 - eyeHeight * 0.55
      );
      context.quadraticCurveTo(
        eyeWidth * 0.1,
        -torsoLength * 0.55,
        eyeWidth * 0.6,
        -torsoLength * 0.55 + eyeHeight * 0.15
      );
      context.closePath();
      context.fill();

      const shouldersY = -torsoLength * 0.3;
      const hipsY = hipY;

      const leftShoulder = { x: -torsoWidth * 0.55, y: shouldersY };
      const rightShoulder = { x: torsoWidth * 0.55, y: shouldersY };
      const hipCenter = { x: 0, y: hipsY };

      const drawArm = (
        shoulder: { x: number; y: number },
        shoulderAngle: number,
        elbowAngle: number,
        isRight: boolean
      ) => {
        const elbow = segmentEnd(
          shoulder.x,
          shoulder.y,
          shoulderAngle,
          upperLimb
        );
        const wrist = segmentEnd(elbow.x, elbow.y, shoulderAngle + elbowAngle, lowerLimb);

        drawSuitSegment(
          shoulder.x,
          shoulder.y,
          elbow.x,
          elbow.y,
          '#d62828'
        );
        drawSuitSegment(elbow.x, elbow.y, wrist.x, wrist.y, '#114b92');

        context.fillStyle = '#d62828';
        context.beginPath();
        context.arc(wrist.x, wrist.y, 10 * scale, 0, Math.PI * 2);
        context.fill();

        if (!isRight && tuckProgress > 0.6) {
          context.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          context.lineWidth = 3 * scale;
          context.beginPath();
          context.moveTo(shoulder.x - 15 * scale, shoulder.y - 30 * scale);
          context.quadraticCurveTo(
            shoulder.x - 50 * scale,
            shoulder.y - 120 * scale,
            wrist.x - 18 * scale,
            wrist.y - 25 * scale
          );
          context.stroke();
        }
      };

      const leftHandAngles = {
        shoulder: leftArmShoulder,
        elbow: leftArmElbow
      };

      const rightHandAngles = {
        shoulder: rightArmShoulder,
        elbow: rightArmElbow
      };

      drawArm(leftShoulder, leftHandAngles.shoulder, leftHandAngles.elbow, false);
      drawArm(rightShoulder, rightHandAngles.shoulder, rightHandAngles.elbow, true);

      const drawLeg = (
        hip: { x: number; y: number },
        hipAngle: number,
        kneeAngle: number,
        colors: { upper: string; lower: string }
      ) => {
        const knee = segmentEnd(hip.x, hip.y, hipAngle, upperLimb);
        const ankle = segmentEnd(knee.x, knee.y, hipAngle + kneeAngle, lowerLimb);
        drawSuitSegment(hip.x, hip.y, knee.x, knee.y, colors.upper);
        drawSuitSegment(knee.x, knee.y, ankle.x, ankle.y, colors.lower);
        return { hip, knee, ankle };
      };

      const leftHip = { x: -torsoWidth * 0.32, y: hipCenter.y };
      const rightHip = { x: torsoWidth * 0.32, y: hipCenter.y };

      const leftLeg = drawLeg(leftHip, leftLegHipAngle, leftLegKneeAngle, {
        upper: '#d62828',
        lower: '#114b92'
      });
      const rightLeg = drawLeg(rightHip, rightLegHipAngle, rightLegKneeAngle, {
        upper: '#d62828',
        lower: '#114b92'
      });

      context.fillStyle = '#092f65';
      context.beginPath();
      context.ellipse(
        0,
        hipCenter.y,
        torsoWidth * 0.55,
        torsoWidth * 0.35,
        0,
        0,
        Math.PI * 2
      );
      context.fill();

      const webbingCount = 6;
      context.strokeStyle = 'rgba(10, 23, 60, 0.25)';
      context.lineWidth = 1.4 * scale;
      for (let i = 0; i < webbingCount; i += 1) {
        const y = lerp(-torsoLength * 0.4, torsoLength * 0.45, i / (webbingCount - 1));
        context.beginPath();
        context.moveTo(-torsoWidth * 0.55, y);
        context.lineTo(torsoWidth * 0.55, y);
        context.stroke();
      }

      context.strokeStyle = 'rgba(10, 23, 60, 0.2)';
      context.lineWidth = 1.3 * scale;
      for (let i = -2; i <= 2; i += 1) {
        context.beginPath();
        context.moveTo(i * torsoWidth * 0.14, -torsoLength * 0.4);
        context.bezierCurveTo(
          i * torsoWidth * 0.25,
          -torsoLength * 0.08,
          i * torsoWidth * 0.3,
          torsoLength * 0.12,
          i * torsoWidth * 0.1,
          torsoLength * 0.45
        );
        context.stroke();
      }

      const kickFlameStrength = Math.pow(Math.sin(kickProgress * Math.PI), 1.3);
      const foot = rightLeg.ankle;

      const flameRadius = 80 * scale * kickFlameStrength;
      if (kickFlameStrength > 0.05) {
        const flameGradient = context.createRadialGradient(
          foot.x,
          foot.y,
          0,
          foot.x,
          foot.y,
          flameRadius
        );
        flameGradient.addColorStop(0, 'rgba(255, 210, 110, 0.95)');
        flameGradient.addColorStop(0.35, 'rgba(255, 120, 40, 0.8)');
        flameGradient.addColorStop(0.7, 'rgba(255, 40, 40, 0.5)');
        flameGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        context.fillStyle = flameGradient;
        context.beginPath();
        context.ellipse(
          foot.x + flameRadius * 0.05,
          foot.y,
          flameRadius * 0.85,
          flameRadius * 0.5,
          Math.PI * -0.1,
          0,
          Math.PI * 2
        );
        context.fill();

        context.lineWidth = 6 * scale;
        context.strokeStyle = 'rgba(255, 230, 160, 0.7)';
        context.beginPath();
        context.moveTo(foot.x - flameRadius * 0.4, foot.y - flameRadius * 0.2);
        context.quadraticCurveTo(
          foot.x + flameRadius * 0.35,
          foot.y - flameRadius * 0.25,
          foot.x + flameRadius * 0.6,
          foot.y
        );
        context.stroke();
      }

      context.fillStyle = '#d62828';
      context.beginPath();
      context.arc(foot.x, foot.y, 12 * scale, 0, Math.PI * 2);
      context.fill();

      context.restore();

      updateSparks(rightLeg.ankle, kickFlameStrength, scale);
    };

    let animationFrame = 0;

    const render = (time: number) => {
      const { width, height } = state;
      context.clearRect(0, 0, width, height);
      drawBackground(time);
      drawGround();
      drawSpiderman(time);
      animationFrame = requestAnimationFrame(render);
    };

    animationFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="spider-canvas" />;
};

export default SpiderAnimation;
