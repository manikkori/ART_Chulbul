import React, { useId } from 'react';

/**
 * Extruded bubble wordmark inspired by myscribble.in.
 * Renders crisp multi-layer SVG typography for "chulbul's ART"
 * with thick outline stroke, 3D offset extrusion, and optional hover prism shimmer.
 */
export const ScribbleWordmark = ({
  text = "chulbul's ART",
  subtitle,
  variant = 'white', // 'white' | 'pink' | 'dark'
  size = 'md', // 'xs' | 'sm' | 'md' | 'lg' | 'hero' | 'footer'
  shimmer = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  const sizeConfig = {
    xs: 'h-6 w-auto',
    sm: 'h-7 w-auto',
    md: 'h-8 w-auto',
    lg: 'h-11 w-auto',
    hero: 'w-[300px] sm:w-[440px] md:w-[560px] h-auto',
    footer: 'h-7 sm:h-9 w-auto',
  };

  const palette = {
    white: {
      fill: '#ffffff',
      stroke: '#111111',
      extrude: '#111111',
      artAccent: '#ffe5ee',
    },
    pink: {
      fill: '#ff0449',
      stroke: '#ff0449',
      extrude: '#99002a',
      artAccent: '#ff0449',
    },
    dark: {
      fill: '#111827',
      stroke: '#111827',
      extrude: '#ff0457',
      artAccent: '#ff0457',
    },
  };

  const colors = palette[variant] || palette.white;
  const charCount = Math.max(text.length, 8);
  const viewWidth = Math.round(charCount * 24 + 54);
  const viewHeight = subtitle ? 90 : 70;
  const isCleanPink = variant === 'pink';

  // Split trailing "ART" word cleanly if present so "chulbul's" keeps script charm and "ART" pops sharply
  const hasArtSuffix = /\bart$/i.test(text.trim());
  const mainWord = hasArtSuffix ? text.trim().replace(/\s+art$/i, '') : text;
  const suffixWord = hasArtSuffix ? text.trim().slice(mainWord.length).trim() : null;

  const renderTextRuns = (isPrism = false, isExtrude = false) => (
    <>
      <tspan
        style={{
          fontFamily: "'Caveat', 'Outfit', cursive, sans-serif",
          fontWeight: 700,
          fontSize: '46px',
          letterSpacing: '-0.02em',
        }}
      >
        {mainWord}
      </tspan>
      {suffixWord && (
        <tspan
          dx="8"
          dy="-2"
          fill={isPrism ? undefined : isExtrude ? colors.extrude : isCleanPink ? '#ff0449' : '#ff0457'}
          style={{
            fontFamily: "'Outfit', 'Inter', sans-serif",
            fontWeight: 900,
            fontSize: '26px',
            letterSpacing: '0.06em',
          }}
        >
          {suffixWord}
        </tspan>
      )}
    </>
  );

  return (
    <span
      className={`group/wm relative inline-flex items-center select-none ${className}`}
      aria-label={subtitle ? `${text} ${subtitle}` : text}
    >
      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className={`overflow-visible transition-transform duration-300 ease-out group-hover/wm:scale-[1.03] ${sizeConfig[size] || sizeConfig.md}`}
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`wm-prism-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colors.fill} stopOpacity="0" />
            <stop offset="35%" stopColor="#ffd6e6" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#fff7ae" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#c7f2ff" stopOpacity="0.95" />
            <stop offset="100%" stopColor={colors.fill} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Hard 3D Extrusion Shadow Layer */}
        {!isCleanPink && (
          <text
            x="50%"
            y={subtitle ? '46' : '49'}
            textAnchor="middle"
            fill={colors.extrude}
            stroke={colors.extrude}
            strokeWidth="7.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            transform="translate(2.5, 4)"
          >
            {renderTextRuns(false, true)}
          </text>
        )}

        {/* Main Stroke + Fill Text */}
        <text
          x="50%"
          y={subtitle ? '46' : '49'}
          textAnchor="middle"
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth={isCleanPink ? '1.1' : '6.8'}
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ paintOrder: 'stroke fill' }}
        >
          {renderTextRuns(false, false)}
        </text>

        {/* Hover Holographic Glint Layer */}
        {shimmer && !isCleanPink && (
          <text
            x="50%"
            y={subtitle ? '46' : '49'}
            textAnchor="middle"
            fill={`url(#wm-prism-${uid})`}
            className="opacity-0 transition-opacity duration-300 group-hover/wm:opacity-80 pointer-events-none"
          >
            {renderTextRuns(true, false)}
          </text>
        )}

        {/* Optional Tiny Art Subtitle */}
        {subtitle && (
          <text
            x="50%"
            y="74"
            textAnchor="middle"
            fill={isCleanPink ? '#ff0449' : '#6e6e73'}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600,
              fontSize: '11px',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
            }}
          >
            {subtitle}
          </text>
        )}
      </svg>
    </span>
  );
};

export default ScribbleWordmark;
