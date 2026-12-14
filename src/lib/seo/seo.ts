import type { Metadata } from 'next';

const defaultSiteUrl = 'https://portifolio-sobralcybersecs-projects.vercel.app';
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const loopbackUrl = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/]|$)/i;
const localUrlOnVercel = process.env.VERCEL === '1' && loopbackUrl.test(configuredSiteUrl ?? '');

export const SITE_URL = (localUrlOnVercel ? defaultSiteUrl : configuredSiteUrl || defaultSiteUrl).replace(/\/$/, '');
export const SITE_NAME = 'Matheus Sobral | SobralCybersec';
export const OG_IMAGE = '/images/og-default.png';

export const PERSON_JSONLD = {
  '@type': 'Person',
  name: 'Matheus Sobral',
  alternateName: ['SobralCybersec', 'M.S', 'Matheus S.'],
  description: 'Full-stack development and data at the SICLO ERP, plus independent Java projects with over 1.2 million downloads. Computer Science at Estácio (UNESA) and Cybersecurity at FIAP.',
  jobTitle: 'Full-Stack Development & Data Intern',
  worksFor: { '@type': 'Organization', name: 'SH Formas e Andaimes' },
  url: SITE_URL,
  image: `${SITE_URL}/images/og-default.png`,
  nationality: { '@type': 'Country', name: 'Brazil' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'UNESA — Universidade Estácio de Sá', department: 'Computer Science' },
    { '@type': 'CollegeOrUniversity', name: 'FIAP', department: 'Cybersecurity' },
  ],
  knowsAbout: [
    'Cybersecurity',
    'Full-Stack Development',
    'C#',
    'ASP.NET MVC',
    'SQL Server',
    'Power BI',
    'Java',
    'Spring Boot',
    'Rust',
    'Next.js',
    'React',
    'TypeScript',
    'AWS',
    'Redis',
    'Penetration Testing',
    'OWASP',
    'REST APIs',
    'Clean Architecture',
  ],
  knowsLanguage: ['pt', 'en', 'es'],
  sameAs: ['https://github.com/SobralCybersec', 'https://br.linkedin.com/in/matheusdecyber'],
};

export const OPEN_GRAPH_LOCALES: Record<string, string> = {
  en: 'en_US',
  pt: 'pt_BR',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  ja: 'ja_JP',
  zh: 'zh_CN',
};

export function createPageMetadata(
  locale: string,
  page: string,
  title: string,
  description: string,
): Metadata {
  const url = `/${locale}/${page}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OPEN_GRAPH_LOCALES[locale] || locale,
      url,
      title,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
  };
}
