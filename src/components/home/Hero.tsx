'use client';

import Image from 'next/image';
import { ArrowRight, Briefcase, CalendarDays, Download, GitPullRequest, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import { useDeferredMount } from '@/hooks/browser/useDeferredMount';
import { useEnhancedEffects } from '@/hooks/browser/useEnhancedEffects';
import { Link } from '@/i18n/config/routing';
import { useLocale, useTranslations } from 'next-intl';
const LetterGlitch = dynamic(() => import('@/components/effects/LetterGlitch'), { ssr: false });

function HeroBackdrop({ light }: { light: boolean }) {
  const ready = useDeferredMount(1500);

  return ready && (
    <LetterGlitch
      glitchColors={light ? ['#fff', '#f5f5f5', '#e5e5e5'] : ['#7c3aed', '#8b5cf6', '#a855f7']}
      glitchSpeed={90}
      centerVignette={false}
      outerVignette
      smooth={false}
      vignetteColor={light ? '255,255,255' : '0,0,0'}
    />
  );
}

interface HeroProps {
  animateSection?: string;
}

export default function Hero({ animateSection }: HeroProps) {
  const t = useTranslations('hero');
  const locale = useLocale();
  const { theme } = useTheme();
  const enhancedEffects = useEnhancedEffects();
  const downloadCount = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(1_200_000);

  const [contributions, setContributions] = useState<number | null>();
  const contributionCount = contributions == null ? undefined : new Intl.NumberFormat(locale).format(contributions);

  useEffect(() => {
    const controller = new AbortController();

    async function loadContributions() {
      try {
        const response = await fetch('/api/github/contributions', { signal: controller.signal });
        if (!response.ok) throw new Error('GitHub contributions unavailable');
        const { total } = await response.json();
        if (!Number.isSafeInteger(total) || total < 0) throw new Error('Invalid GitHub contributions');
        if (!controller.signal.aborted) setContributions(total);
      } catch {
        if (!controller.signal.aborted) setContributions(null);
      }
    }

    void loadContributions();
    return () => controller.abort();
  }, []);

  const stats = [
    { label: t('stats.downloads'), value: `${downloadCount}+`, icon: Download },
    {
      label: t('stats.githubContributions'),
      value: contributionCount ?? (contributions === null ? '—' : '…'),
      status: contributions === null ? t('stats.githubUnavailable') : undefined,
      icon: GitPullRequest,
    },
    { label: t('stats.since'), value: '2023', icon: CalendarDays },
  ];

  const highlights = [
    t('highlights.enterprise'),
    t('highlights.java'),
    t('highlights.data'),
    t('highlights.web'),
  ];

  const badges = [
    { src: '/images/badges/badge.png', alt: 'Badge 1' },
    { src: '/images/badges/badge1.png', alt: 'Badge 2' },
    { src: '/images/badges/badge2.png', alt: 'Badge 3' },
    { src: '/images/badges/badge3.png', alt: 'Badge 4' },
  ];

  return (
    <section className="hero-section">
      <div className="hero-inner">
        <div className="hero-grid">
          <div className="hero-left-col">
            <div className="hero-badges">
              <span className="hero-badge">
                <MapPin className="size-3" aria-hidden />
                {t('location')}
              </span>
              <span className="hero-badge hero-badge-outline">
                <Briefcase className="size-3" aria-hidden />
                SH Formas e Andaimes
              </span>
            </div>

            <div className="hero-text-block">
              <p className="hero-eyebrow">{t('title')}</p>
              <h1 className="hero-name">
                {t('greeting')} <span className="hero-name-accent">Matheus Sobral</span>
              </h1>
              <p className="hero-description">{t('description')}</p>
            </div>

            <ul className="hero-highlights" role="list">
              {highlights.map((highlight) => (
                <li key={highlight} className="hero-highlight-item">
                  <span className="hero-highlight-dot" aria-hidden />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="hero-cta-row">
              <Link href="/projects" prefetch={false} className="hero-btn-primary">
                {t('cta.viewProjects')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/about#experience" prefetch={false} className="hero-btn-secondary">
                {t('cta.viewExperience')}
              </Link>
              <a
                href={locale === 'pt' ? '/cv/cv.pdf' : '/cv/cven.pdf'}
                download
                className="hero-btn-secondary"
              >
                <Download className="size-4" aria-hidden />
                {t('cta.downloadCV')}
              </a>
            </div>

            <div className="flex flex-wrap gap-3">
              {badges.map((badge, index) => (
                <div key={badge.src} className="neon-badge">
                  <Image
                    src={badge.src}
                    alt={badge.alt}
                    width={74}
                    height={74}
                    className="size-full object-contain"
                    quality={60}
                    sizes="74px"
                    style={theme === 'light' && index === 0 ? { filter: 'invert(1)' } : undefined}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="hero-right-col">
            <div className="hero-image-wrapper" suppressHydrationWarning>
              <div className="hero-image-frame">
                <div className="hero-glitch-bg" aria-hidden>
                  {enhancedEffects && <HeroBackdrop light={theme === 'light'} />}
                </div>
                <Image
                  src={theme === 'light' ? '/images/JinWoo-BackFacing3-288.avif' : '/images/JinWoo-render-288.avif'}
                  alt="Matheus Sobral | Developer"
                  fill
                  className="hero-img"
                  fetchPriority="high"
                  loading="eager"
                  unoptimized
                  sizes="288px"
                />
              </div>
            </div>

            <ul className="hero-stats-grid" role="list">
              {stats.map(({ label, value, status, icon: Icon }) => (
                <li key={label} className="hero-stat-card">
                  <Icon className="hero-stat-icon size-5" aria-hidden />
                  <div>
                    <div className="hero-stat-label">{label}</div>
                    <div className="hero-stat-value" title={status}>
                      {status && <span className="sr-only">{status}</span>}
                      <span aria-hidden={status ? true : undefined}>{value}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hero-signal-ribbon">
          <div className="hero-signal-ribbon__track">
            <span>{t('ticker')}</span>
            <span aria-hidden="true">{t('ticker')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
