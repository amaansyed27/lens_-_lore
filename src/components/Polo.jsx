import React from 'react';

export default function Polo({ size = 40, className = '' }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`animate-bob ${className}`}
            aria-label="Polo the paper airplane mascot"
        >
            {/* Body */}
            <path
                d="M8 32L56 8L40 56L32 36L8 32Z"
                fill="#FFD700"
                stroke="#1A1A1A"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />
            {/* Wing fold line */}
            <path
                d="M56 8L32 36"
                stroke="#1A1A1A"
                strokeWidth="2"
                strokeLinecap="round"
            />
            {/* Inner wing shadow */}
            <path
                d="M8 32L32 36L40 56"
                fill="#FF9B71"
                fillOpacity="0.3"
                stroke="none"
            />
            {/* Eye */}
            <circle cx="36" cy="24" r="2.5" fill="#1A1A1A" />
            {/* Smile */}
            <path
                d="M38 28C38 28 40 30 42 29"
                stroke="#1A1A1A"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            {/* Speed lines */}
            <line x1="4" y1="28" x2="10" y2="28" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            <line x1="2" y1="34" x2="8" y2="34" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
            <line x1="6" y1="40" x2="12" y2="38" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" opacity="0.2" />
        </svg>
    );
}
