import React, { useEffect, useState } from 'react';
import { DEFAULT_POSE } from '../data/puppetData';
import { PuppetPose, PuppetRole } from '../types/puppet';
import {
  CaishenExplodedParts,
  loadBackgroundRemovedImage,
  loadCaishenExplodedParts,
  loadWenchouExplodedParts,
  loadZhongkuiExplodedParts,
  WenchouExplodedParts,
  ZhongkuiExplodedParts,
} from './UploadedPuppetImage';

interface PuppetVectorProps {
  role: PuppetRole;
  pose?: PuppetPose;
  showStrings?: boolean;
  showPaddle?: boolean;
  highlightedStringId?: string | null;
  robeColorOverride?: string;
  showProp?: boolean;
  puppetImageSrc?: string;
  articulatedSheetSrc?: string;
  caishenSheetSrc?: string;
  wenchouSheetSrc?: string;
  className?: string;
  onPaddlePointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
}

function rotatePoint(px: number, py: number, ox: number, oy: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = px - ox;
  const dy = py - oy;
  return {
    x: ox + dx * cos - dy * sin,
    y: oy + dx * sin + dy * cos,
  };
}

export const PuppetVector: React.FC<PuppetVectorProps> = ({
  role,
  pose = DEFAULT_POSE,
  showStrings = true,
  showPaddle = true,
  highlightedStringId = null,
  robeColorOverride,
  showProp = true,
  puppetImageSrc,
  articulatedSheetSrc,
  caishenSheetSrc,
  wenchouSheetSrc,
  className = 'w-full h-full',
  onPaddlePointerDown,
}) => {
  const [resolvedPuppetSrc, setResolvedPuppetSrc] = useState<string | null>(
    puppetImageSrc ?? null,
  );
  const [articulatedParts, setArticulatedParts] = useState<ZhongkuiExplodedParts | null>(null);
  const [caishenParts, setCaishenParts] = useState<CaishenExplodedParts | null>(null);
  const [wenchouParts, setWenchouParts] = useState<WenchouExplodedParts | null>(null);

  useEffect(() => {
    if (!puppetImageSrc) {
      setResolvedPuppetSrc(null);
      return;
    }
    let active = true;
    loadBackgroundRemovedImage(puppetImageSrc)
      .then((url) => {
        if (active) setResolvedPuppetSrc(url);
      })
      .catch(() => {
        if (active) setResolvedPuppetSrc(puppetImageSrc);
      });
    return () => {
      active = false;
    };
  }, [puppetImageSrc]);

  useEffect(() => {
    if (!articulatedSheetSrc) {
      setArticulatedParts(null);
      return;
    }
    let active = true;
    loadZhongkuiExplodedParts(articulatedSheetSrc)
      .then((parts) => {
        if (active) setArticulatedParts(parts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [articulatedSheetSrc]);

  useEffect(() => {
    if (!caishenSheetSrc) {
      setCaishenParts(null);
      return;
    }
    let active = true;
    loadCaishenExplodedParts(caishenSheetSrc)
      .then((parts) => {
        if (active) setCaishenParts(parts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [caishenSheetSrc]);

  useEffect(() => {
    if (!wenchouSheetSrc) {
      setWenchouParts(null);
      return;
    }
    let active = true;
    loadWenchouExplodedParts(wenchouSheetSrc)
      .then((parts) => {
        if (active) setWenchouParts(parts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [wenchouSheetSrc]);

  const primaryRobe = robeColorOverride ?? role.colorPrimary;
  const secondaryColor = role.colorSecondary;
  const accentColor = role.colorAccent;

  const isWukong = role.id === 'wukong';
  const isWenchou = role.id === 'wenchou';
  const isZhongkui = role.id === 'zhongkui';
  const isCaishen = role.id === 'caishen';

  const bodyCenterX = 180 + pose.paddleX * 0.9;
  const bodyBaseY = 178 + pose.paddleY * 0.8;

  const paddleCx = 180 + pose.paddleX;
  const paddleCy = 32 + pose.paddleY * 0.45;
  const paddleTilt = pose.paddleTilt;

  const torsoPivotX = bodyCenterX;
  const torsoPivotY = bodyBaseY + 55;
  const bodyTilt = pose.torsoSway + pose.paddleTilt * 0.35;

  const toWorldFromTorso = (lx: number, ly: number) =>
    rotatePoint(bodyCenterX + lx, bodyBaseY + ly, torsoPivotX, torsoPivotY, bodyTilt);

  const headCenterLocal = { x: pose.headTurn * 0.4, y: -58 };
  const headPivotWorld = toWorldFromTorso(headCenterLocal.x, headCenterLocal.y + 22);
  const headTotalAngle = bodyTilt + pose.headNod;

  const crownAnchor = rotatePoint(
    headPivotWorld.x,
    headPivotWorld.y - 68,
    headPivotWorld.x,
    headPivotWorld.y,
    headTotalAngle,
  );
  const leftEarAnchor = rotatePoint(
    headPivotWorld.x - 26,
    headPivotWorld.y - 16,
    headPivotWorld.x,
    headPivotWorld.y,
    headTotalAngle,
  );
  const rightEarAnchor = rotatePoint(
    headPivotWorld.x + 26,
    headPivotWorld.y - 16,
    headPivotWorld.x,
    headPivotWorld.y,
    headTotalAngle,
  );

  const leftShoulder = toWorldFromTorso(-38, -22);
  const rightShoulder = toWorldFromTorso(38, -22);

  const leftUpperAngle = bodyTilt + pose.leftArmRaise;
  const leftElbow = rotatePoint(
    leftShoulder.x - 42,
    leftShoulder.y + 18,
    leftShoulder.x,
    leftShoulder.y,
    leftUpperAngle,
  );
  const leftWrist = rotatePoint(
    leftElbow.x - 40,
    leftElbow.y + 10,
    leftElbow.x,
    leftElbow.y,
    leftUpperAngle + pose.leftForearmBend,
  );

  const rightUpperAngle = bodyTilt - pose.rightArmRaise;
  const rightElbow = rotatePoint(
    rightShoulder.x + 42,
    rightShoulder.y + 18,
    rightShoulder.x,
    rightShoulder.y,
    rightUpperAngle,
  );
  const rightWrist = rotatePoint(
    rightElbow.x + 40,
    rightElbow.y + 10,
    rightElbow.x,
    rightElbow.y,
    rightUpperAngle - pose.rightForearmBend,
  );

  const leftHip = toWorldFromTorso(-18, 92);
  const rightHip = toWorldFromTorso(18, 92);
  const leftKnee = rotatePoint(
    leftHip.x,
    leftHip.y + 42,
    leftHip.x,
    leftHip.y,
    bodyTilt * 0.4 - pose.leftLegLift,
  );
  const rightKnee = rotatePoint(
    rightHip.x,
    rightHip.y + 42,
    rightHip.x,
    rightHip.y,
    bodyTilt * 0.4 + pose.rightLegLift,
  );

  const getPaddlePin = (dx: number, dy = 0) =>
    rotatePoint(paddleCx + dx, paddleCy + dy, paddleCx, paddleCy, paddleTilt);

  const imgDx = pose.paddleX * 0.9;
  const imgDy = pose.paddleY * 0.8;
  const imgTilt =
    bodyTilt +
    pose.headNod * 0.25 +
    (pose.rightLegLift - pose.leftLegLift) * 0.12 +
    (pose.leftArmRaise - pose.rightArmRaise) * 0.06;

  const toImageWorld = (lx: number, ly: number) => {
    const r = rotatePoint(lx, ly, 180, 256, imgTilt);
    return { x: r.x + imgDx, y: r.y + imgDy };
  };

  const stringsList = puppetImageSrc
    ? [
        { id: 'head-center', from: getPaddlePin(0, -4), to: toImageWorld(180, 88) },
        { id: 'ear-left', from: getPaddlePin(-28, -2), to: toImageWorld(134, 137) },
        { id: 'ear-right', from: getPaddlePin(28, -2), to: toImageWorld(226, 137) },
        { id: 'shoulder-left', from: getPaddlePin(-44, 4), to: toImageWorld(149, 247) },
        { id: 'shoulder-right', from: getPaddlePin(44, 4), to: toImageWorld(211, 247) },
        { id: 'hand-left', from: getPaddlePin(-66, 8), to: toImageWorld(84, 269) },
        { id: 'hand-right', from: getPaddlePin(66, 8), to: toImageWorld(276, 269) },
        { id: 'leg-left', from: getPaddlePin(-18, 10), to: toImageWorld(158, 371) },
        { id: 'leg-right', from: getPaddlePin(18, 10), to: toImageWorld(202, 371) },
        { id: 'waist-back', from: getPaddlePin(10, 12), to: toImageWorld(180, 314) },
      ]
    : [
        { id: 'head-center', from: getPaddlePin(0, -4), to: crownAnchor },
        { id: 'ear-left', from: getPaddlePin(-28, -2), to: leftEarAnchor },
        { id: 'ear-right', from: getPaddlePin(28, -2), to: rightEarAnchor },
        { id: 'shoulder-left', from: getPaddlePin(-44, 4), to: leftShoulder },
        { id: 'shoulder-right', from: getPaddlePin(44, 4), to: rightShoulder },
        { id: 'hand-left', from: getPaddlePin(-66, 8), to: leftWrist },
        { id: 'hand-right', from: getPaddlePin(66, 8), to: rightWrist },
        { id: 'leg-left', from: getPaddlePin(-18, 10), to: leftKnee },
        { id: 'leg-right', from: getPaddlePin(18, 10), to: rightKnee },
        {
          id: 'waist-back',
          from: getPaddlePin(10, 12),
          to: toWorldFromTorso(0, 42),
        },
      ];

  const isAnyHighlighted = Boolean(highlightedStringId);

  return (
    <svg
      viewBox="0 0 360 470"
      className={className}
      role="img"
      aria-label={`${role.hangdang} ${role.title} 提线木偶`}
    >
      <defs>
        <linearGradient id={`robe-grad-${role.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={primaryRobe} />
          <stop offset="100%" stopColor={primaryRobe} stopOpacity="0.9" />
        </linearGradient>
        <filter id="puppet-shadow" x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#1C1612" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Floor shadow ellipse */}
      <ellipse cx={bodyCenterX} cy={434} rx={52} ry={10} fill="#1C1612" opacity={0.14} />

      {/* Silk Strings */}
      {showStrings && (
        <g pointerEvents="none">
          {stringsList.map((s) => {
            const isHighlighted = highlightedStringId === s.id;
            return (
              <g key={s.id}>
                <line
                  x1={s.from.x}
                  y1={s.from.y}
                  x2={s.to.x}
                  y2={s.to.y}
                  stroke={isHighlighted ? '#FBBF24' : '#F3EBDD'}
                  strokeWidth={isHighlighted ? 2.2 : 1.15}
                  strokeOpacity={isAnyHighlighted ? (isHighlighted ? 1 : 0.25) : 0.78}
                  strokeDasharray={s.id === 'waist-back' ? '3 2' : undefined}
                />
                {isHighlighted && (
                  <circle
                    cx={s.to.x}
                    cy={s.to.y}
                    r={4.5}
                    fill="#FBBF24"
                    stroke="#8E1C0E"
                    strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* Wooden Control Paddle (勾牌) */}
      {showPaddle && (
        <g
          transform={`translate(${paddleCx}, ${paddleCy}) rotate(${paddleTilt})`}
          onPointerDown={onPaddlePointerDown}
          className={onPaddlePointerDown ? 'cursor-grab active:cursor-grabbing' : undefined}
        >
          <rect
            x={-76}
            y={-5}
            width={152}
            height={11}
            rx={4}
            fill="#6C4321"
            stroke="#3B210E"
            strokeWidth={1.5}
          />
          <rect
            x={-52}
            y={7}
            width={104}
            height={7}
            rx={3}
            fill="#86562E"
            stroke="#3B210E"
            strokeWidth={1.2}
          />
          <path d="M -14 -5 C -14 -20, 14 -20, 14 -5" fill="none" stroke="#3B210E" strokeWidth={3} />
          {[-66, -44, -28, 0, 28, 44, 66].map((px) => (
            <circle key={px} cx={px} cy={0} r={2.2} fill="#E6C16C" />
          ))}
        </g>
      )}

      {/* PUPPET BODY */}
      {wenchouSheetSrc && wenchouParts ? (
        <g filter="url(#puppet-shadow)">
          {/* Articulated Legs & Shoes */}
          <g>
            <g transform={`translate(${leftHip.x}, ${leftHip.y}) rotate(${bodyTilt * 0.4 - pose.leftLegLift})`}>
              <g transform={`rotate(${pose.leftLegLift * 0.35}, -4, 34)`}>
                <image
                  href={wenchouParts.legL}
                  x={-36}
                  y={28}
                  width={46}
                  height={32}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>

            <g transform={`translate(${rightHip.x}, ${rightHip.y}) rotate(${bodyTilt * 0.4 + pose.rightLegLift})`}>
              <g transform={`rotate(${-pose.rightLegLift * 0.35}, 4, 34)`}>
                <image
                  href={wenchouParts.legR}
                  x={-10}
                  y={28}
                  width={46}
                  height={32}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          </g>

          {/* Articulated Left Arm (Blue Wide Sleeve + Hand) */}
          <g transform={`translate(${leftShoulder.x}, ${leftShoulder.y}) rotate(${leftUpperAngle})`}>
            <g transform={`translate(-55, 40) rotate(${pose.leftForearmBend})`}>
              <image
                href={wenchouParts.handL}
                x={-23}
                y={-9}
                width={28}
                height={22}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
            <image
              href={wenchouParts.sleeveL}
              x={-64}
              y={-12}
              width={84}
              height={104}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Articulated Right Arm (Blue Wide Sleeve + Hand + Folding Fan) */}
          <g transform={`translate(${rightShoulder.x}, ${rightShoulder.y}) rotate(${rightUpperAngle})`}>
            <g transform={`translate(55, 40) rotate(${-pose.rightForearmBend})`}>
              <image
                href={wenchouParts.handR}
                x={-5}
                y={-9}
                width={28}
                height={22}
                preserveAspectRatio="xMidYMid meet"
              />
              {showProp && (
                <image
                  href={wenchouParts.fan}
                  x={10}
                  y={-28}
                  width={36}
                  height={26}
                  transform="rotate(-14 22 -10)"
                  preserveAspectRatio="xMidYMid meet"
                />
              )}
            </g>
            <image
              href={wenchouParts.sleeveR}
              x={-20}
              y={-12}
              width={84}
              height={104}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Articulated Torso & Blue Robe with Red Satchel */}
          <g transform={`translate(${torsoPivotX}, ${torsoPivotY}) rotate(${bodyTilt}) translate(${-torsoPivotX}, ${-torsoPivotY})`}>
            <image
              href={wenchouParts.robe}
              x={bodyCenterX - 66}
              y={bodyBaseY - 34}
              width={132}
              height={174}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Articulated Head & Blue Cap */}
          <g
            transform={`translate(${headPivotWorld.x}, ${headPivotWorld.y}) rotate(${headTotalAngle}) scale(${1 - Math.abs(pose.headTurn) * 0.004}, 1)`}
          >
            <image
              href={wenchouParts.head}
              x={-43}
              y={-84}
              width={86}
              height={98}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      ) : caishenSheetSrc && caishenParts ? (
        <g filter="url(#puppet-shadow)">
          {/* Articulated Legs & Boots */}
          <g>
            <g transform={`translate(${leftHip.x}, ${leftHip.y}) rotate(${bodyTilt * 0.4 - pose.leftLegLift})`}>
              <g transform={`rotate(${pose.leftLegLift * 0.35}, -4, 34)`}>
                <image
                  href={caishenParts.legL}
                  x={-26}
                  y={-6}
                  width={42}
                  height={94}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>

            <g transform={`translate(${rightHip.x}, ${rightHip.y}) rotate(${bodyTilt * 0.4 + pose.rightLegLift})`}>
              <g transform={`rotate(${-pose.rightLegLift * 0.35}, 4, 34)`}>
                <image
                  href={caishenParts.legR}
                  x={-16}
                  y={-6}
                  width={42}
                  height={94}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          </g>

          {/* Articulated Left Arm (Red Wide Sleeve + Blue Cuff + Hand) */}
          <g transform={`translate(${leftShoulder.x}, ${leftShoulder.y}) rotate(${leftUpperAngle - 16})`}>
            <image
              href={caishenParts.sleeveL}
              x={-60}
              y={-13}
              width={64}
              height={74}
              preserveAspectRatio="xMidYMid meet"
            />
            <g transform={`translate(-56, 12) rotate(${pose.leftForearmBend})`}>
              <image
                href={caishenParts.handL}
                x={-24}
                y={-11}
                width={26}
                height={24}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          </g>

          {/* Articulated Right Arm (Red Wide Sleeve + Blue Cuff + Hand + Folding Fan) */}
          <g transform={`translate(${rightShoulder.x}, ${rightShoulder.y}) rotate(${rightUpperAngle + 16})`}>
            <image
              href={caishenParts.sleeveR}
              x={-4}
              y={-13}
              width={64}
              height={74}
              preserveAspectRatio="xMidYMid meet"
            />
            <g transform={`translate(56, 12) rotate(${-pose.rightForearmBend})`}>
              <image
                href={caishenParts.handR}
                x={-2}
                y={-11}
                width={26}
                height={24}
                preserveAspectRatio="xMidYMid meet"
              />
              {showProp && (
                <image
                  href={caishenParts.fan}
                  x={10}
                  y={-30}
                  width={34}
                  height={22}
                  transform="rotate(-14 22 -12)"
                  preserveAspectRatio="xMidYMid meet"
                />
              )}
            </g>
          </g>

          {/* Articulated Torso & Red Robe */}
          <g transform={`translate(${torsoPivotX}, ${torsoPivotY}) rotate(${bodyTilt}) translate(${-torsoPivotX}, ${-torsoPivotY})`}>
            <image
              href={caishenParts.robe}
              x={bodyCenterX - 67}
              y={bodyBaseY - 34}
              width={134}
              height={160}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Articulated Head & Double-Wing Official Hat */}
          <g
            transform={`translate(${headPivotWorld.x}, ${headPivotWorld.y}) rotate(${headTotalAngle}) scale(${1 - Math.abs(pose.headTurn) * 0.004}, 1)`}
          >
            <image
              href={caishenParts.head}
              x={-66}
              y={-92}
              width={132}
              height={114}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      ) : articulatedSheetSrc && articulatedParts ? (
        <g filter="url(#puppet-shadow)">
          {/* Articulated Legs & Boots */}
          <g>
            <g transform={`translate(${leftHip.x}, ${leftHip.y}) rotate(${bodyTilt * 0.4 - pose.leftLegLift})`}>
              <g transform={`rotate(${pose.leftLegLift * 0.35}, -6, 30)`}>
                <image
                  href={articulatedParts.bootL}
                  x={-34}
                  y={16}
                  width={56}
                  height={56}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>

            <g transform={`translate(${rightHip.x}, ${rightHip.y}) rotate(${bodyTilt * 0.4 + pose.rightLegLift})`}>
              <g transform={`rotate(${-pose.rightLegLift * 0.35}, 6, 30)`}>
                <image
                  href={articulatedParts.bootR}
                  x={-22}
                  y={16}
                  width={56}
                  height={56}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          </g>

          {/* Articulated Left Arm (Upper Arm + Wide Sleeve + Forearm/Hand) */}
          <g transform={`translate(${leftShoulder.x}, ${leftShoulder.y}) rotate(${leftUpperAngle})`}>
            <g transform="rotate(64)">
              <image
                href={articulatedParts.upperArmL}
                x={-16}
                y={-8}
                width={28}
                height={42}
                preserveAspectRatio="xMidYMid meet"
              />
              <image
                href={articulatedParts.sleeveL}
                x={-25}
                y={-8}
                width={50}
                height={86}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
            <g transform={`translate(-42, 18) rotate(${pose.leftForearmBend})`}>
              <image
                href={articulatedParts.handL}
                x={-50}
                y={-10}
                width={28}
                height={26}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          </g>

          {/* Articulated Right Arm (Upper Arm + Wide Sleeve + Forearm/Hand + Prop) */}
          <g transform={`translate(${rightShoulder.x}, ${rightShoulder.y}) rotate(${rightUpperAngle})`}>
            <g transform="rotate(-64)">
              <image
                href={articulatedParts.upperArmR}
                x={-12}
                y={-8}
                width={28}
                height={42}
                preserveAspectRatio="xMidYMid meet"
              />
              <image
                href={articulatedParts.sleeveR}
                x={-25}
                y={-8}
                width={50}
                height={86}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
            <g transform={`translate(42, 18) rotate(${-pose.rightForearmBend})`}>
              <image
                href={articulatedParts.handR}
                x={22}
                y={-10}
                width={28}
                height={26}
                preserveAspectRatio="xMidYMid meet"
              />
              {showProp && (
                <g transform="translate(44, 0)">
                  {(role.propType === 'fan' || role.propType === 'satchel') && (
                    <g transform="rotate(-18)">
                      <path
                        d="M 0 2 L -16 -24 A 28 28 0 0 1 18 -22 Z"
                        fill="#F4D37C"
                        stroke="#78350F"
                        strokeWidth={1.4}
                      />
                      <line x1={0} y1={2} x2={-8} y2={-22} stroke="#8C6526" strokeWidth={0.9} />
                      <line x1={0} y1={2} x2={1} y2={-24} stroke="#8C6526" strokeWidth={0.9} />
                      <line x1={0} y1={2} x2={10} y2={-22} stroke="#8C6526" strokeWidth={0.9} />
                    </g>
                  )}
                  {role.propType === 'staff' && (
                    <g transform="rotate(14)">
                      <rect x={-3} y={-56} width={6} height={106} rx={3} fill="#C8321C" stroke="#1C1612" strokeWidth={1.3} />
                      <rect x={-3.5} y={-56} width={7} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                      <rect x={-3.5} y={36} width={7} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                    </g>
                  )}
                  {role.propType === 'sword' && (
                    <g transform="rotate(-12)">
                      <path d="M -3 -58 L 0 -68 L 3 -58 L 3 10 L -3 10 Z" fill="#E2E8F0" stroke="#1C1612" strokeWidth={1.3} />
                      <rect x={-10} y={8} width={20} height={5} rx={2} fill="#E6B84D" stroke="#1C1612" strokeWidth={1.2} />
                      <rect x={-2.5} y={13} width={5} height={14} fill="#5C3A1B" stroke="#1C1612" strokeWidth={1.2} />
                    </g>
                  )}
                </g>
              )}
            </g>
          </g>

          {/* Articulated Torso & Robe */}
          <g transform={`translate(${torsoPivotX}, ${torsoPivotY}) rotate(${bodyTilt}) translate(${-torsoPivotX}, ${-torsoPivotY})`}>
            <image
              href={articulatedParts.robe}
              x={bodyCenterX - 66}
              y={bodyBaseY - 34}
              width={132}
              height={146}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Articulated Head & Hat */}
          <g
            transform={`translate(${headPivotWorld.x}, ${headPivotWorld.y}) rotate(${headTotalAngle}) scale(${1 - Math.abs(pose.headTurn) * 0.004}, 1)`}
          >
            <image
              href={articulatedParts.head}
              x={-59}
              y={-86}
              width={118}
              height={154}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </g>
      ) : puppetImageSrc ? (
        <g>
          <g
            filter="url(#puppet-shadow)"
            transform={`translate(${imgDx}, ${imgDy}) rotate(${imgTilt} 180 256)`}
          >
            <image
              href={resolvedPuppetSrc ?? puppetImageSrc}
              x={60}
              y={76}
              width={240}
              height={360}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
          {showStrings &&
            highlightedStringId &&
            stringsList
              .filter((s) => s.id === highlightedStringId)
              .map((s) => (
                <circle
                  key={`fg-${s.id}`}
                  cx={s.to.x}
                  cy={s.to.y}
                  r={4.8}
                  fill="#FBBF24"
                  stroke="#8E1C0E"
                  strokeWidth={1.6}
                  pointerEvents="none"
                />
              ))}
        </g>
      ) : (
        <g filter="url(#puppet-shadow)">
        {/* Monkey Tail for Wukong */}
        {isWukong && (
          <g transform={`translate(${torsoPivotX}, ${torsoPivotY}) rotate(${bodyTilt}) translate(${-torsoPivotX}, ${-torsoPivotY})`}>
            <path
              d={`M ${bodyCenterX + 20} ${bodyBaseY + 74} Q ${bodyCenterX + 86} ${bodyBaseY + 95} ${bodyCenterX + 94} ${bodyBaseY + 34} Q ${bodyCenterX + 98} ${bodyBaseY + 12} ${bodyCenterX + 84} ${bodyBaseY + 18}`}
              fill="none"
              stroke="#1C1612"
              strokeWidth={11}
              strokeLinecap="round"
            />
            <path
              d={`M ${bodyCenterX + 20} ${bodyBaseY + 74} Q ${bodyCenterX + 86} ${bodyBaseY + 95} ${bodyCenterX + 94} ${bodyBaseY + 34} Q ${bodyCenterX + 98} ${bodyBaseY + 12} ${bodyCenterX + 84} ${bodyBaseY + 18}`}
              fill="none"
              stroke={primaryRobe}
              strokeWidth={8}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Legs & Boots */}
        <g>
          {/* Left Leg */}
          <g transform={`translate(${leftHip.x}, ${leftHip.y}) rotate(${bodyTilt * 0.4 - pose.leftLegLift})`}>
            <rect
              x={-12}
              y={0}
              width={22}
              height={46}
              rx={7}
              fill={isWukong ? primaryRobe : isWenchou ? '#FBF8F1' : primaryRobe}
              stroke="#1C1612"
              strokeWidth={1.6}
            />
            <circle cx={-1} cy={42} r={2.5} fill="#FBF8F1" />
            <g transform={`rotate(${pose.leftLegLift * 0.35}, -1, 44)`}>
              {isWukong ? (
                <>
                  <rect x={-11} y={45} width={20} height={38} rx={6} fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
                  <path d="M -17 86 Q -2 68 12 86 Z" fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
                </>
              ) : (
                <>
                  <path
                    d="M -11 45 L 9 45 L 11 86 L -14 86 Q -18 84 -11 45 Z"
                    fill={isWenchou ? '#1E3A5F' : '#1F1916'}
                    stroke="#1C1612"
                    strokeWidth={1.6}
                  />
                  <path
                    d="M -15 84 Q -2 90 12 85 L 12 91 Q -2 95 -16 90 Z"
                    fill="#FBF8F1"
                    stroke="#1C1612"
                    strokeWidth={1.4}
                  />
                  {!isWenchou && (
                    <rect x={-10} y={45} width={18} height={6} fill={accentColor} stroke="#1C1612" strokeWidth={1} />
                  )}
                </>
              )}
            </g>
          </g>

          {/* Right Leg */}
          <g transform={`translate(${rightHip.x}, ${rightHip.y}) rotate(${bodyTilt * 0.4 + pose.rightLegLift})`}>
            <rect
              x={-10}
              y={0}
              width={22}
              height={46}
              rx={7}
              fill={isWukong ? primaryRobe : isWenchou ? '#FBF8F1' : primaryRobe}
              stroke="#1C1612"
              strokeWidth={1.6}
            />
            <circle cx={1} cy={42} r={2.5} fill="#FBF8F1" />
            <g transform={`rotate(${-pose.rightLegLift * 0.35}, 1, 44)`}>
              {isWukong ? (
                <>
                  <rect x={-9} y={45} width={20} height={38} rx={6} fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
                  <path d="M -12 86 Q 2 68 17 86 Z" fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
                </>
              ) : (
                <>
                  <path
                    d="M -9 45 L 11 45 L 14 86 L -11 86 Q -13 84 -9 45 Z"
                    fill={isWenchou ? '#1E3A5F' : '#1F1916'}
                    stroke="#1C1612"
                    strokeWidth={1.6}
                  />
                  <path
                    d="M -12 85 Q 2 90 16 84 L 16 90 Q 2 95 -12 91 Z"
                    fill="#FBF8F1"
                    stroke="#1C1612"
                    strokeWidth={1.4}
                  />
                  {!isWenchou && (
                    <rect x={-8} y={45} width={18} height={6} fill={accentColor} stroke="#1C1612" strokeWidth={1} />
                  )}
                </>
              )}
            </g>
          </g>
        </g>

        {/* Left Arm */}
        <g transform={`translate(${leftShoulder.x}, ${leftShoulder.y}) rotate(${leftUpperAngle})`}>
          {isWukong ? (
            <>
              <rect x={-44} y={-8} width={48} height={18} rx={9} fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
              <circle cx={-38} cy={1} r={2.5} fill="#FBF8F1" />
            </>
          ) : (
            <>
              <path
                d="M 4 -14 L -46 6 L -40 36 L 8 18 Z"
                fill={primaryRobe}
                stroke="#1C1612"
                strokeWidth={1.7}
              />
              <path
                d="M -45 6 L -40 36"
                stroke={isWenchou ? '#FBF8F1' : secondaryColor}
                strokeWidth={6}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Left Forearm & Hand */}
          <g transform={`translate(-42, 18) rotate(${pose.leftForearmBend})`}>
            <rect
              x={-34}
              y={-8}
              width={36}
              height={18}
              rx={7}
              fill={isWukong ? primaryRobe : isWenchou ? primaryRobe : secondaryColor}
              stroke="#1C1612"
              strokeWidth={1.5}
            />
            <path
              d="M -34 -6 L -46 -4 Q -52 0 -46 5 L -34 7 Z"
              fill={isWukong ? primaryRobe : '#F6D8BE'}
              stroke="#1C1612"
              strokeWidth={1.4}
            />
          </g>
        </g>

        {/* Right Arm */}
        <g transform={`translate(${rightShoulder.x}, ${rightShoulder.y}) rotate(${rightUpperAngle})`}>
          {isWukong ? (
            <>
              <rect x={-4} y={-8} width={48} height={18} rx={9} fill={primaryRobe} stroke="#1C1612" strokeWidth={1.6} />
              <circle cx={38} cy={1} r={2.5} fill="#FBF8F1" />
            </>
          ) : (
            <>
              <path
                d="M -4 -14 L 46 6 L 40 36 L -8 18 Z"
                fill={primaryRobe}
                stroke="#1C1612"
                strokeWidth={1.7}
              />
              <path
                d="M 45 6 L 40 36"
                stroke={isWenchou ? '#FBF8F1' : secondaryColor}
                strokeWidth={6}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Right Forearm & Hand */}
          <g transform={`translate(42, 18) rotate(${-pose.rightForearmBend})`}>
            <rect
              x={-2}
              y={-8}
              width={36}
              height={18}
              rx={7}
              fill={isWukong ? primaryRobe : isWenchou ? primaryRobe : secondaryColor}
              stroke="#1C1612"
              strokeWidth={1.5}
            />
            <path
              d="M 34 -6 L 46 -4 Q 52 0 46 5 L 34 7 Z"
              fill={isWukong ? primaryRobe : '#F6D8BE'}
              stroke="#1C1612"
              strokeWidth={1.4}
            />

            {/* Props */}
            {showProp && (
              <g transform="translate(44, 0)">
                {(role.propType === 'fan' || role.propType === 'satchel') && (
                  <g transform="rotate(-18)">
                    <path
                      d="M 0 2 L -16 -24 A 28 28 0 0 1 18 -22 Z"
                      fill="#F4D37C"
                      stroke="#78350F"
                      strokeWidth={1.4}
                    />
                    <line x1={0} y1={2} x2={-8} y2={-22} stroke="#8C6526" strokeWidth={0.9} />
                    <line x1={0} y1={2} x2={1} y2={-24} stroke="#8C6526" strokeWidth={0.9} />
                    <line x1={0} y1={2} x2={10} y2={-22} stroke="#8C6526" strokeWidth={0.9} />
                  </g>
                )}
                {role.propType === 'staff' && (
                  <g transform="rotate(14)">
                    <rect x={-3} y={-56} width={6} height={106} rx={3} fill="#C8321C" stroke="#1C1612" strokeWidth={1.3} />
                    <rect x={-3.5} y={-56} width={7} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                    <rect x={-3.5} y={36} width={7} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                  </g>
                )}
                {role.propType === 'sword' && (
                  <g transform="rotate(-12)">
                    <path d="M -3 -58 L 0 -68 L 3 -58 L 3 10 L -3 10 Z" fill="#E2E8F0" stroke="#1C1612" strokeWidth={1.3} />
                    <rect x={-10} y={8} width={20} height={5} rx={2} fill="#E6B84D" stroke="#1C1612" strokeWidth={1.2} />
                    <rect x={-2.5} y={13} width={5} height={14} fill="#5C3A1B" stroke="#1C1612" strokeWidth={1.2} />
                  </g>
                )}
              </g>
            )}
          </g>
        </g>

        {/* Torso & Robe */}
        <g transform={`translate(${torsoPivotX}, ${torsoPivotY}) rotate(${bodyTilt}) translate(${-torsoPivotX}, ${-torsoPivotY})`}>
          {isWukong ? (
            <>
              {/* Wukong torso + blue vest flaps + red battle shorts */}
              <path
                d={`M ${bodyCenterX - 36} ${bodyBaseY - 26} Q ${bodyCenterX} ${bodyBaseY - 34} ${bodyCenterX + 36} ${bodyBaseY - 26} L ${bodyCenterX + 34} ${bodyBaseY + 66} Q ${bodyCenterX} ${bodyBaseY + 80} ${bodyCenterX - 34} ${bodyBaseY + 66} Z`}
                fill={primaryRobe}
                stroke="#1C1612"
                strokeWidth={1.8}
              />
              {/* Blue vest */}
              <path d={`M ${bodyCenterX - 36} ${bodyBaseY - 24} L ${bodyCenterX - 16} ${bodyBaseY - 18} L ${bodyCenterX - 18} ${bodyBaseY + 34} L ${bodyCenterX - 38} ${bodyBaseY + 26} Z`} fill="#5FB7E5" stroke="#1C1612" strokeWidth={1.4} />
              <path d={`M ${bodyCenterX + 36} ${bodyBaseY - 24} L ${bodyCenterX + 16} ${bodyBaseY - 18} L ${bodyCenterX + 18} ${bodyBaseY + 34} L ${bodyCenterX + 38} ${bodyBaseY + 26} Z`} fill="#5FB7E5" stroke="#1C1612" strokeWidth={1.4} />
              {/* Red shorts /腰裙 */}
              <path
                d={`M ${bodyCenterX - 36} ${bodyBaseY + 56} L ${bodyCenterX + 36} ${bodyBaseY + 56} L ${bodyCenterX + 42} ${bodyBaseY + 96} L ${bodyCenterX + 16} ${bodyBaseY + 102} L ${bodyCenterX - 16} ${bodyBaseY + 102} L ${bodyCenterX - 42} ${bodyBaseY + 96} Z`}
                fill={secondaryColor}
                stroke="#1C1612"
                strokeWidth={1.7}
              />
              <rect x={bodyCenterX - 36} y={bodyBaseY + 54} width={72} height={10} fill="#1C1612" />
            </>
          ) : (
            <>
              {/* Lower Pleated Skirt / Robe */}
              <path
                d={`M ${bodyCenterX - 38} ${bodyBaseY + 34} L ${bodyCenterX + 38} ${bodyBaseY + 34} L ${bodyCenterX + 54} ${bodyBaseY + 114} Q ${bodyCenterX} ${bodyBaseY + 122} ${bodyCenterX - 54} ${bodyBaseY + 114} Z`}
                fill={`url(#robe-grad-${role.id})`}
                stroke="#1C1612"
                strokeWidth={1.8}
              />

              {/* Sea-wave embroidery hem for Caishen & Zhongkui */}
              {(isCaishen || isZhongkui) && (
                <path
                  d={`M ${bodyCenterX - 50} ${bodyBaseY + 94} Q ${bodyCenterX - 25} ${bodyBaseY + 86} ${bodyCenterX} ${bodyBaseY + 94} Q ${bodyCenterX + 25} ${bodyBaseY + 86} ${bodyCenterX + 50} ${bodyBaseY + 94} L ${bodyCenterX + 53} ${bodyBaseY + 113} Q ${bodyCenterX} ${bodyBaseY + 120} ${bodyCenterX - 53} ${bodyBaseY + 113} Z`}
                  fill={isZhongkui ? '#D9E27B' : secondaryColor}
                  opacity={0.95}
                  stroke="#1C1612"
                  strokeWidth={1.2}
                />
              )}

              {/* Upper Chest Tunic */}
              <path
                d={`M ${bodyCenterX - 42} ${bodyBaseY - 26} Q ${bodyCenterX} ${bodyBaseY - 34} ${bodyCenterX + 42} ${bodyBaseY - 26} L ${bodyCenterX + 40} ${bodyBaseY + 42} L ${bodyCenterX - 40} ${bodyBaseY + 42} Z`}
                fill={primaryRobe}
                stroke="#1C1612"
                strokeWidth={1.8}
              />

              {isWenchou ? (
                <>
                  {/* Cross collar */}
                  <path
                    d={`M ${bodyCenterX - 18} ${bodyBaseY - 30} L ${bodyCenterX + 12} ${bodyBaseY + 16} L ${bodyCenterX - 4} ${bodyBaseY + 24} L ${bodyCenterX - 26} ${bodyBaseY - 26} Z`}
                    fill="#FBF8F1"
                    stroke="#1C1612"
                    strokeWidth={1.4}
                  />
                  <path
                    d={`M ${bodyCenterX + 18} ${bodyBaseY - 30} L ${bodyCenterX - 12} ${bodyBaseY + 16} L ${bodyCenterX + 4} ${bodyBaseY + 24} L ${bodyCenterX + 26} ${bodyBaseY - 26} Z`}
                    fill="#CBE8E0"
                    stroke="#1C1612"
                    strokeWidth={1.4}
                  />
                  {/* Cross-body Red Fortune Satchel */}
                  <line
                    x1={bodyCenterX - 28}
                    y1={bodyBaseY - 28}
                    x2={bodyCenterX + 14}
                    y2={bodyBaseY + 34}
                    stroke="#D93B2B"
                    strokeWidth={4}
                  />
                  <rect
                    x={bodyCenterX - 8}
                    y={bodyBaseY + 28}
                    width={32}
                    height={36}
                    rx={6}
                    fill="#D93B2B"
                    stroke="#1C1612"
                    strokeWidth={1.6}
                  />
                  <circle cx={bodyCenterX + 8} cy={bodyBaseY + 44} r={3.5} fill="#F4C430" />
                </>
              ) : (
                <>
                  {/* Cloud Collar (云肩) */}
                  <path
                    d={`M ${bodyCenterX - 24} ${bodyBaseY - 28} Q ${bodyCenterX} ${bodyBaseY - 12} ${bodyCenterX + 24} ${bodyBaseY - 28} Q ${bodyCenterX + 12} ${bodyBaseY - 35} ${bodyCenterX} ${bodyBaseY - 29} Q ${bodyCenterX - 12} ${bodyBaseY - 35} ${bodyCenterX - 24} ${bodyBaseY - 28} Z`}
                    fill={secondaryColor}
                    stroke={accentColor}
                    strokeWidth={1.8}
                  />
                  {/* Square Rank Badge (补子) */}
                  <rect
                    x={bodyCenterX - 20}
                    y={bodyBaseY - 6}
                    width={40}
                    height={34}
                    rx={3}
                    fill={isZhongkui ? '#253D7A' : '#1D4E89'}
                    stroke={accentColor}
                    strokeWidth={2.4}
                  />
                  {isZhongkui ? (
                    /* Crane motif on Zhongkui badge */
                    <path
                      d={`M ${bodyCenterX - 12} ${bodyBaseY + 12} Q ${bodyCenterX} ${bodyBaseY - 2} ${bodyCenterX + 12} ${bodyBaseY + 8} Q ${bodyCenterX} ${bodyBaseY + 18} ${bodyCenterX - 12} ${bodyBaseY + 12} Z`}
                      fill="#F4C430"
                    />
                  ) : (
                    <>
                      <circle cx={bodyCenterX} cy={bodyBaseY + 8} r={9} fill="#F4C430" />
                      <path
                        d={`M ${bodyCenterX - 16} ${bodyBaseY + 22} Q ${bodyCenterX} ${bodyBaseY + 12} ${bodyCenterX + 16} ${bodyBaseY + 22} L ${bodyCenterX + 16} ${bodyBaseY + 26} L ${bodyCenterX - 16} ${bodyBaseY + 26} Z`}
                        fill="#56B881"
                      />
                    </>
                  )}
                  {/* Jade Belt */}
                  <path
                    d={`M ${bodyCenterX - 41} ${bodyBaseY + 34} Q ${bodyCenterX} ${bodyBaseY + 46} ${bodyCenterX + 41} ${bodyBaseY + 34} L ${bodyCenterX + 41} ${bodyBaseY + 44} Q ${bodyCenterX} ${bodyBaseY + 56} ${bodyCenterX - 41} ${bodyBaseY + 44} Z`}
                    fill={isZhongkui ? '#1C1612' : '#78522E'}
                    stroke="#1C1612"
                    strokeWidth={1.4}
                  />
                  {[-26, -13, 0, 13, 26].map((bx) => (
                    <ellipse
                      key={bx}
                      cx={bodyCenterX + bx}
                      cy={bodyBaseY + 41 + (bx === 0 ? 4 : Math.abs(bx) * 0.05)}
                      rx={5}
                      ry={3.5}
                      fill="#FBF8F1"
                      stroke={accentColor}
                      strokeWidth={1}
                    />
                  ))}
                  {isCaishen && (
                    <rect
                      x={bodyCenterX + 18}
                      y={bodyBaseY + 40}
                      width={16}
                      height={20}
                      rx={2}
                      fill="#D42F1E"
                      stroke="#1C1612"
                      strokeWidth={1.3}
                    />
                  )}
                </>
              )}
            </>
          )}
        </g>

        {/* HEAD & CROWN */}
        <g transform={`translate(${headPivotWorld.x}, ${headPivotWorld.y}) rotate(${headTotalAngle})`}>
          <rect
            x={-7}
            y={-4}
            width={14}
            height={14}
            rx={3}
            fill={isWukong ? primaryRobe : '#E9C29D'}
            stroke="#1C1612"
            strokeWidth={1.4}
          />

          {/* Ears */}
          {isWukong ? (
            <>
              <path d="M -25 -32 L -36 -36 L -34 -20 L -25 -22 Z" fill={primaryRobe} stroke="#1C1612" strokeWidth={1.5} />
              <path d="M 25 -32 L 36 -36 L 34 -20 L 25 -22 Z" fill={primaryRobe} stroke="#1C1612" strokeWidth={1.5} />
            </>
          ) : (
            <>
              <ellipse cx={-28} cy={-26} rx={6} ry={9} fill="#F9DEC9" stroke="#1C1612" strokeWidth={1.5} />
              <ellipse cx={28} cy={-26} rx={6} ry={9} fill="#F9DEC9" stroke="#1C1612" strokeWidth={1.5} />
            </>
          )}

          {/* Head Base */}
          {isWukong ? (
            <path
              d="M -26 -24 Q -30 -56 0 -62 Q 30 -56 26 -24 Q 24 0 0 2 Q -24 0 -26 -24 Z"
              fill={primaryRobe}
              stroke="#1C1612"
              strokeWidth={1.8}
            />
          ) : (
            <ellipse
              cx={0}
              cy={-28}
              rx={26}
              ry={28}
              fill={isZhongkui ? '#F4E5CE' : '#FCE5D2'}
              stroke="#1C1612"
              strokeWidth={1.8}
            />
          )}

          {/* Face Marks & Expressions */}
          {isWukong && (
            <>
              {/* Peach heart red face */}
              <path
                d="M -20 -34 Q -10 -46 0 -36 Q 10 -46 20 -34 Q 22 -14 0 -10 Q -22 -14 -20 -34 Z"
                fill="#E33B3B"
                stroke="#1C1612"
                strokeWidth={1.3}
              />
              {/* Lower muzzle */}
              <ellipse cx={0} cy={-14} rx={16} ry={12} fill="#FBE5CC" stroke="#1C1612" strokeWidth={1.2} />
              {/* Yellow eyes */}
              <ellipse cx={-9} cy={-28} rx={6.5} ry={7} fill="#FACC15" stroke="#1C1612" strokeWidth={1.2} />
              <ellipse cx={9} cy={-28} rx={6.5} ry={7} fill="#FACC15" stroke="#1C1612" strokeWidth={1.2} />
              <circle cx={-9} cy={-28} r={4} fill="#1C1612" />
              <circle cx={9} cy={-28} r={4} fill="#1C1612" />
              <circle cx={-10} cy={-30} r={1.4} fill="#FFF" />
              <circle cx={8} cy={-30} r={1.4} fill="#FFF" />
              <path d="M -5 -18 L 0 -13 L 5 -18 Z" fill="#E33B3B" />
              <path d="M -9 -9 Q 0 -3 9 -9" fill="none" stroke="#1C1612" strokeWidth={1.8} strokeLinecap="round" />
            </>
          )}

          {isZhongkui && (
            <>
              {/* Painted fierce red/gold/cyan brows & cheeks */}
              <path d="M -22 -42 Q -10 -34 0 -46 Q 10 -34 22 -42 L 20 -28 L -20 -28 Z" fill="#C82D24" />
              <path d="M -18 -40 L -4 -33 M 18 -40 L 4 -33" stroke="#F4D37C" strokeWidth={2.5} />
              <ellipse cx={-10} cy={-30} rx={5.5} ry={5} fill="#FFF" stroke="#1C1612" strokeWidth={1.4} />
              <ellipse cx={10} cy={-30} rx={5.5} ry={5} fill="#FFF" stroke="#1C1612" strokeWidth={1.4} />
              <circle cx={-10} cy={-30} r={3} fill="#1C1612" />
              <circle cx={10} cy={-30} r={3} fill="#1C1612" />
              <circle cx={0} cy={-23} r={4} fill="#C82D24" />
              {/* Jagged black full beard */}
              <path
                d="M -25 -22 L -36 -16 L -28 -6 L -34 8 L -18 14 L -10 30 L 0 18 L 10 30 L 18 14 L 34 8 L 28 -6 L 36 -16 L 25 -22 Q 12 -14 0 -18 Q -12 -14 -25 -22 Z"
                fill="#1E1916"
                stroke="#1C1612"
                strokeWidth={1.4}
              />
            </>
          )}

          {(isCaishen || isWenchou) && (
            <>
              <ellipse cx={-16} cy={-20} rx={5} ry={3.5} fill="#F29494" opacity={0.55} />
              <ellipse cx={16} cy={-20} rx={5} ry={3.5} fill="#F29494" opacity={0.55} />
              <path d="M -17 -37 Q -11 -42 -5 -37" fill="none" stroke="#1C1612" strokeWidth={2.2} strokeLinecap="round" />
              <path d="M 5 -37 Q 11 -42 17 -37" fill="none" stroke="#1C1612" strokeWidth={2.2} strokeLinecap="round" />
              <ellipse cx={-11} cy={-30} rx={4} ry={4.8} fill="#1C1612" />
              <ellipse cx={11} cy={-30} rx={4} ry={4.8} fill="#1C1612" />
              <circle cx={-12} cy={-32} r={1.4} fill="#FFFFFF" />
              <circle cx={10} cy={-32} r={1.4} fill="#FFFFFF" />
              {isWenchou && (
                <ellipse cx={0} cy={-38} rx={4} ry={2.5} fill="#FFFFFF" opacity={0.85} />
              )}
              <path
                d="M -6 -22 Q 0 -30 6 -22 Q 7 -15 0 -14 Q -7 -15 -6 -22 Z"
                fill="#D4261A"
                stroke="#1C1612"
                strokeWidth={1.2}
              />
              <path d="M -8 -10 Q 0 -3 8 -10" fill="#D4261A" stroke="#1C1612" strokeWidth={1.6} strokeLinecap="round" />
            </>
          )}

          {/* Headwear */}
          {role.headwear === 'wealth-hat' && (
            <g>
              <ellipse cx={-38} cy={-48} rx={16} ry={9} transform="rotate(-12 -38 -48)" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.5} />
              <ellipse cx={38} cy={-48} rx={16} ry={9} transform="rotate(12 38 -48)" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.5} />
              <circle cx={-40} cy={-48} r={4.5} fill="#F4D37C" />
              <circle cx={40} cy={-48} r={4.5} fill="#F4D37C" />
              <path d="M -24 -42 L -20 -68 Q 0 -76 20 -68 L 24 -42 Z" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.7} />
              <path d="M -26 -42 Q 0 -48 26 -42" fill="none" stroke="#F4D37C" strokeWidth={5} strokeLinecap="round" />
              <circle cx={0} cy={-56} r={5.5} fill="#34D399" stroke="#F4D37C" strokeWidth={2} />
            </g>
          )}

          {role.headwear === 'wenchou-cap' && (
            <g>
              <path d="M -32 -38 L -24 -48 L 24 -48 L 32 -38 L 26 -30 L -26 -30 Z" fill="#368BC1" stroke="#1C1612" strokeWidth={1.5} />
              <path d="M -20 -44 L -14 -72 Q 0 -78 14 -72 L 20 -44 Z" fill="#368BC1" stroke="#1C1612" strokeWidth={1.6} />
              <path d="M -18 -46 Q 0 -54 18 -46" fill="none" stroke="#FBF8F1" strokeWidth={3.5} strokeLinecap="round" />
            </g>
          )}

          {role.headwear === 'monkey-crown' && (
            <g>
              <path d="M -10 -60 L -5 -69 L 0 -62 L 6 -70 L 10 -60" fill={primaryRobe} stroke="#1C1612" strokeWidth={1.5} strokeLinejoin="round" />
            </g>
          )}

          {role.headwear === 'zhongkui-crown' && (
            <g>
              {/* Gold curved official wings */}
              <path d="M -22 -48 Q -48 -56 -40 -74 Q -28 -68 -20 -58 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.5} />
              <path d="M 22 -48 Q 48 -56 40 -74 Q 28 -68 20 -58 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.5} />
              {/* Gold judge hat */}
              <path d="M -23 -42 L -19 -70 Q 0 -79 19 -70 L 23 -42 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.7} />
              <path d="M -20 -48 Q 0 -58 20 -48" fill="none" stroke="#C82D24" strokeWidth={4} />
              <circle cx={0} cy={-56} r={5} fill="#0EA5E9" stroke="#1C1612" strokeWidth={1.4} />
            </g>
          )}
        </g>
      </g>
      )}
    </svg>
  );
};
