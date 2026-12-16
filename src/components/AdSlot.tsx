import React, { useEffect, useRef } from 'react';

interface AdSlotProps {
  id: string;
  label: string;
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ id, label, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !el.parentNode) return;
    const prev = el.previousSibling;
    if (prev && prev.nodeType === Node.COMMENT_NODE && prev.nodeValue?.includes('ADSENSE SLOT')) {
      return;
    }
    const comment = document.createComment(' ADSENSE SLOT: Enable after approval ');
    el.parentNode.insertBefore(comment, el);
  }, []);

  return (
    <div
      ref={containerRef}
      id={id}
      data-ad-slot={label}
      style={{ display: 'none' }}
      aria-hidden="true"
      className={className}
    />
  );
};
