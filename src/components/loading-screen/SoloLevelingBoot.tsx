'use client';

import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import styles from './SoloLevelingBoot.module.css';

const introDurationMs = 2400;

export default function SoloLevelingBoot({ onComplete }: { onComplete: () => void }) {
  const t = useTranslations('boot');

  useEffect(() => {
    const timer = window.setTimeout(onComplete, introDurationMs);
    const skipWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onComplete();
    };
    window.addEventListener('keydown', skipWithEscape);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skipWithEscape);
    };
  }, [onComplete]);

  return (
    <aside className={styles.intro} aria-label={t('statusAria')}>
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.panel}>
        <div className={styles.emblem} aria-hidden="true">
          <span />
        </div>
        <div className={styles.copy}>
          <p className={styles.label}>{t('authorization')}</p>
          <p className={styles.title}>Solo <span>Leveling</span></p>
          <p className={styles.status} role="status">
            <span className={styles.dot} aria-hidden="true" />
            {t('authLine')}
          </p>
        </div>
        <div className={styles.footer}>
          <div className={styles.progress} aria-hidden="true" />
          <button type="button" className={styles.skip} onClick={onComplete}>
            {t('skip')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
