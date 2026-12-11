import { routing, type Locale } from '@/i18n/routing';
import records from '@/data/nearby/places.json';
import labels from '@/data/nearby/labels.json';
import operatorNames from '@/data/nearby/operator-names.json';
import en from '@/data/nearby/en.json';
import zh from '@/data/nearby/zh.json';
import mt from '@/data/nearby/mt.json';
import it from '@/data/nearby/it.json';
import es from '@/data/nearby/es.json';
import pl from '@/data/nearby/pl.json';
import de from '@/data/nearby/de.json';
import fr from '@/data/nearby/fr.json';
import nl from '@/data/nearby/nl.json';

type Access = 'outdoor' | 'exterior' | 'worship' | 'heritage' | 'ticketed' | 'boats';

type Attraction = {
  slug: string;
  name: string;
  town: string;
  address: string;
  access: Access;
  source: string;
  official: boolean;
  operator?: string;
  operatorRole?: 'operator' | 'parish' | 'protection' | 'maintenance' | 'residence' | 'restoration' | 'plan' | 'owner' | 'boat';
  operatorSource?: string;
  googleRating?: {
    score: number;
    count: number;
    date: string;
    listing: string;
    cid: string;
  };
  photo?: string;
  mapQuery?: string;
};

const translations: Record<Locale, Record<string, string[]>> = { en, zh, mt, it, es, pl, de, fr, nl };

export const attractions = records as Attraction[];
export const nearbyPaths = ['/nearby', ...attractions.map(({ slug }) => `/nearby/${slug}`)];

export function isNearbyLocale(locale: string): locale is Locale {
  return routing.locales.some((item) => item === locale);
}

export function nearbyLabels(locale: Locale) {
  return labels[locale];
}

export function describeAttraction(place: Attraction, locale: Locale) {
  const [name, type, introduction, route, photoTip, transport] = translations[locale][place.slug];
  const query = encodeURIComponent(place.mapQuery ?? `${place.name}, ${place.town}, Malta`);
  const rating = place.googleRating;
  const operator = place.operator && (locale === 'en'
    ? place.operator
    : (operatorNames[locale] as Record<string, string>)[place.operator]);
  return {
    operator,
    rating: rating && {
      ...rating,
      url: `https://www.google.com/maps?cid=${rating.cid}`,
      scoreText: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(rating.score),
      countText: new Intl.NumberFormat(locale).format(rating.count),
      dateText: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(rating.date)),
    },
    name, type, introduction, route, photoTip, transport,
    map: `https://www.google.com/maps/search/?api=1&query=${query}`,
  };
}
