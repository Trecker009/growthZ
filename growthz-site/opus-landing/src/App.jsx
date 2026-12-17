import { useCallback, useEffect, useRef, useState } from 'react';
import usePageAnimations from './hooks/usePageAnimations';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ValuePropSection from './components/ValuePropSection';
import BentoFeaturesSection from './components/BentoFeaturesSection';
import ContinuousEngineSection from './components/ContinuousEngineSection';
import TestimonialsSection from './components/TestimonialsSection';
import PricingSection from './components/PricingSection';
import FaqSection from './components/FaqSection';
import CtaBannerSection from './components/CtaBannerSection';
import Footer from './components/Footer';
import VideoViewerModal from './components/VideoViewerModal';

export default function App() {
  const pageRef = useRef(null);
  const [films, setFilms] = useState([]);
  const [viewerState, setViewerState] = useState({ idx: null, startAt: 0 });

  usePageAnimations(pageRef);

  useEffect(() => {
    let cancelled = false;
    fetch('/videos.json')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const indexed = data.map((f, index) => ({ ...f, index }));
        setFilms(indexed);

        const hashId = window.location.hash.slice(1);
        if (hashId) {
          const hit = indexed.findIndex((f) => f.id === hashId);
          if (hit >= 0) {
            setViewerState({ idx: hit, startAt: 0 });
          }
        }
      })
      .catch((err) => console.error('Failed to load videos.json:', err));

    return () => {
      cancelled = true;
    };
  }, []);

  const openFilm = useCallback(
    (idx, startAt = 0) => {
      if (!films.length) return;
      const safeIdx = ((idx % films.length) + films.length) % films.length;
      const target = films[safeIdx];
      if (target) {
        window.history.replaceState(null, '', `#${target.id}`);
      }
      setViewerState({ idx: safeIdx, startAt });
    },
    [films]
  );

  const openFilmById = useCallback(
    (id) => {
      const hit = films.findIndex((f) => f.id === id);
      if (hit >= 0) {
        openFilm(hit, 0);
      }
    },
    [films, openFilm]
  );

  const closeViewer = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname);
    setViewerState({ idx: null, startAt: 0 });
  }, []);

  return (
    <div ref={pageRef}>
      <Navbar />

      <main id="top">
        <HeroSection
          films={films}
          viewerOpen={viewerState.idx !== null}
          onOpenFilm={openFilm}
        />
        <ValuePropSection />
        <BentoFeaturesSection onOpenFilmById={openFilmById} />
        <ContinuousEngineSection />
        <TestimonialsSection onOpenFilmById={openFilmById} />
        <PricingSection />
        <FaqSection />
        <CtaBannerSection films={films} />
      </main>

      <Footer />

      <VideoViewerModal
        films={films}
        activeIdx={viewerState.idx}
        startAt={viewerState.startAt}
        onClose={closeViewer}
        onSelectIdx={openFilm}
      />
    </div>
  );
}
