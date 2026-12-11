import Link from 'next/link';
import { notFound } from 'next/navigation';
import { attractions, describeAttraction, isNearbyLocale, nearbyLabels } from '@/lib/nearby';
import { GuideSection, nearbyLinkClass } from '@/components/NearbyGuide';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Intro from '@/components/Intro';
import BasicInfo from '@/components/BasicInfo';
import HoursSection from '@/components/HoursSection';
import TicketsSection from '@/components/TicketsSection';
import TransportSection from '@/components/TransportSection';
import InfoSection from '@/components/InfoSection';
import RouteSection from '@/components/RouteSection';
import PhotoSpotsSection from '@/components/PhotoSpotsSection';
import Gallery from '@/components/Gallery';
import Reviews from '@/components/Reviews';
import MapEmbed from '@/components/MapEmbed';
import Footer from '@/components/Footer';
import AttractionJsonLd from '@/components/AttractionJsonLd';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isNearbyLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = nearbyLabels(locale);
  const featured = attractions.filter(({ slug }) =>
    ['buskett', 'mdina-gate', 'hagar-qim-mnajdra'].includes(slug)
  );

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Intro />
        <BasicInfo />
        <HoursSection />
        <TicketsSection />
        <TransportSection />
        <InfoSection />
        <RouteSection />
        <PhotoSpotsSection />
        <Gallery />
        <Reviews />
        <MapEmbed />
        <GuideSection title={t.nearbyTrips}>
          <ul className="mb-6 grid gap-4 sm:grid-cols-3">
            {featured.map((place) => {
              const { name, type } = describeAttraction(place, locale);
              return (
                <li key={place.slug} className="rounded-xl border p-4 [border-color:var(--border-color)]">
                  <Link className={nearbyLinkClass} href={`/${locale}/nearby/${place.slug}`}>{name}</Link>
                  <p className="mt-2 text-sm [color:var(--text-muted)]">{place.town} · {type}</p>
                </li>
              );
            })}
          </ul>
          <Link className={nearbyLinkClass} href={`/${locale}/nearby`}>{t.nearby}</Link>
        </GuideSection>
      </main>
      <Footer />
      <AttractionJsonLd locale={locale} />
    </>
  );
}
