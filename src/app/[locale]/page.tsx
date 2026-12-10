import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isNearbyLocale, nearbyLabels } from '@/lib/nearby';
import { nearbyLinkClass } from '@/components/NearbyGuide';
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
        <div className="section-padding [background:var(--bg-secondary)]">
          <div className="mx-auto max-w-5xl">
            <Link className={nearbyLinkClass} href={`/${locale}/nearby`}>{nearbyLabels(locale).nearby}</Link>
          </div>
        </div>
      </main>
      <Footer />
      <AttractionJsonLd locale={locale} />
    </>
  );
}
