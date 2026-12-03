import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  crumb: string;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, image, crumb, children }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0e1912]/90 via-[#0e1912]/70 to-[#0e1912]/40" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
          <Link to="/" className="hover:text-white">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#F4C430]">{crumb}</span>
        </div>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-widest text-[#F4C430]">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200">{subtitle}</p>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
