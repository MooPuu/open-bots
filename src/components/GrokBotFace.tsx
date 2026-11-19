import React, { useEffect, useState, useMemo, useRef } from 'react';
import type { BotFaceState, FaceStyle } from '../types';

interface GrokBotFaceProps {
  state?: BotFaceState;
  style?: FaceStyle;
  accentColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
  smoothMode?: boolean;
}

// 9 Defined Face Expressions from OpenBots Assistant.svg
// Base dimensions: Width ~ 759, Height ~ 833
// Added +64px padding on all 4 sides so strokes, organic arches & glow drop-shadows are NEVER cropped!
const PAD = 64;
const makeViewBox = (x: number, y: number, w: number, h: number) => {
  return `${x - PAD} ${y - PAD} ${w + PAD * 2} ${h + PAD * 2}`;
};

// Generates an organically smoothed head contour with naturally curved dome at top & bottom
// (Completely eliminates the flat chopped-off cut from the original exported SVG)
const getOrganicHeadPath = (startX: number, startY: number, arch = 34) => {
  const x1 = startX;
  const x2 = startX + 263.79;
  const x3 = startX + 495.166;
  const x4 = startX + 758.955;
  const midX = startX + 379.478;

  const yTop = startY;
  const yBottom = startY + 833;
  const yC1 = startY + 263.79;
  const yC2 = startY + 569.21;

  return [
    `M ${x1} ${yC1}`,
    `C ${x1} ${yTop + 118} ${x1 + 118} ${yTop} ${x2} ${yTop}`,
    // Smooth natural dome at top (no flat line)
    `C ${x2 + 65} ${yTop} ${midX - 55} ${yTop - arch} ${midX} ${yTop - arch}`,
    `C ${midX + 55} ${yTop - arch} ${x3 - 65} ${yTop} ${x3} ${yTop}`,
    `C ${x3 + 145.7} ${yTop} ${x4} ${yTop + 118} ${x4} ${yC1}`,
    `L ${x4} ${yC2}`,
    `C ${x4} ${yBottom - 118} ${x3 + 145.7} ${yBottom} ${x3} ${yBottom}`,
    // Smooth natural dome at bottom (no flat line)
    `C ${x3 - 65} ${yBottom} ${midX + 55} ${yBottom + arch} ${midX} ${yBottom + arch}`,
    `C ${midX - 55} ${yBottom + arch} ${x2 + 65} ${yBottom} ${x2} ${yBottom}`,
    `C ${x1 + 118} ${yBottom} ${x1} ${yBottom - 118} ${x1} ${yC2} Z`
  ].join(' ');
};

const VIEWBOXES = {
  // Top Row: Directional Gazes (Y: 131, H: 833)
  lookDown: makeViewBox(135, 131, 759, 833),
  lookUp: makeViewBox(976, 131, 759, 833),
  center: makeViewBox(1816, 131, 759, 833),
  lookRight: makeViewBox(2694, 131, 759, 833),
  lookLeft: makeViewBox(3510, 131, 758, 833),

  // Bottom Row: Emotional Expressions (Y: 1238, H: 833)
  calmSleep: makeViewBox(457, 1238, 759, 833),
  happySmile: makeViewBox(1298, 1238, 758, 833),
  laughWink: makeViewBox(2138, 1238, 759, 833),
  thinkSlits: makeViewBox(3016, 1238, 759, 833),
};

