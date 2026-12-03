import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin } from 'lucide-react';
import { NAV_LINKS } from './Navbar';

export function Footer() {
  return (
    <footer className="bg-[#0F172A] py-12 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#F4C430] text-[#141A17]">
                <Sprout className="h-4 w-4 stroke-[2.3]" />
              </div>
              <span className="text-sm font-extrabold text-white">KrishokBondhu AI <span className="text-lime-300">· কৃষক বন্ধু</span></span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              A friendly farm companion for crop planning, field weather, river updates and practical growing guidance across Bangladesh.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Explore</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-[#F4C430]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Emergency Lines</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>Disaster Early Warning: <strong className="text-slate-200">1090</strong></li>
              <li>Krishi Call Center: <strong className="text-slate-200">16123</strong></li>
              <li>National Emergency: <strong className="text-slate-200">999</strong></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Contact</p>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#F4C430]" /> Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#F4C430]" />
                <Link to="/contact" className="hover:text-[#F4C430]">Send us a message</Link>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#F4C430]" /> Farm advice: 16123
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-[11px] text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} KrishokBondhu AI · কৃষক বন্ধু AI</p>
          <div className="flex gap-4">
            <Link to="/contact" className="hover:text-slate-300">Privacy</Link>
            <Link to="/contact" className="hover:text-slate-300">Terms</Link>
            <Link to="/contact" className="hover:text-slate-300">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
