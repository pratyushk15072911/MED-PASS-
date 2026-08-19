import React from 'react';

interface MedPassLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon-only' | 'light' | 'white';
  showSubtitle?: boolean;
}

export const MedPassCrossIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Vertical Pill (Deep Teal) */}
      <rect
        x="36"
        y="8"
        width="28"
        height="84"
        rx="14"
        fill="#005A4E"
      />
      
      {/* Horizontal Pill (Emerald Teal) */}
      <rect
        x="8"
        y="36"
        width="84"
        height="28"
        rx="14"
        fill="#00A87D"
      />

      {/* Central Diamond Cutout / Overlay */}
      <polygon
        points="50,30 70,50 50,70 30,50"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export const MedPassLogo: React.FC<MedPassLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  showSubtitle = true,
}) => {
  const iconSizes = {
    sm: 28,
    md: 38,
    lg: 48,
    xl: 64,
  };

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const subSizes = {
    sm: 'text-[8px] tracking-[0.2em]',
    md: 'text-[10px] tracking-[0.25em]',
    lg: 'text-xs tracking-[0.3em]',
    xl: 'text-sm tracking-[0.35em]',
  };

  if (variant === 'icon-only') {
    return <MedPassCrossIcon size={iconSizes[size]} className={className} />;
  }

  const isWhite = variant === 'white';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <MedPassCrossIcon size={iconSizes[size]} />
      
      <div className="flex flex-col leading-none">
        <div className={`font-serif font-bold tracking-tight ${titleSizes[size]} ${isWhite ? 'text-white' : 'text-[#001f2a]'} flex items-baseline`}>
          <span>Med</span>
          <span className={isWhite ? 'text-white' : 'text-[#005A4E]'}>Pass</span>
        </div>
        {showSubtitle && (
          <span
            className={`font-sans font-bold uppercase ${subSizes[size]} ${
              isWhite ? 'text-white/80' : 'text-[#546067]'
            } mt-1`}
          >
            CLINICAL READER
          </span>
        )}
      </div>
    </div>
  );
};
