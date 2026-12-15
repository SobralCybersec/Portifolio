import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/config/routing';

const projects = [
  { id: 'hireMeOps', name: 'HireMeOps', repo: 'HireMeOps', stack: 'Rust · Tauri · React · SQLite' },
  { id: 'rustProxyHub', name: 'RustProxyHub', repo: 'RustProxyHub', stack: 'Rust · TypeScript · SSE' },
  { id: 'crmRiskManager', name: 'CRM Risk Manager', repo: 'CRMRiskManager', stack: 'Spring Boot · FastAPI · React · PostgreSQL' },
  { id: 'portfolio', name: 'Shadow Monarch Portfolio', repo: 'Portifolio', stack: 'Next.js · TypeScript · MDX' },
  { id: 'urlShortener', name: 'Jujutsu Kaisen URL Shortener', repo: 'JujutsuKaisenShorten', stack: 'Go · Next.js · Redis · Cassandra' },
  { id: 'qrGenerator', name: 'AWS QR Code Generator', repo: 'AWS-QrCodeGenerator', stack: 'Java · Spring Boot · AWS S3 · Docker' },
] as const;

const headingClass = 'font-[var(--font-solo-heading)] text-3xl font-bold uppercase tracking-[0.08em] text-[var(--text-primary)] md:text-5xl';
const accentTextClass = 'text-[var(--theme-primary)] [.light_&]:text-[var(--theme-accent)]';

export default function CareerHighlights() {
  const t = useTranslations('about');

  const roles = [
    {
      title: t('career.sh.title'),
      company: 'SH Formas e Andaimes',
      period: t('career.sh.period'),
      start: '2026-09',
      highlights: [t('career.sh.erp'), t('career.sh.checks'), t('career.sh.data')],
    },
    {
      title: t('career.java.title'),
      company: 'SobralCybersec',
      period: t('career.java.period'),
      start: '2023-12',
      highlights: [t('career.java.reach'), t('career.java.engineering'), t('career.java.collaboration')],
      project: { name: 'Jujutsu Kaisen Ultimate', url: 'https://www.curseforge.com/minecraft/mc-mods/jjku' },
    },
  ];

  return (
    <section id="experience" aria-labelledby="experience-title" className="mb-20 scroll-mt-28">
      <h2 id="experience-title" className={headingClass}>{t('career.title')}</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <article key={role.start} className="border border-[var(--border)] border-t-[var(--theme-primary)] bg-[var(--bg-card)] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 text-sm">
              <p className={`font-semibold ${accentTextClass}`}>{role.company}</p>
              <time dateTime={role.start} className="text-[var(--text-muted)]">{role.period}</time>
            </div>
            <h3 className="mt-3 text-xl font-bold text-[var(--text-primary)]">{role.title}</h3>
            <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-[var(--text-muted)] marker:text-[var(--theme-primary)]">
              {role.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
            </ul>
            {role.project && (
              <a href={role.project.url} className={`mt-4 inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline ${accentTextClass}`}>
                {role.project.name} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </article>
        ))}
      </div>

      <section id="selected-projects" aria-labelledby="selected-projects-title" className="mt-16 scroll-mt-28">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h3 id="selected-projects-title" className={headingClass}>{t('selectedProjects.title')}</h3>
          <Link href="/projects" className={`inline-flex items-center gap-2 text-sm font-semibold hover:underline ${accentTextClass}`}>
            {t('selectedProjects.viewAll')} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(({ id, name, repo, stack }) => (
            <article key={id} className="flex flex-col border border-[var(--border)] bg-[var(--bg-card)] p-5">
              <h4 id={`${id}-title`} className="text-xl font-bold text-[var(--text-primary)]">{name}</h4>
              <p className="mt-3 leading-relaxed text-[var(--text-muted)]">{t(`selectedProjects.${id}`)}</p>
              <p className="mb-4 mt-3 font-mono text-xs leading-relaxed text-[var(--text-muted)]">{stack}</p>
              <a href={`https://github.com/SobralCybersec/${repo}`} aria-labelledby={`${id}-code ${id}-title`} className={`mt-auto inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline ${accentTextClass}`}>
                <span id={`${id}-code`}>{t('selectedProjects.viewCode')}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
