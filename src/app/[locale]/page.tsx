'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Hero from '@/components/home/Hero';
import Navigation from '@/components/layout/Navigation';
import RouteView from '@/components/layout/RouteView';
import ScrollProgress from '@/components/effects/ScrollProgress';

const SoloLevelingBoot = dynamic(() => import('@/components/loading-screen/SoloLevelingBoot'), { ssr: false });
let introShownInDocument = false;
const introSessionKey = 'portfolioIntroSeen';

const Skills = dynamic(() => import('@/components/home/Skills'), { ssr: false });
const Contact = dynamic(() => import('@/components/contact/Contact'), { ssr: false });
const LivePreview = dynamic(() => import('@/components/projects/LivePreview'), { ssr: false });
const TechCarousel = dynamic(() => import('@/components/home/TechCarousel'), { ssr: false });

function DeferredSection({
  children,
  id,
  className = 'page-section',
  rootMargin = '0px 0px 300px',
}: {
  children: ReactNode;
  id: string;
  className?: string;
  rootMargin?: string;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setReady(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin });

    observer.observe(section);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={sectionRef} className={className} id={id}>
      {ready && children}
    </div>
  );
}

interface Repo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  previewImage?: string;
  allLanguages?: string[];
  isVideo?: boolean;
  techStack?: string[];
}

export default function Page() {
  const [introVisible, setIntroVisible] = useState(false);
  const closeIntro = useCallback(() => setIntroVisible(false), []);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [skillsReady, setSkillsReady] = useState(false);
  const skillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (introShownInDocument || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (sessionStorage.getItem(introSessionKey) === 'true') return;
    } catch {
      // Fall back to showing the intro once in the current document.
    }

    const frame = window.requestAnimationFrame(() => {
      introShownInDocument = true;
      try {
        sessionStorage.setItem(introSessionKey, 'true');
      } catch {
        // Keep the in-memory guard when storage is disabled.
      }
      setIntroVisible(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!skillsReady) return;

    fetch('/api/github/repos')
      .then(r => r.json())
      .then(setRepos)
      .catch(() => setRepos([]));
  }, [skillsReady]);

  useEffect(() => {
    const section = skillsRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setSkillsReady(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setSkillsReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px 300px' });
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {introVisible && <SoloLevelingBoot onComplete={closeIntro} />}
      <div className="page-grid-overlay" aria-hidden />
      <Navigation />
      <ScrollProgress />

      <RouteView>
        <main className="portfolio-main">
          <div className="page-section" id="hero">
            <Hero />
          </div>

          <DeferredSection id="live" className="page-section min-h-[700px]">
            <LivePreview />
          </DeferredSection>

          <div ref={skillsRef} data-lazy-load="skills" className="page-section min-h-[900px]" id="skills">
            {skillsReady && <Skills repos={repos} techSignal={<TechCarousel compact />} />}
          </div>

          <DeferredSection id="contact" className="page-section min-h-[60vh]">
            <Contact />
          </DeferredSection>
        </main>
      </RouteView>
    </>
  );
}
