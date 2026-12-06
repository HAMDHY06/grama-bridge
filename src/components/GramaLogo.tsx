import React from "react";

export function GramaLogo({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Grama-Bridge Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="gbGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#gbGrad)" />
      {/* Bridge Arch */}
      <path
        d="M9 32C13.5 23 34.5 23 39 32"
        stroke="#ECFDF5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M8 34.5H40"
        stroke="#A7F3D0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Bridge Pillars */}
      <path d="M15 27V34.5" stroke="#ECFDF5" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M33 27V34.5" stroke="#ECFDF5" strokeWidth="2.5" strokeLinecap="round" />
      {/* Voice / Document Spark */}
      <path
        d="M24 11V19M20 13.5V16.5M28 13.5V16.5"
        stroke="#FDE68A"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
