'use client';

import React, { useEffect, useRef } from 'react';

interface ParallaxLayerProps {
  children: React.ReactNode;
  /** Base scroll speed multiplier. 0 = no parallax, 0.5 = half speed, -0.5 = opposite direction */
  speed?: number;
  className?: string;
  /** Offset the starting position relative to the parallax center point */
  offset?: number;
}

/**
 * Lightweight parallax layer that translates content vertically based on scroll position.
 * Uses requestAnimationFrame for smooth performance.
 * Different speed values create a depth effect: negative = moves opposite scroll direction (deeper),
 * positive = moves with scroll direction (closer surface).
 */
export default function ParallaxLayer({
  children,
  speed = 0.3,
  className = '',
  offset = 0,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafId = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updatePosition = () => {
      rafId.current = 0;
      if (!el) return;

      const rect = el.parentElement?.getBoundingClientRect();
      if (!rect) return;

      // Calculate distance from viewport center to section center
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const distanceFromCenter = sectionCenter - viewportCenter;

      // Apply parallax translation
      const translateY = distanceFromCenter * speed * 0.5 + offset;
      el.style.transform = `translateY(${translateY}px)`;
    };

    const handleScroll = () => {
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(updatePosition);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updatePosition(); // Set initial position

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [speed, offset]);

  return (
    <div ref={ref} className={className} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
}
