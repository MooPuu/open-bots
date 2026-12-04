import React from 'react';

interface AppLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  glow?: boolean;
  accentColor?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  className = '',
  glow = true,
  accentColor = '#00FFA3',
}) => {
  const dimensions = {
    xs: { width: 18, height: 20 },
    sm: { width: 24, height: 26 },
    md: { width: 34, height: 38 },
    lg: { width: 52, height: 58 },
    xl: { width: 80, height: 88 },
  }[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{
        width: dimensions.width,
        height: dimensions.height,
      }}
    >
      <svg
        viewBox="0 0 772 847"
        className="w-full h-full overflow-visible transition-all duration-300"
        style={{
          filter: glow ? `drop-shadow(0 0 8px ${accentColor}80)` : undefined,
        }}
      >
        <g transform="translate(-3503, -124)">
          {/* Outer App Head Contour from user's openbotslogo.svg */}
          <path
            d="M3510 547.5C3510 317.473 3679.68 131 3889 131 4015.33 131 4141.67 131 4268 131 4268 269.833 4268 408.667 4268 547.5 4268 777.526 4098.32 964 3889 964 3679.68 964 3510 777.526 3510 547.5Z"
            stroke={accentColor}
            strokeWidth="18"
            strokeLinejoin="round"
            strokeMiterlimit="10"
            fill={accentColor}
            fillOpacity="0.16"
          />
          {/* Left Pill Eye */}
          <path
            d="M3835 488.094 3835 652.906C3835 674.497 3799.18 692 3755 692 3710.82 692 3675 674.497 3675 652.906L3675 488.094C3675 466.503 3710.82 449 3755 449 3799.18 449 3835 466.503 3835 488.094Z"
            fill={accentColor}
          />
          {/* Right Pill Eye */}
          <path
            d="M4120 488.094 4120 652.906C4120 674.497 4083.96 692 4039.5 692 3995.04 692 3959 674.497 3959 652.906L3959 488.094C3959 466.503 3995.04 449 4039.5 449 4083.96 449 4120 466.503 4120 488.094Z"
            fill={accentColor}
          />
        </g>
      </svg>
    </div>
  );
};
