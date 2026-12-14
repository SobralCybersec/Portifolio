'use client';

import { useTranslations } from 'next-intl';
import { InfiniteMarquee } from '@/components/ui/InfiniteMarquee';

export default function MetricsTicker() {
  const t = useTranslations('hero');
  const text = t('ticker');

  return (
    <div className="metrics-ticker-wrapper">
      <InfiniteMarquee
        items={[<span key={text} className="scroll-text">{text}</span>]}
        speed={28}
        className="metrics-ticker"
      />
    </div>
  );
}
