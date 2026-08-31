import React, { useState } from "react";
import appIconSrc from "../assets/images/speake_app_icon_1788053170708.jpg";

interface SpeakELogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const SpeakELogo: React.FC<SpeakELogoProps> = ({ size = "md", className = "" }) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: "w-8 h-8 rounded-xl",
    md: "w-9 h-9 sm:w-10 sm:h-10 rounded-2xl",
    lg: "w-11 h-11 sm:w-12 sm:h-12 rounded-2xl",
    xl: "w-16 h-16 rounded-3xl",
  }[size];

  if (!imgError && appIconSrc) {
    return (
      <img
        src={appIconSrc}
        alt="SpeakE Logo"
        onError={() => setImgError(true)}
        className={`${sizeClasses} shadow-md shadow-indigo-600/30 object-cover ring-1 ring-indigo-500/50 flex-shrink-0 ${className}`}
      />
    );
  }

  // Fallback vector SVG logo with rich gradient & glow
  return (
    <div
      className={`${sizeClasses} bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-md shadow-indigo-600/30 ring-1 ring-indigo-500/50 flex items-center justify-center text-white flex-shrink-0 relative overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <rect width="100" height="100" rx="24" fill="url(#logoGrad)" />
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5" />
            <stop offset="0.5" stopColor="#6366F1" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        {/* Stylized Speech Soundwave S */}
        <path
          d="M30 35C30 25 70 25 70 40C70 55 30 55 30 70C30 85 70 85 70 75"
          stroke="white"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="75" cy="30" r="4.5" fill="#38BDF8" />
        <circle cx="25" cy="75" r="4.5" fill="#FDA4AF" />
      </svg>
    </div>
  );
};
