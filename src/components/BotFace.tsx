import React, { useEffect, useState, useMemo, useRef } from 'react';
import type { BotFaceState, FaceStyle, BotModelDesign } from '../types';
import type { FaceExpression } from '../data/botFaceModels';
import { BOT_MODEL_DESIGNS } from '../data/botFaceModels';

export interface BotFaceProps {
  state?: BotFaceState;
  modelDesign?: BotModelDesign;
  style?: FaceStyle;
  accentColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
  smoothMode?: boolean;
  externalCoord?: { x: number; y: number };
}

// 9 Defined Face Expressions from user's OpenBots Assistant 1-5
// Base dimensions: Width ~ 759, Height ~ 833
const PAD = 56;
const makeViewBox = (x: number, y: number, w: number, h: number) => {
  return `${x - PAD} ${y - PAD} ${w + PAD * 2} ${h + PAD * 2}`;
};

const VIEWBOXES = {
  // Top Row: Gazes
  lookDown: makeViewBox(135, 131, 759, 833),
  lookUp: makeViewBox(976, 131, 759, 833),
  lookLeft: makeViewBox(1816, 131, 759, 833),
  lookRight: makeViewBox(2694, 131, 759, 833),
  center: makeViewBox(3510, 131, 758, 833),

  // Bottom Row: Emotional Expressions
  calmSleep: makeViewBox(457, 1238, 759, 833),
  happySmile: makeViewBox(1298, 1238, 758, 833),
  laughWink: makeViewBox(2138, 1238, 759, 833),
  thinkSlits: makeViewBox(3016, 1238, 759, 833),
};

