import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AttractionPhoto, GuideSection, nearbyLinkClass } from '@/components/NearbyGuide';
import { attractions, describeAttraction, isNearbyLocale, nearbyLabels } from '@/lib/nearby';
import { BASE_URL, buildAlternates } from '@/lib/seo';

import enEditorial from '@/data/nearby/en-editorial.json';
import zhEditorial from '@/data/nearby/zh-editorial.json';
import mtEditorial from '@/data/nearby/mt-editorial.json';
import itEditorial from '@/data/nearby/it-editorial.json';
import esEditorial from '@/data/nearby/es-editorial.json';
import plEditorial from '@/data/nearby/pl-editorial.json';
import deEditorial from '@/data/nearby/de-editorial.json';
import frEditorial from '@/data/nearby/fr-editorial.json';
import nlEditorial from '@/data/nearby/nl-editorial.json';

type Editorial = {
  history: string;
  accessNote: string;
  walkNote: string;
  observation: string;
  question: string;
  answer: string;
};

const editorial: Record<string, Record<string, Editorial>> = {
  en: enEditorial, zh: zhEditorial, mt: mtEditorial, it: itEditorial,
  es: esEditorial, pl: plEditorial, de: deEditorial, fr: frEditorial, nl: nlEditorial,
};

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return attractions.map(({ slug }) => ({ slug }));
}

