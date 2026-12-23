'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Github, Menu, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/config/routing';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { MusicToggle } from '@/components/media/BackgroundMusic';
import styles from './Navigation.module.css';

const destinations = [
  ['/', 'home'],
  ['/about', 'about'],
  ['/projects', 'projects'],
  ['/blog', 'blog'],
  ['/certifications', 'certifications'],
  ['/chat', 'chat'],
  ['/contact', 'contact'],
] as const;

export default function Navigation() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const route = `${locale}:${pathname}`;
  const current = destinations.find(([href]) => pathname === href || pathname.startsWith(href + '/'));
  const [openRoute, setOpenRoute] = useState<string | null>(null);
  const open = openRoute === route;
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setOpenRoute(null);
      }
    };

    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} prefetch={false}>
          <span className={styles.brandIcon} aria-hidden="true" />
          <span className={styles.brandName}>Sobral<span>Cybersec</span></span>
        </Link>
        <div
          className={styles.menu}
          ref={menuRef}
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              setOpenRoute(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && open) {
              event.preventDefault();
              setOpenRoute(null);
              triggerRef.current?.focus();
            }
          }}
        >
          <MusicToggle className={styles.music} />
          <button
            type="button"
            className={styles.trigger}
            ref={triggerRef}
            aria-expanded={open}
            aria-controls={id}
            aria-label={t(open ? 'closeMenu' : 'openMenu')}
            onClick={() => setOpenRoute(open ? null : route)}
          >
            {open ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
            {t('menu')}
          </button>
          <nav id={id} aria-label={t('menu')} className={styles.panel} hidden={!open}>
            {open && (
              <>
                <div className={styles.backdrop} data-menu-backdrop aria-hidden="true" />
                <ul className={styles.links}>
                  {destinations.map(([href, label]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        prefetch={false}
                        aria-current={current?.[0] === href ? 'page' : undefined}
                        onClick={() => setOpenRoute(null)}
                      >
                        <span>{t(label)}</span>
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className={styles.settings}>
                  <a
                    href="https://github.com/SobralCybersec"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className={styles.github}
                  >
                    <Github size={17} aria-hidden />
                  </a>
                  <ThemeToggle />
                  <LanguageSwitcher inline />
                </div>
              </>
            )}
          </nav>
        </div>
      </header>
      <div className={styles.spacer} aria-hidden />
    </>
  );
}