export const BotFace: React.FC<BotFaceProps> = ({
  state = 'idle',
  modelDesign = 'model-1',
  accentColor = '#00FFA3',
  size = 'md',
  interactive = true,
  className = '',
  smoothMode = true,
  externalCoord,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [speakCycle, setSpeakCycle] = useState(0);
  const [celebrateWiggle, setCelebrateWiggle] = useState(false);

  // Smooth Cursor Eye Tracking (ONLY the eyes move, head stays stationary)
  const targetCoord = useRef({ x: 0, y: 0 });
  const currentCoord = useRef({ x: 0, y: 0 });
  const [eyeShift, setEyeShift] = useState({ x: 0, y: 0 });

  const blinkTimeoutRef = useRef<any>(null);

  // Synchronize external coordination (e.g. desktop-wide island tracking)
  const externalCoordRef = useRef(externalCoord);
  useEffect(() => {
    externalCoordRef.current = externalCoord;
    if (externalCoord) {
      targetCoord.current = externalCoord;
    }
  }, [externalCoord]);

  // Active Model Definition from user's OpenBots Assistant 1-5
  const activeModel = useMemo(() => {
    return BOT_MODEL_DESIGNS[modelDesign] || BOT_MODEL_DESIGNS['model-1'];
  }, [modelDesign]);

  // Dimensions mapping
  const dimensions = useMemo(() => {
    switch (size) {
      case 'sm': return { width: 36, height: 40, glow: 5, stroke: 16 };
      case 'md': return { width: 60, height: 66, glow: 9, stroke: 20 };
      case 'lg': return { width: 110, height: 122, glow: 15, stroke: 24 };
      case 'xl': return { width: 175, height: 192, glow: 24, stroke: 28 };
    }
  }, [size]);

  // Continuous Cursor Eye Tracking with Damped Spring / Lerp on requestAnimationFrame
  useEffect(() => {
    if (!interactive) return;

    let animId: number;

    const handleMouseMove = (e: MouseEvent) => {
      if (externalCoordRef.current) return; // External desktop tracking takes precedence
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;

      // Responsive sensitivity scaled to face size:
      // Small face reaches full gaze within 80px radius; large face within 280px
      const sensitivity = size === 'sm' ? 80 : size === 'md' ? 140 : 280;
      const normX = Math.max(-1, Math.min(1, dx / sensitivity));
      const normY = Math.max(-1, Math.min(1, dy / sensitivity));

      targetCoord.current = { x: normX, y: normY };
    };

    const handleMouseLeave = () => {
      // Gently return to rest center when cursor leaves window (only if no external coordination)
      if (!externalCoordRef.current) {
        targetCoord.current = { x: 0, y: 0 };
      }
    };

    // 60fps Lerp animation loop for butter-smooth momentum & organic inertia
    const updateLoop = () => {
      const lerp = 0.12; // Snappy, organic response
      currentCoord.current.x += (targetCoord.current.x - currentCoord.current.x) * lerp;
      currentCoord.current.y += (targetCoord.current.y - currentCoord.current.y) * lerp;

      const x = currentCoord.current.x;
      const y = currentCoord.current.y;

      // Safe eye translation in SVG coordinates:
      // Scaled up for small sizes so gaze is vividly distinct and noticeable
      const maxShiftX = size === 'sm' ? 72 : 52;
      const maxShiftY = size === 'sm' ? 52 : 38;
      const shiftX = Math.round(x * maxShiftX * 10) / 10;
      const shiftY = Math.round(y * maxShiftY * 10) / 10;

      setEyeShift({ x: shiftX, y: shiftY });

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [interactive, size]);

  // Organic Idle Blinking Routine (Realistic Human-like Jitter & Double-Blink)
  useEffect(() => {
    if (state !== 'idle') return;

    let isMounted = true;
    const scheduleNextBlink = () => {
      const delay = 2600 + Math.random() * 2600;

      blinkTimeoutRef.current = setTimeout(() => {
        if (!isMounted) return;

        setIsBlinking(true);
        setTimeout(() => {
          if (!isMounted) return;
          setIsBlinking(false);

          if (Math.random() < 0.28) {
            setTimeout(() => {
              if (!isMounted) return;
              setIsBlinking(true);
              setTimeout(() => {
                if (isMounted) setIsBlinking(false);
                scheduleNextBlink();
              }, 110);
            }, 130);
          } else {
            scheduleNextBlink();
          }
        }, 130);
      }, delay);
    };

    scheduleNextBlink();

    return () => {
      isMounted = false;
      if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
    };
  }, [state]);

  // Smooth speaking modulation
  useEffect(() => {
    if (state !== 'speaking') return;
    const interval = setInterval(() => {
      setSpeakCycle((prev) => (prev + 1) % 6);
    }, 150);
    return () => clearInterval(interval);
  }, [state]);

  // Success celebration wiggle
  useEffect(() => {
    if (state === 'success') {
      const raf = requestAnimationFrame(() => setCelebrateWiggle(true));
      const timer = setTimeout(() => setCelebrateWiggle(false), 2400);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
  }, [state]);

  // Determine active emotional expression
  const activeExpression = useMemo((): FaceExpression => {
    if (isBlinking) return 'thinkSlits';

    switch (state) {
      case 'thinking':
        return 'thinkSlits';

      case 'speaking':
        return speakCycle % 3 === 0 ? 'happySmile' : 'center';

      case 'success':
        return 'laughWink';

      case 'alert':
        return 'thinkSlits';

      case 'listening':
        return 'center';

      case 'idle':
      default:
        return 'center';
    }
  }, [state, isBlinking, speakCycle]);

  const activeViewBox = VIEWBOXES[activeExpression] || VIEWBOXES.center;
  const activePaths = (activeModel.expressions && activeModel.expressions[activeExpression]) || 
                      (activeModel.expressions && activeModel.expressions.center) || [];

  const headPaths = activePaths.filter((p) => p.isHead || p.isCap);
  const eyePaths = activePaths.filter((p) => p.isEye || (!p.isHead && !p.isCap));

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center justify-center select-none ${
        smoothMode ? 'animate-bot-breathe' : ''
      } ${celebrateWiggle ? 'scale-110 -rotate-3 transition-transform' : ''} ${className}`}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        ['--bot-accent' as any]: accentColor,
      }}
    >
      {/* Stationary Container (Head outline stays 100% still and upright) */}
      <div className="w-full h-full relative flex items-center justify-center">
        {/* SVG Viewport of OpenBots Assistant */}
        <svg
          viewBox={activeViewBox}
          className={`w-full h-full overflow-visible transition-all duration-150 ${
            state === 'thinking' ? 'animate-pulse' : ''
          }`}
          style={{
            filter: `drop-shadow(0 0 ${dimensions.glow}px ${accentColor}85)`,
          }}
        >
          {/* Layer 1: Head Outline & Visor Shell (COMPLETELY STILL & STATIONARY) */}
          <g>
            {headPaths.map((p, idx) => {
              if (p.isHead) {
                return (
                  <path
                    key={`head-${idx}`}
                    d={p.d}
                    fill={accentColor}
                    fillOpacity="0.18"
                    stroke={accentColor}
                    strokeWidth={dimensions.stroke}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                );
              }
              if (p.isCap) {
                return (
                  <path
                    key={`cap-${idx}`}
                    d={p.d}
                    fill={accentColor}
                    fillOpacity="0.32"
                    stroke={accentColor}
                    strokeWidth={dimensions.stroke * 0.7}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                );
              }
              return null;
            })}
          </g>

          {/* Layer 2: Eyes & Gaze (Smooth Cursor Tracking - ONLY eyes move inside head) */}
          <g
            transform={`translate(${eyeShift.x}, ${eyeShift.y})`}
          >
            {eyePaths.map((p, idx) => (
              <path
                key={`eye-${idx}`}
                d={p.d}
                fill={accentColor}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};
