'use client';

import React, { useEffect, useRef, useState } from 'react';

type AnimationVariant = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'scale-in' | 'zoom-in';

interface RevealOnScrollProps {
  children: React.ReactNode;
  variant?: AnimationVariant;
  delay?: number;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  /** Re-trigger animation every time the element enters viewport */
  repeat?: boolean;
}

const ANIMATION_CLASSES: Record<AnimationVariant, string> = {
  'fade-up': 'animate-reveal-fade-up',
  'fade-down': 'animate-reveal-fade-down',
  'fade-left': 'animate-reveal-fade-left',
  'fade-right': 'animate-reveal-fade-right',
  'scale-in': 'animate-reveal-scale-in',
  'zoom-in': 'animate-reveal-zoom-in',
};

/**
 * Wraps children in a div that animates into view when scrolled into the viewport.
 * Uses IntersectionObserver for performant scroll detection.
 */
export default function RevealOnScroll({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
  threshold = 0.1,
  rootMargin = '0px 0px -60px 0px',
  repeat = false,
}: RevealOnScrollProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Skip IntersectionObserver on server / no support
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          hasAnimated.current = true;
          if (!repeat) {
            observer.unobserve(el);
          }
        } else if (repeat && hasAnimated.current) {
          // Reset when element leaves viewport (for repeat)
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, [threshold, rootMargin, repeat]);

  const animationClass = ANIMATION_CLASSES[variant];

  return (
    <div
      ref={ref}
      className={`${className} ${isVisible ? animationClass : 'opacity-0'}`}
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: 'both',
      }}
    >
      {children}
    </div>
  );
}
