import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { BEFORE_AFTER_IMAGES } from '../../data/clinicData';
import { SmartImage } from '../ui/SmartImage';

export const BeforeAfterSlider: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(52);
  const [isDragging, setIsDragging] = useState(false);

  const updatePosition = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(8, Math.min(92, ratio)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="glass-card rounded-[28px] p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B2B3A]">
            نتائج حقيقية قبل وبعد
          </h2>
          <p className="text-sm text-[#0B2B3A]/70 mt-0.5">
            اسحب المؤشر لمقارنة إشراقة الابتسامة قبل التبييض التجميلي وبعده
          </p>
        </div>
        <span className="text-xs font-semibold text-[#0F7C8A] whitespace-nowrap">
          جلسة واحدة
        </span>
      </div>

      {/* Force LTR geometry inside visual comparator so pointer X matches clip-path & handle */}
      <div
        ref={containerRef}
        dir="ltr"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className="relative w-full h-[250px] sm:h-[320px] rounded-[22px] overflow-hidden select-none cursor-ew-resize"
        role="slider"
        aria-label="مقارنة الابتسامة قبل وبعد العلاج"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(percent)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPercent((p) => Math.max(8, p - 4));
          if (e.key === 'ArrowRight') setPercent((p) => Math.min(92, p + 4));
        }}
      >
        {/* Base Layer: After */}
        <SmartImage
          src={BEFORE_AFTER_IMAGES.after}
          alt="الابتسامة بعد العلاج في عيادة ابتسامة"
          className="absolute inset-0 w-full h-full"
          fallbackLabel="بعد التجميل"
        />

        {/* Overlay Layer: Before (clipped from right) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <SmartImage
            src={BEFORE_AFTER_IMAGES.before}
            alt="الابتسامة قبل العلاج"
            className="w-full h-full filter saturate-[0.78] contrast-[0.95]"
            fallbackLabel="قبل العلاج"
          />
        </div>

        {/* Contrast scrim labels */}
        <span
          dir="rtl"
          className="pointer-events-none absolute top-3 left-3 bg-[#0B2B3A]/75 text-white text-xs font-bold px-3 py-1 rounded-xl backdrop-blur-sm"
        >
          قبل
        </span>
        <span
          dir="rtl"
          className="pointer-events-none absolute top-3 right-3 bg-[#0F7C8A]/85 text-white text-xs font-bold px-3 py-1 rounded-xl backdrop-blur-sm"
        >
          بعد
        </span>

        {/* Divider Line & Draggable Aqua Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_14px_rgba(63,208,212,0.9)]"
          style={{ left: `${percent}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white border-2 border-[#3FD0D4] shadow-[0_8px_22px_rgba(15,124,138,0.35)] flex items-center justify-center text-[#0F7C8A]">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};
