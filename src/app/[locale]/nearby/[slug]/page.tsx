import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AttractionPhoto, GuideSection, nearbyLinkClass } from '@/components/NearbyGuide';
import { attractions, describeAttraction, isNearbyLocale, nearbyLabels } from '@/lib/nearby';
import { BASE_URL, buildAlternates } from '@/lib/seo';
import visitSources from '@/data/nearby/visit-sources.json';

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
  tagline: string;
  hours: string;
  fee: string;
  duration: string;
  mobility: string;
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

const nearbyGroups = [
  ['chapel', 'buskett', 'verdala', 'cart-ruts', 'laferla-cross', 'girgenti', 'st-nicholas'],
  ['st-pauls-catacombs', 'st-agathas-catacombs', 'domvs-romana', 'wignacourt-museum', 'rabat-basilica', 'mdina-gate', 'mdina-cathedral', 'natural-history-museum', 'palazzo-falson', 'carmelite-priory', 'greek-gate'],
  ['chadwick-lakes', 'victoria-lines', 'fomm-ir-rih', 'skorba', 'ta-hagrat'],
  ['gnejna-bay', 'ghajn-tuffieha-bay', 'golden-bay', 'ghajn-tuffieha-tower', 'lippija-tower', 'roman-baths'],
  ['mosta-rotunda', 'san-anton-gardens', 'ta-qali-park', 'aviation-museum', 'ta-bistra'],
  ['hagar-qim-mnajdra', 'blue-grotto', 'ghar-lapsi'],
];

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
  const visitSource = (visitSources as Record<string, string>)[place.slug];
  const hoursSource = visitSource?.startsWith('https://heritagemalta.mt/')
    ? 'https://heritagemalta.mt/opening-hours/'
    : visitSource;
  const localGroup = nearbyGroups.find((group) => group.includes(place.slug)) ?? [];
  const related = attractions
    .filter((item) => item.slug !== place.slug && (item.town === place.town || localGroup.includes(item.slug)))
    .sort((a, b) => Number(b.town === place.town) - Number(a.town === place.town))
    .slice(0, 4);
  const steps = [...new Intl.Segmenter(locale, { granularity: 'sentence' }).segment(guide.route)]
    .map(({ segment }) => segment.trim());
  const faq = [
    [t.when, article.hours], [t.ticket, article.fee],
    [t.how, article.accessNote], [t.where, guide.photoTip],
    [t.stayTitle, t.stay], [t.durationQuestion, article.duration],
    [t.mobilityQuestion, article.mobility], [article.question, article.answer],
  ];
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
            <p className="mb-3 max-w-2xl text-lg">{article.tagline}</p>
            {guide.rating && (
              <p className="mb-3 font-semibold">
                <a className={nearbyLinkClass} href={guide.rating.url}>{t.googleMaps}</a>
                {' · '}{guide.rating.scoreText}/5 · {guide.rating.countText} {t.reviewCount}
              </p>
            )}
            <p className="mb-3 max-w-2xl">{article.hours}</p>
            <a className={nearbyLinkClass} href={guide.map}>{t.map} · {guide.name}</a>
            {place.photo && (
              <figure className="mt-7 max-w-4xl">
                <AttractionPhoto slug={place.slug} name={guide.name} eager />
                <figcaption className="mt-2 text-sm"><a className={nearbyLinkClass} href={place.photo}>{t.photoSource}</a></figcaption>
              </figure>
            )}
          </div>
        </section>

        <GuideSection title={t.exploreVisit}>
          <p className="max-w-3xl">{guide.introduction}</p>
          <h3 className="mt-6 font-semibold">{t.planVisit}</h3>
          <p className="mt-2"><strong>{t.visitDuration}</strong>{' · '}{article.duration}</p>
          <p className="mt-2 max-w-3xl">{article.walkNote}</p>

          <h3 className="mt-6 font-semibold">{t.highlights}</h3>
          <p className="mt-2 max-w-3xl">{article.observation}</p>

          <h3 className="mt-6 font-semibold">{t.aboutAttraction}</h3>
          {guide.operator && (
            <dl className="mt-2">
              <dt className="font-semibold">{t[place.operatorRole ?? 'operator']}</dt>
              <dd><a className={nearbyLinkClass} href={place.operatorSource ?? place.source}>{guide.operator}</a></dd>
            </dl>
          )}
        </GuideSection>

        <GuideSection title={t.basic}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div><dt className="font-semibold">{t.place}</dt><dd>{address}</dd></div>
            <div><dt className="font-semibold">{t.type}</dt><dd>{guide.type}</dd></div>
            <div><dt className="font-semibold">{t.visitDuration}</dt><dd>{article.duration}</dd></div>
            <div><dt className="font-semibold">{t.mobility}</dt><dd>{article.mobility}</dd></div>
          </dl>
          <a className={`mt-5 inline-block ${nearbyLinkClass}`} href={place.source}>{place.official ? t.source : guide.name}</a>
        </GuideSection>
        <GuideSection title={t.hours}>
          <p>{article.hours}</p>
          {hoursSource && <a className={nearbyLinkClass} href={hoursSource}>{t.visitInformation}</a>}
        </GuideSection>
        <GuideSection title={t.admission}>
          <p>{article.fee}</p>
          {visitSource && <a className={nearbyLinkClass} href={visitSource}>{t.visitInformation}</a>}
        </GuideSection>

        <GuideSection title={t.transport}>
          <p>{guide.transport}</p>
          <p className="my-3">{article.accessNote}</p>
          <a className={nearbyLinkClass} href="https://www.publictransport.com.mt/latest-service-updates/">{t.bus}</a>
        </GuideSection>

        <GuideSection title={t.discoverVisit}>
          <p>{article.history}</p>
        </GuideSection>
        <GuideSection title={t.route}>
          <ol className="list-decimal space-y-2 pl-6">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </GuideSection>
        <GuideSection title={t.notices}>
          <p>{article.mobility}</p>
          <p className="mt-3">{t.noticesText}</p>
        </GuideSection>
        <GuideSection title={t.photo}>
          <p>{guide.photoTip}</p>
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
