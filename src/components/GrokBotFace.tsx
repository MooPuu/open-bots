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

// 9 Defined Face Expressions from OpenBots Assistant.svg:
// Top Row: (Y: 131, Height: 833)
// 1. Look Down:  x=135,  w=759
// 2. Look Up:    x=976,  w=759
// 3. Center:     x=1816, w=759
// 4. Look Right: x=2694, w=759
// 5. Look Left:  x=3510, w=758
//
// Bottom Row: (Y: 1238, Height: 833)
// 6. Calm / Sleep:   x=457,  w=759
// 7. Happy Smile:    x=1298, w=758
// 8. Laugh / Wink:   x=2138, w=759
// 9. Think / Slits:  x=3016, w=759

export const GrokBotFace: React.FC<GrokBotFaceProps> = ({
  state = 'idle',
  accentColor = '#00FFA3',
  size = 'md',
  interactive = true,
  className = '',
  smoothMode = true,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [gazeDirection, setGazeDirection] = useState<'center' | 'up' | 'down' | 'left' | 'right'>('center');
  const [microGaze, setMicroGaze] = useState<'none' | 'left' | 'right'>('none');
  const [speakCycle, setSpeakCycle] = useState(0);
  const [celebrateWiggle, setCelebrateWiggle] = useState(false);

  const blinkTimeoutRef = useRef<any>(null);

  // Dimensions mapping
  const dimensions = useMemo(() => {
    switch (size) {
      case 'sm': return { width: 34, height: 34, glow: 4, stroke: 16 };
      case 'md': return { width: 56, height: 56, glow: 8, stroke: 20 };
      case 'lg': return { width: 104, height: 104, glow: 14, stroke: 24 };
      case 'xl': return { width: 168, height: 168, glow: 22, stroke: 28 };
    }
  }, [size]);

  // Organic Idle Blinking Routine (Realistic Human-like Jitter & Double-Blink)
  useEffect(() => {
    if (state !== 'idle') return;

    let isMounted = true;
    const scheduleNextBlink = () => {
      // Natural jitter: random time between 2.8s and 5.5s
      const delay = 2800 + Math.random() * 2700;

      blinkTimeoutRef.current = setTimeout(() => {
        if (!isMounted) return;

        // Perform primary blink
        setIsBlinking(true);
        setTimeout(() => {
          if (!isMounted) return;
          setIsBlinking(false);

          // 25% chance of an organic "double blink" (like a real creature)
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

  // Organic Idle Micro-Saccades (Eyes subtly glance sideways periodically even when mouse is still)
  useEffect(() => {
    if (state !== 'idle') return;
    const interval = setInterval(() => {
      if (Math.random() < 0.4) {
        setMicroGaze(Math.random() > 0.5 ? 'left' : 'right');
        setTimeout(() => setMicroGaze('none'), 1200);
      }
    }, 4500);

    return () => clearInterval(interval);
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

  // Interactive mouse gaze with dampening threshold
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || state !== 'idle') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = (e.clientX - centerX) / (rect.width / 2);
    const dy = (e.clientY - centerY) / (rect.height / 2);

    if (dy < -0.35) {
      setGazeDirection('up');
    } else if (dy > 0.35) {
      setGazeDirection('down');
    } else if (dx > 0.35) {
      setGazeDirection('right');
    } else if (dx < -0.35) {
      setGazeDirection('left');
    } else {
      setGazeDirection('center');
    }
  };

  const handleMouseLeave = () => {
    setGazeDirection('center');
    setMicroGaze('none');
  };

  // Determine active viewBox from OpenBots Assistant.svg
  const activeViewBox = useMemo(() => {
    // 1. Blinking State (Smooth thin slits)
    if (isBlinking) {
      return '3016 1238 759 833';
    }

    // 2. Behavioral States
    switch (state) {
      case 'thinking':
        // Thin Slits (Head 9) with pulsing focus
        return '3016 1238 759 833';

      case 'speaking':
        // Alternates organically between Center (Head 3) and Smiling U-curves (Head 7)
        return speakCycle % 3 === 0 ? '1298 1238 758 833' : '1816 131 759 833';

      case 'success':
        // Joyful Arched Eyes (Head 8)
        return '2138 1238 759 833';

      case 'alert':
        // Wide Alert Gaze (Head 5)
        return '3510 131 758 833';

      case 'listening':
        // Curious Upward Gaze (Head 2)
        return '976 131 759 833';

      case 'idle':
      default:
        // Priority to user cursor gaze
        if (gazeDirection === 'up') return '976 131 759 833';
        if (gazeDirection === 'down') return '135 131 759 833';
        if (gazeDirection === 'left') return '3510 131 758 833';
        if (gazeDirection === 'right') return '2694 131 759 833';

        // Micro-saccades when cursor is center
        if (microGaze === 'left') return '3510 131 758 833';
        if (microGaze === 'right') return '2694 131 759 833';

        // Default Direct Neutral Gaze (Head 3)
        return '1816 131 759 833';
    }
  }, [state, isBlinking, gazeDirection, microGaze, speakCycle]);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none transition-transform duration-300 ${
        smoothMode ? 'animate-bot-breathe' : ''
      } ${celebrateWiggle ? 'scale-110 -rotate-3 transition-transform' : ''} ${className}`}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        ['--bot-accent' as any]: accentColor,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* SVG Viewport of OpenBots Assistant */}
      <svg
        viewBox={activeViewBox}
        className={`w-full h-full overflow-hidden transition-all duration-200 ${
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
            d="M135 394.79C135 249.103 253.103 131 398.79 131L630.166 131C775.853 131 893.955 249.103 893.955 394.79L893.955 700.21C893.955 845.897 775.853 964 630.166 964L398.79 964C253.103 964 135 845.897 135 700.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M399 636.094 399 800.906C399 822.497 362.959 840 318.5 840 274.041 840 238 822.497 238 800.906L238 636.094C238 614.503 274.041 597 318.5 597 362.959 597 399 614.503 399 636.094Z" fill={accentColor} />
          <path d="M786 636.094 786 800.906C786 822.497 749.959 840 705.5 840 661.041 840 625 822.497 625 800.906L625 636.094C625 614.503 661.041 597 705.5 597 749.959 597 786 614.503 786 636.094Z" fill={accentColor} />

          {/* 2. Look Up (Curious / Listening) */}
          <path
            d="M976 394.79C976 249.103 1094.1 131 1239.79 131L1471.17 131C1616.85 131 1734.96 249.103 1734.96 394.79L1734.96 700.21C1734.96 845.897 1616.85 964 1471.17 964L1239.79 964C1094.1 964 976 845.897 976 700.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M1240 244.933 1240 409.067C1240 430.569 1204.18 448 1160 448 1115.82 448 1080 430.569 1080 409.067L1080 244.933C1080 223.431 1115.82 206 1160 206 1204.18 206 1240 223.431 1240 244.933Z" fill={accentColor} />
          <path d="M1627 244.933 1627 409.067C1627 430.569 1591.18 448 1547 448 1502.82 448 1467 430.569 1467 409.067L1467 244.933C1467 223.431 1502.82 206 1547 206 1591.18 206 1627 223.431 1627 244.933Z" fill={accentColor} />

          {/* 3. Look Center (Neutral Idle) */}
          <path
            d="M1816 394.79C1816 249.103 1934.1 131 2079.79 131L2311.17 131C2456.85 131 2574.96 249.103 2574.96 394.79L2574.96 700.21C2574.96 845.897 2456.85 964 2311.17 964L2079.79 964C1934.1 964 1816 845.897 1816 700.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2154 377.093 2154 541.906C2154 563.497 2117.96 581 2073.5 581 2029.04 581 1993 563.497 1993 541.906L1993 377.093C1993 355.503 2029.04 338 2073.5 338 2117.96 338 2154 355.503 2154 377.093Z" fill={accentColor} />
          <path d="M2541 377.093 2541 541.906C2541 563.497 2504.96 581 2460.5 581 2416.04 581 2380 563.497 2380 541.906L2380 377.093C2380 355.503 2416.04 338 2460.5 338 2504.96 338 2541 355.503 2541 377.093Z" fill={accentColor} />

          {/* 4. Look Right */}
          <path
            d="M2694 394.79C2694 249.103 2812.1 131 2957.79 131L3189.17 131C3334.85 131 3452.96 249.103 3452.96 394.79L3452.96 700.21C3452.96 845.897 3334.85 964 3189.17 964L2957.79 964C2812.1 964 2694 845.897 2694 700.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2890 377.093 2890 541.906C2890 563.497 2853.96 581 2809.5 581 2765.04 581 2729 563.497 2729 541.906L2729 377.093C2729 355.503 2765.04 338 2809.5 338 2853.96 338 2890 355.503 2890 377.093Z" fill={accentColor} />
          <path d="M3277 377.093 3277 541.906C3277 563.497 3240.96 581 3196.5 581 3152.04 581 3116 563.497 3116 541.906L3116 377.093C3116 355.503 3152.04 338 3196.5 338 3240.96 338 3277 355.503 3277 377.093Z" fill={accentColor} />

          {/* 5. Look Left / Alert */}
          <path
            d="M3510 394.458C3510 248.954 3627.95 131 3773.46 131L4004.54 131C4150.05 131 4268 248.954 4268 394.458L4268 700.542C4268 846.046 4150.05 964 4004.54 964L3773.46 964C3627.95 964 3510 846.046 3510 700.542Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M3775 409.933 3775 574.067C3775 595.569 3738.96 613 3694.5 613 3650.04 613 3614 595.569 3614 574.067L3614 409.933C3614 388.431 3650.04 371 3694.5 371 3738.96 371 3775 388.431 3775 409.933Z" fill={accentColor} />
          <path d="M4162 409.933 4162 574.067C4162 595.569 4125.96 613 4081.5 613 4037.04 613 4001 595.569 4001 574.067L4001 409.933C4001 388.431 4037.04 371 4081.5 371 4125.96 371 4162 388.431 4162 409.933Z" fill={accentColor} />

          {/* Bottom Row Emotional Expressions */}
          {/* 6. Calm / Sleeping */}
          <path
            d="M457 1501.79C457 1356.1 575.103 1238 720.79 1238L952.165 1238C1097.85 1238 1215.96 1356.1 1215.96 1501.79L1215.96 1807.21C1215.96 1952.9 1097.85 2071 952.165 2071L720.79 2071C575.103 2071 457 1952.9 457 1807.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M557.933 1529 722.067 1529C743.569 1529 761 1560.12 761 1598.5 761 1636.88 743.569 1668 722.067 1668L557.933 1668C536.431 1668 519 1636.88 519 1598.5 519 1560.12 536.431 1529 557.933 1529Z" fill={accentColor} />
          <path d="M944.933 1529 1109.07 1529C1130.57 1529 1148 1560.12 1148 1598.5 1148 1636.88 1130.57 1668 1109.07 1668L944.933 1668C923.431 1668 906 1636.88 906 1598.5 906 1560.12 923.431 1529 944.933 1529Z" fill={accentColor} />

          {/* 7. Happy Smile U-curves (Speaking / Friendly) */}
          <path
            d="M1298 1501.46C1298 1355.95 1415.95 1238 1561.46 1238L1792.54 1238C1938.05 1238 2056 1355.95 2056 1501.46L2056 1807.54C2056 1953.05 1938.05 2071 1792.54 2071L1561.46 2071C1415.95 2071 1298 1953.05 1298 1807.54Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M1973 1624.5C1973 1690.5 1918.6 1744 1851.5 1744 1784.4 1744 1730 1690.5 1730 1624.5 1730 1623.76 1730.01 1623.02 1730.02 1622.29L1766.62 1622.95C1765.75 1668.73 1803.04 1706.52 1849.92 1707.38 1896.79 1708.23 1935.5 1671.82 1936.38 1626.05 1936.39 1625.53 1936.39 1625.02 1936.39 1624.5Z" fill={accentColor} />
          <path d="M1603 1624.5C1603 1690.5 1548.83 1744 1482 1744 1415.17 1744 1361 1690.5 1361 1624.5 1361 1623.77 1361.01 1623.03 1361.02 1622.3L1397.62 1622.96C1396.76 1668.74 1433.83 1706.53 1480.44 1707.38 1527.04 1708.23 1565.51 1671.81 1566.38 1626.04 1566.39 1625.52 1566.39 1625.01 1566.39 1624.5Z" fill={accentColor} />

          {/* 8. Laughing Arched Eyes (Success / Winks) */}
          <path
            d="M2138 1501.79C2138 1356.1 2256.1 1238 2401.79 1238L2633.17 1238C2778.85 1238 2896.96 1356.1 2896.96 1501.79L2896.96 1807.21C2896.96 1952.9 2778.85 2071 2633.17 2071L2401.79 2071C2256.1 2071 2138 1952.9 2138 1807.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M2587 1624.5C2587 1558.5 2641.17 1505 2708 1505 2774.83 1505 2829 1558.5 2829 1624.5 2829 1625.23 2828.99 1625.97 2828.98 1626.7L2792.38 1626.04C2793.24 1580.26 2756.17 1542.47 2709.56 1541.62 2662.96 1540.77 2624.49 1577.19 2623.62 1622.96 2623.61 1623.48 2623.61 1623.99 2623.61 1624.5Z" fill={accentColor} />
          <path d="M2217 1624.5C2217 1558.5 2271.4 1505 2338.5 1505 2405.6 1505 2460 1558.5 2460 1624.5 2460 1625.24 2459.99 1625.98 2459.98 1626.71L2423.38 1626.05C2424.25 1580.27 2386.96 1542.48 2340.08 1541.62 2293.21 1540.77 2254.5 1577.18 2253.62 1622.95 2253.61 1623.47 2253.61 1623.98 2253.61 1624.5Z" fill={accentColor} />

          {/* 9. Focused Thin Slits (Blink & Deep Thought) */}
          <path
            d="M3016 1501.79C3016 1356.1 3134.1 1238 3279.79 1238L3511.17 1238C3656.85 1238 3774.96 1356.1 3774.96 1501.79L3774.96 1807.21C3774.96 1952.9 3656.85 2071 3511.17 2071L3279.79 2071C3134.1 2071 3016 1952.9 3016 1807.21Z"
            fill={accentColor}
            fillOpacity="0.18"
            stroke={accentColor}
            strokeWidth={dimensions.stroke}
          />
          <path d="M3268 1673.85 3268 1711.15C3268 1716.04 3237.11 1720 3199 1720 3160.89 1720 3130 1716.04 3130 1711.15L3130 1673.85C3130 1668.96 3160.89 1665 3199 1665 3237.11 1665 3268 1668.96 3268 1673.85Z" fill={accentColor} />
          <path d="M3655 1673.85 3655 1711.15C3655 1716.04 3624.11 1720 3586 1720 3547.89 1720 3517 1716.04 3517 1711.15L3517 1673.85C3517 1668.96 3547.89 1665 3586 1665 3624.11 1665 3655 1668.96 3655 1673.85Z" fill={accentColor} />
        </g>
      </svg>
    </div>
  );
};
