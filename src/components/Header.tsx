import { Languages, Wrench } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';

export function Header() {
  const { t, toggleLocale } = useLocale();

  return (
    <header className="bg-brand-navy text-white shadow-sm border-b border-white/10">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 md:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-orange text-white shadow-sm"
            aria-hidden="true"
          >
            <Wrench className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-lg font-bold tracking-tight">{t.appName}</span>
              <span className="hidden sm:inline-block rounded bg-white/10 px-2 py-0.5 text-xs font-medium text-orange-300">
                SALIS AUTO
              </span>
            </div>
            <p className="truncate text-xs text-slate-300 sm:text-sm">{t.appSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleLocale}
          aria-label={t.languageSwitchAria}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.languageSwitchLabel}</span>
        </button>
      </div>
    </header>
  );
}