async function getGuide(params: Props['params']) {
  const { locale, slug } = await params;
  const place = attractions.find((item) => item.slug === slug);
  if (!isNearbyLocale(locale) || !place) notFound();
  return { locale, place, guide: describeAttraction(place, locale), t: nearbyLabels(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, place, guide } = await getGuide(params);
  const title = `${guide.name} | ${place.town} · Dingli Cliffs`;
  const alternates = buildAlternates(`/nearby/${place.slug}`, locale);
  return {
    title,
    description: guide.introduction,
    alternates,
    openGraph: {
      title, description: guide.introduction, url: alternates.canonical,
      images: place.photo ? [`/nearby-images/${place.slug}.webp`] : undefined,
    },
  };
}

export default async function AttractionPage({ params }: Props) {
  const { locale, place, guide, t } = await getGuide(params);
  setRequestLocale(locale);
  const address = [place.address, place.address === place.town ? null : place.town, 'Malta'].filter(Boolean).join(', ');
  const article = editorial[locale][place.slug];
  const hours = t[`${place.access}Hours`];
  const fee = t[`${place.access}Fee`];
  const related = attractions.filter((item) => item.slug !== place.slug && item.town === place.town).slice(0, 3);
  const steps = [...new Intl.Segmenter(locale, { granularity: 'sentence' }).segment(guide.route)]
    .map(({ segment }) => segment.trim());
  const faq = [[t.when, hours], [t.ticket, fee], [t.how, guide.transport], [t.where, guide.photoTip], [t.stayTitle, t.stay], [article.question, article.answer]];
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: guide.name,
    description: guide.introduction,
    url: buildAlternates(`/nearby/${place.slug}`, locale).canonical,
    image: place.photo ? `${BASE_URL}/nearby-images/${place.slug}.webp` : undefined,
    hasMap: guide.map,
    address: { '@type': 'PostalAddress', streetAddress: place.address, addressLocality: place.town, addressCountry: 'MT' },
  };

  return (
    <>
      <Header solid />
      <main className="mt-16">
        <section className="section-padding">
          <div className="mx-auto max-w-5xl">
            <nav className="mb-6 flex flex-wrap gap-3">
              <Link className={nearbyLinkClass} href={`/${locale}`}>Dingli Cliffs</Link>
              <span aria-hidden="true">/</span>
              <Link className={nearbyLinkClass} href={`/${locale}/nearby`}>{t.nearby}</Link>
            </nav>
            <p className="[color:var(--text-muted)]">{guide.type} · {place.town}</p>
            <h1 className="font-display my-4 text-4xl font-semibold sm:text-5xl">{guide.name}</h1>
            <p className="mb-3 max-w-2xl text-lg">{guide.introduction}</p>
            <p className="mb-3 max-w-2xl">{hours}</p>
            <a className={nearbyLinkClass} href={guide.map}>{t.map} · {guide.name}</a>
            {place.photo && (
              <figure className="mt-7 max-w-4xl">
                <AttractionPhoto slug={place.slug} name={guide.name} eager />
                <figcaption className="mt-2 text-sm"><a className={nearbyLinkClass} href={place.photo}>{t.photoSource}</a></figcaption>
              </figure>
            )}
          </div>
        </section>

        <GuideSection title={t.aboutAttraction}>
          {guide.operator && (
            <dl className="mb-4">
              <dt className="font-semibold">{t[place.operatorRole ?? 'operator']}</dt>
              <dd><a className={nearbyLinkClass} href={place.operatorSource ?? place.source}>{guide.operator}</a></dd>
            </dl>
          )}
          <p className="max-w-3xl">{article.history}</p>
        </GuideSection>

        <GuideSection title={t.basic}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div><dt className="font-semibold">{t.place}</dt><dd>{address}</dd></div>
            <div><dt className="font-semibold">{t.type}</dt><dd>{guide.type}</dd></div>
          </dl>
          <div className="mt-6 space-y-4">
            <div><h3 className="font-semibold">{t.hours}</h3><p>{hours}</p></div>
            <div><h3 className="font-semibold">{t.admission}</h3><p>{fee}</p></div>
            <a className={nearbyLinkClass} href={place.source}>{place.official ? t.source : guide.name}</a>
          </div>
        </GuideSection>

        <GuideSection title={t.transport}>
          <p>{guide.transport}</p>
          <p className="my-3">{article.accessNote}</p>
          <a className={nearbyLinkClass} href="https://www.publictransport.com.mt/latest-service-updates/">{t.bus}</a>
        </GuideSection>

        <GuideSection title={t.route}>
          <ol className="list-decimal space-y-2 pl-6">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <p className="mt-4">{article.walkNote}</p>
          <h3 className="mt-5 font-semibold">{t.notices}</h3><p>{t.noticesText}</p>
        </GuideSection>
        <GuideSection title={t.photo}>
          <p>{guide.photoTip}</p>
          <h3 className="mt-5 font-semibold">{t.observation}</h3>
          <p>{article.observation}</p>
        </GuideSection>
        <GuideSection title={t.stayTitle}><p>{t.stay}</p></GuideSection>
        <GuideSection title={t.reviews}>
          <p>{t.reviewsTip}</p>
          {guide.rating ? (
            <div className="mt-3 space-y-1">
              <p className="font-semibold">{guide.rating.scoreText}/5 · {guide.rating.countText} {t.reviewCount}</p>
              <p>
                <a className={nearbyLinkClass} href={guide.rating.url}>{t.googleMaps} · {guide.rating.listing}</a>
              </p>
              <p className="text-sm [color:var(--text-muted)]">
                {t.ratingDate} <time dateTime={guide.rating.date}>{guide.rating.dateText}</time>
              </p>
            </div>
          ) : (
            <a className={nearbyLinkClass} href={guide.map}>{t.rating}</a>
          )}
        </GuideSection>
        <GuideSection title={t.faq}>
          <div className="space-y-4">
            {faq.map(([question, answer]) => (
              <details key={question}><summary className="cursor-pointer font-medium">{question}</summary><p className="mt-2">{answer}</p></details>
            ))}
          </div>
        </GuideSection>
        <GuideSection title={t.directions}>
          <p className="mb-2">{address}</p>
          <a className={nearbyLinkClass} href={guide.map}>{t.map} · {guide.name}</a>
        </GuideSection>
        <GuideSection title={t.more}>
          <ul className="space-y-2">
            {related.map((item) => (
              <li key={item.slug}><Link className={nearbyLinkClass} href={`/${locale}/nearby/${item.slug}`}>{describeAttraction(item, locale).name}</Link></li>
            ))}
            <li><Link className={nearbyLinkClass} href={`/${locale}/nearby`}>{t.nearby}</Link></li>
          </ul>
        </GuideSection>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    </>
  );
}
