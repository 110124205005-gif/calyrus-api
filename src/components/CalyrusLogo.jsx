import React from 'react';

/**
 * CALYRUS Brand Logo Component
 * - iconOnly: renders only the shutter-inspired 'C' emblem
 * - size: emblem size in pixels
 * - showTagline: renders the tagline below the wordmark
 */
export function CalyrusMark({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="calyrusMainGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B86F59" />
          <stop offset="55%" stopColor="#C98A7A" />
          <stop offset="100%" stopColor="#E6D7C7" />
        </linearGradient>
        <linearGradient id="calyrusRoseGrad" x1="14" y1="54" x2="52" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E5743" />
          <stop offset="60%" stopColor="#C68473" />
          <stop offset="100%" stopColor="#E6D7C7" />
        </linearGradient>
        <linearGradient id="calyrusBeigeGrad" x1="18" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6D7C7" />
          <stop offset="100%" stopColor="#D1A28F" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="18" fill="#F7F3ED" stroke="#E9E1D7" strokeWidth="2" />
      {/* Outer shutter-inspired C arc */}
      <path
        d="M47 18.8A19.5 19.5 0 1 0 47 45.2"
        stroke="url(#calyrusMainGrad)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Middle layered curved shutter blade */}
      <path
        d="M42.8 23.2A13.5 13.5 0 1 0 38.2 43.8"
        stroke="url(#calyrusRoseGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.92"
      />
      {/* Inner warm beige arc */}
      <path
        d="M27.6 22A11 11 0 0 0 21.5 36"
        stroke="url(#calyrusBeigeGrad)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="33" cy="32" r="2.8" fill="#B86F59" />
    </svg>
  );
}

export default function CalyrusLogo({
  iconOnly = false,
  showTagline = true,
  size = 40,
  compact = false,
}) {
  return (
    <div className={`calyrus-logo ${compact ? 'calyrus-logo--compact' : ''}`}>
      <CalyrusMark size={size} className="calyrus-logo__mark" />
      {!iconOnly && (
        <div className="calyrus-logo__text">
          <span className="calyrus-logo__wordmark">CALYRUS</span>
          {showTagline && (
            <span className="calyrus-logo__tagline">
              Every Student. Every Journey. One Place.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
