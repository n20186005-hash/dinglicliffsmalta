import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AttractionPhoto, nearbyLinkClass } from '@/components/NearbyGuide';
import { attractions, describeAttraction, isNearbyLocale, nearbyLabels } from '@/lib/nearby';
import { buildAlternates } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isNearbyLocale(locale)) notFound();
  const t = nearbyLabels(locale);
  const alternates = buildAlternates('/nearby', locale);
  return {
    title: `${t.nearby} | Dingli Cliffs`,
    description: t.intro,
    alternates,
    openGraph: { title: t.heading, description: t.intro, url: alternates.canonical },
  };
}

export default async function NearbyPage({ params }: Props) {
  const { locale } = await params;
  if (!isNearbyLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = nearbyLabels(locale);
  return (
    <>
      <Header solid />
      <main className="section-padding mt-16">
        <div className="mx-auto max-w-5xl">
          <Link className={nearbyLinkClass} href={`/${locale}`}>Dingli Cliffs</Link>
          <h1 className="font-display my-5 text-4xl font-semibold sm:text-5xl">{t.heading}</h1>
          <p className="mb-10 max-w-2xl [color:var(--text-muted)]">{t.intro}</p>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {attractions.map((place) => {
              const { name, type } = describeAttraction(place, locale);
              return (
                <li key={place.slug} className="rounded-xl border [background:var(--card-bg)] [border-color:var(--border-color)]">
                  <Link className="block p-4" href={`/${locale}/nearby/${place.slug}`}>
                    {place.photo && <AttractionPhoto slug={place.slug} name={name} />}
                    <h2 className="mt-4 text-xl font-semibold">{name}</h2>
                    <p className="mt-2 text-sm [color:var(--text-muted)]">{place.town} · {type}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
