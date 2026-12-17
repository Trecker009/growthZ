import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Registers GSAP hero entrance and ScrollTrigger section reveal animations.
 * Respects prefers-reduced-motion and cleans up via gsap.context() for StrictMode.
 */
export default function usePageAnimations(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;

    const ctx = gsap.context(() => {
      // Hero entrance stagger (runs immediately on mount)
      const heroItems = gsap.utils.toArray('[data-gsap="hero-item"]', root);
      if (heroItems.length) {
        gsap.from(heroItems, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }

      // Section headers & standalone blocks
      gsap.utils.toArray('[data-gsap="reveal"]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      // Staggered card/grid groups
      gsap.utils.toArray('[data-gsap="stagger-group"]').forEach((group) => {
        const items = gsap.utils.toArray('[data-gsap="stagger-item"]', group);
        if (!items.length) return;
        gsap.from(items, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true
          }
        });
      });
    }, root);

    return () => ctx.revert();
  }, [rootRef]);
}
