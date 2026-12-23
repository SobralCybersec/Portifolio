'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export default function DeferredDecorativeImage({
  src,
  sizes,
  className,
  wrapperClassName,
}: {
  src: string;
  sizes: string;
  className: string;
  wrapperClassName: string;
}) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px' },
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={wrapperRef} className={wrapperClassName} aria-hidden="true">
      {visible && (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          loading="lazy"
          sizes={sizes}
          className={className}
        />
      )}
    </span>
  );
}
