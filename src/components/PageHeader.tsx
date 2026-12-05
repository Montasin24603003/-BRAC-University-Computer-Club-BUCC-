import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  crumb: string;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, image, crumb, children }: PageHeaderProps) {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden border-b border-emerald-950/10">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b2217]/92 via-[#0e291c]/78 to-[#0e291c]/48" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-100/80">
          <Link to="/" className="transition hover:text-white">
            {t('Home', 'হোম')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-70" />
          <span className="font-semibold text-[#F4C430]">{crumb}</span>
        </div>
        <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-lime-300">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/85 sm:text-[15px]">{subtitle}</p>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