export const GrokBotFace: React.FC<GrokBotFaceProps> = ({
  state = 'idle',
  accentColor = '#00FFA3',
  size = 'md',
  interactive = true,
  className = '',
  smoothMode = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [gazeDirection, setGazeDirection] = useState<'center' | 'up' | 'down' | 'left' | 'right'>('center');
  const [speakCycle, setSpeakCycle] = useState(0);
  const [celebrateWiggle, setCelebrateWiggle] = useState(false);

  const blinkTimeoutRef = useRef<any>(null);

  // Dimensions mapping
  const dimensions = useMemo(() => {
    switch (size) {
      case 'sm': return { width: 36, height: 40, glow: 4, stroke: 16 };
      case 'md': return { width: 60, height: 66, glow: 8, stroke: 20 };
      case 'lg': return { width: 110, height: 122, glow: 14, stroke: 24 };
      case 'xl': return { width: 175, height: 192, glow: 22, stroke: 28 };
    }
  }, [size]);

  // Global mouse tracking: the eyes follow the mouse anywhere on the screen!
  useEffect(() => {
    if (!interactive) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (state !== 'idle' || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy);

      // Dead-zone: if cursor is directly on the face, look straight ahead
      if (dist < 45) {
        setGazeDirection('center');
        return;
      }

      // Calculate angle in degrees from center (-180 to 180)
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      if (angle >= -45 && angle <= 45) {
        setGazeDirection('right');
      } else if (angle > 45 && angle < 135) {
        setGazeDirection('down');
      } else if (angle >= -135 && angle < -45) {
        setGazeDirection('up');
      } else {
        setGazeDirection('left');
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, [interactive, state]);

  // Organic Idle Blinking Routine (Realistic Human-like Jitter & Double-Blink)
  useEffect(() => {
    if (state !== 'idle') return;

    let isMounted = true;
    const scheduleNextBlink = () => {
      const delay = 2800 + Math.random() * 2700;

      blinkTimeoutRef.current = setTimeout(() => {
        if (!isMounted) return;

        setIsBlinking(true);
        setTimeout(() => {
          if (!isMounted) return;
          setIsBlinking(false);

          if (Math.random() < 0.25) {
            setTimeout(() => {
              if (!isMounted) return;
              setIsBlinking(true);
              setTimeout(() => {
                if (isMounted) setIsBlinking(false);
                scheduleNextBlink();
              }, 120);
            }, 140);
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
      setCelebrateWiggle(true);
      const timer = setTimeout(() => setCelebrateWiggle(false), 2400);
      return () => clearTimeout(timer);
    }
  }, [state]);

  // Determine active uncropped viewBox from OpenBots Assistant.svg
  const activeViewBox = useMemo(() => {
    if (isBlinking) {
      return VIEWBOXES.thinkSlits;
    }

    switch (state) {
      case 'thinking':
        return VIEWBOXES.thinkSlits;

      case 'speaking':
        return speakCycle % 3 === 0 ? VIEWBOXES.happySmile : VIEWBOXES.center;

      case 'success':
        return VIEWBOXES.laughWink;

      case 'alert':
        return VIEWBOXES.lookLeft;

      case 'listening':
        return VIEWBOXES.lookUp;

      case 'idle':
      default:
        if (gazeDirection === 'up') return VIEWBOXES.lookUp;
        if (gazeDirection === 'down') return VIEWBOXES.lookDown;
        if (gazeDirection === 'left') return VIEWBOXES.lookLeft;
        if (gazeDirection === 'right') return VIEWBOXES.lookRight;

        return VIEWBOXES.center;
    }
  }, [state, isBlinking, gazeDirection, speakCycle]);

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-300 overflow-visible ${
        smoothMode ? 'animate-bot-breathe' : ''
      } ${celebrateWiggle ? 'scale-110 -rotate-3 transition-transform' : ''} ${className}`}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        ['--bot-accent' as any]: accentColor,
      }}
    >
      {/* SVG Viewport of OpenBots Assistant with full uncropped view */}
      <svg
        viewBox={activeViewBox}
        className={`w-full h-full overflow-visible transition-all duration-150 ${
          state === 'thinking' ? 'animate-pulse' : ''
        }`}
        style={{
          filter: `drop-shadow(0 0 ${dimensions.glow}px ${accentColor}80)`,
        }}
      >
        <g>
          {/* Top Row Heads */}
          {/* 1. Look Down */}
          <path
            d={getOrganicHeadPath(135, 131)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M399 636.094 399 800.906C399 822.497 362.959 840 318.5 840 274.041 840 238 822.497 238 800.906L238 636.094C238 614.503 274.041 597 318.5 597 362.959 597 399 614.503 399 636.094Z" fill={accentColor} />
          <path d="M786 636.094 786 800.906C786 822.497 749.959 840 705.5 840 661.041 840 625 822.497 625 800.906L625 636.094C625 614.503 661.041 597 705.5 597 749.959 597 786 614.503 786 636.094Z" fill={accentColor} />

          {/* 2. Look Up */}
          <path
            d={getOrganicHeadPath(976, 131)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M1240 244.933 1240 409.067C1240 430.569 1204.18 448 1160 448 1115.82 448 1080 430.569 1080 409.067L1080 244.933C1080 223.431 1115.82 206 1160 206 1204.18 206 1240 223.431 1240 244.933Z" fill={accentColor} />
          <path d="M1627 244.933 1627 409.067C1627 430.569 1591.18 448 1547 448 1502.82 448 1467 430.569 1467 409.067L1467 244.933C1467 223.431 1502.82 206 1547 206 1591.18 206 1627 223.431 1627 244.933Z" fill={accentColor} />

          {/* 3. Look Center */}
          <path
            d={getOrganicHeadPath(1816, 131)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2154 377.093 2154 541.906C2154 563.497 2117.96 581 2073.5 581 2029.04 581 1993 563.497 1993 541.906L1993 377.093C1993 355.503 2029.04 338 2073.5 338 2117.96 338 2154 355.503 2154 377.093Z" fill={accentColor} />
          <path d="M2541 377.093 2541 541.906C2541 563.497 2504.96 581 2460.5 581 2416.04 581 2380 563.497 2380 541.906L2380 377.093C2380 355.503 2416.04 338 2460.5 338 2504.96 338 2541 355.503 2541 377.093Z" fill={accentColor} />

          {/* 4. Look Right */}
          <path
            d={getOrganicHeadPath(2694, 131)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2890 377.093 2890 541.906C2890 563.497 2853.96 581 2809.5 581 2765.04 581 2729 563.497 2729 541.906L2729 377.093C2729 355.503 2765.04 338 2809.5 338 2853.96 338 2890 355.503 2890 377.093Z" fill={accentColor} />
          <path d="M3277 377.093 3277 541.906C3277 563.497 3240.96 581 3196.5 581 3152.04 581 3116 563.497 3116 541.906L3116 377.093C3116 355.503 3152.04 338 3196.5 338 3240.96 338 3277 355.503 3277 377.093Z" fill={accentColor} />

          {/* 5. Look Left */}
          <path
            d={getOrganicHeadPath(3510, 131)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M3775 409.933 3775 574.067C3775 595.569 3738.96 613 3694.5 613 3650.04 613 3614 595.569 3614 574.067L3614 409.933C3614 388.431 3650.04 371 3694.5 371 3738.96 371 3775 388.431 3775 409.933Z" fill={accentColor} />
          <path d="M4162 409.933 4162 574.067C4162 595.569 4125.96 613 4081.5 613 4001 595.569 4001 574.067L4001 409.933C4001 388.431 4037.04 371 4081.5 371 4125.96 371 4162 388.431 4162 409.933Z" fill={accentColor} />

          {/* Bottom Row Emotional Expressions */}
          {/* 6. Calm / Sleeping */}
          <path
            d={getOrganicHeadPath(457, 1238)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M557.933 1529 722.067 1529C743.569 1529 761 1560.12 761 1598.5 761 1636.88 743.569 1668 722.067 1668L557.933 1668C536.431 1668 519 1636.88 519 1598.5 519 1560.12 536.431 1529 557.933 1529Z" fill={accentColor} />
          <path d="M944.933 1529 1109.07 1529C1130.57 1529 1148 1560.12 1148 1598.5 1148 1636.88 1130.57 1668 1109.07 1668L944.933 1668C923.431 1668 906 1636.88 906 1598.5 906 1560.12 923.431 1529 944.933 1529Z" fill={accentColor} />

          {/* 7. Happy Smile U-curves */}
          <path
            d={getOrganicHeadPath(1298, 1238)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M1973 1624.5C1973 1690.5 1918.6 1744 1851.5 1744 1784.4 1744 1730 1690.5 1730 1624.5 1730 1623.76 1730.01 1623.02 1730.02 1622.29L1766.62 1622.95C1765.75 1668.73 1803.04 1706.52 1849.92 1707.38 1896.79 1708.23 1935.5 1671.82 1936.38 1626.05 1936.39 1625.53 1936.39 1625.02 1936.39 1624.5Z" fill={accentColor} />
          <path d="M1603 1624.5C1603 1690.5 1548.83 1744 1482 1744 1415.17 1744 1361 1690.5 1361 1624.5 1361 1623.77 1361.01 1623.03 1361.02 1622.3L1397.62 1622.96C1396.76 1668.74 1433.83 1706.53 1480.44 1707.38 1527.04 1708.23 1565.51 1671.81 1566.38 1626.04 1566.39 1625.52 1566.39 1625.01 1566.39 1624.5Z" fill={accentColor} />

          {/* 8. Laughing Arched Eyes */}
          <path
            d={getOrganicHeadPath(2138, 1238)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2587 1624.5C2587 1558.5 2641.17 1505 2708 1505 2774.83 1505 2829 1558.5 2829 1624.5 2829 1625.23 2828.99 1625.97 2828.98 1626.7L2792.38 1626.04C2793.24 1580.26 2756.17 1542.47 2709.56 1541.62 2662.96 1540.77 2624.49 1577.19 2623.62 1622.96 2623.61 1623.48 2623.61 1623.99 2623.61 1624.5Z" fill={accentColor} />
          <path d="M2217 1624.5C2217 1558.5 2271.4 1505 2338.5 1505 2405.6 1505 2460 1558.5 2460 1624.5 2460 1625.24 2459.99 1625.98 2459.98 1626.71L2423.38 1626.05C2424.25 1580.27 2386.96 1542.48 2340.08 1541.62 2293.21 1540.77 2254.5 1577.18 2253.62 1622.95 2253.61 1623.47 2253.61 1623.98 2253.61 1624.5Z" fill={accentColor} />

          {/* 9. Focused Thin Slits */}
          <path
            d={getOrganicHeadPath(3016, 1238)}
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M3268 1673.85 3268 1711.15C3268 1716.04 3237.11 1720 3199 1720 3160.89 1720 3130 1716.04 3130 1711.15L3130 1673.85C3130 1668.96 3160.89 1665 3199 1665 3268 1668.96 3268 1673.85Z" fill={accentColor} />
          <path d="M3655 1673.85 3655 1711.15C3655 1716.04 3624.11 1720 3586 1720 3517 1716.04 3517 1711.15L3517 1673.85C3517 1668.96 3547.89 1665 3586 1665 3624.11 1665 3655 1668.96 3655 1673.85Z" fill={accentColor} />
        </g>
      </svg>
    </div>
  );
};
