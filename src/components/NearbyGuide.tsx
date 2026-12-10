import Image from 'next/image';
import type { ReactNode } from 'react';

export const nearbyLinkClass = 'font-medium underline underline-offset-4 [color:var(--accent)]';

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section-padding even:[background:var(--bg-secondary)]">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display mb-5 text-2xl font-semibold sm:text-3xl">{title}</h2>
        <div className="mb-6 h-0.5 w-12 [background:var(--accent)]" />
        {children}
      </div>
    </section>
  );
}

export function AttractionPhoto({ slug, name, eager = false }: { slug: string; name: string; eager?: boolean }) {
  return (
    <div className="relative aspect-[3/2] overflow-hidden rounded-xl [background:var(--bg-tertiary)]">
      <Image src={`/nearby-images/${slug}.webp`} alt={name} fill priority={eager}
        sizes={eager ? '(max-width: 768px) 100vw, 900px' : '(max-width: 640px) 100vw, 360px'}
        className={eager ? 'object-contain' : 'object-cover'} />
    </div>
  );
}
