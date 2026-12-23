'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { useHydrated } from '@/hooks/browser/useHydrated';
import { usePageTransition } from './PageTransition';

const languages = [
  { code: 'en', name: 'English', flag: 'us' },
  { code: 'es', name: 'Español', flag: 'es' },
  { code: 'pt', name: 'Português', flag: 'br' },
  { code: 'fr', name: 'Français', flag: 'fr' },
  { code: 'de', name: 'Deutsch', flag: 'de' },
  { code: 'ja', name: '日本語', flag: 'jp' },
  { code: 'zh', name: '中文', flag: 'cn' },
];

export default function LanguageSwitcher({ inline = false }: { inline?: boolean } = {}) {
  const locale = useLocale();
  const router = useRouter();
  const pageTransition = usePageTransition();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mounted = useHydrated();
  const t = useTranslations('nav');

  const currentLanguage = languages.find((lang) => lang.code === locale) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    if (newLocale === locale) {
      setIsOpen(false);
      return;
    }

    const segments = pathname.split('/');
    const hasLocalePrefix = Boolean(segments[1] && languages.some((lang) => lang.code === segments[1]));
    const routePath = hasLocalePrefix ? `/${segments.slice(2).join('/')}` : pathname || '/';
    const normalizedRoute = routePath === '/' || routePath === '' ? '/' : routePath.replace(/\/+$/, '');
    const newPath = `/${newLocale}${normalizedRoute === '/' ? '' : normalizedRoute}`;
    const commitLocaleChange = () => router.push(newPath);
    const handled = pageTransition.navigate(normalizedRoute, { commit: commitLocaleChange });
    if (!handled && !pageTransition.isTransitioning) commitLocaleChange();
    setIsOpen(false);
  };

  const isDark = mounted && document.documentElement.classList.contains('dark');
  const primary = isDark ? '#a855f7' : '#005B8C';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="nav-icon-button"
        style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${primary}40`, background: isDark ? 'rgba(4,8,16,0.6)' : 'rgba(255,255,255,0.6)', borderRadius: '10px', cursor: 'pointer', transition: 'all .18s' }}
        aria-label={t('selectLanguage')}
        aria-expanded={isOpen}
      >
        <Image src={`/images/flags/${currentLanguage.flag}.webp`} alt="" width={22} height={16} unoptimized />
      </button>

      {isOpen && (
        <div className={`${inline ? 'mt-2 max-w-full' : 'absolute right-0 mt-2 w-48 shadow-lg z-50'} bg-[var(--bg-card)] border border-[var(--border)] rounded-lg`}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              aria-current={lang.code === locale ? 'true' : undefined}
              onClick={() => handleLanguageChange(lang.code)}
              className={`w-full flex items-center gap-2 px-2 py-2 text-left hover:bg-[var(--theme-primary)]/10 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                lang.code === locale ? 'bg-[var(--theme-primary)]/20' : ''
              }`}
            >
              <Image src={`/images/flags/${lang.flag}.webp`} alt="" width={20} height={14} className="shrink-0" unoptimized />
              <span className="text-sm font-medium text-[var(--text-primary)]">{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
