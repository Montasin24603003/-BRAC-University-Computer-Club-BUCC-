import { Suspense, lazy, useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })));
const RiversPage = lazy(() => import('./pages/RiversPage').then((m) => ({ default: m.RiversPage })));
const DisasterPage = lazy(() => import('./pages/DisasterPage').then((m) => ({ default: m.DisasterPage })));
const SimulatorPage = lazy(() => import('./pages/SimulatorPage').then((m) => ({ default: m.SimulatorPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const CalendarPage = lazy(() => import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const CropCarePage = lazy(() => import('./pages/CropCarePage').then((m) => ({ default: m.CropCarePage })));
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage })));
const RiceDoctorPage = lazy(() => import('./pages/RiceDoctorPage').then((m) => ({ default: m.RiceDoctorPage })));
const SurveillancePage = lazy(() => import('./pages/SurveillancePage').then((m) => ({ default: m.SurveillancePage })));
const BiotechPage = lazy(() => import('./pages/BiotechPage').then((m) => ({ default: m.BiotechPage })));
const MicrofinancePage = lazy(() => import('./pages/MicrofinancePage').then((m) => ({ default: m.MicrofinancePage })));
const FriendProjectPage = lazy(() => import('./pages/FriendProjectPage').then((m) => ({ default: m.FriendProjectPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-xl px-4 py-32 text-center">
      <p className="text-6xl font-extrabold text-[#F4C430]">404</p>
      <h1 className="mt-3 text-2xl font-bold">{t('Page not found', 'পাতাটি খুঁজে পাওয়া যায়নি')}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {t('The page you are looking for does not exist.', 'আপনি যে পাতাটি খুঁজছেন তা পাওয়া যায়নি।')}
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full bg-[#173e2a] px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
      >
        {t('Back to Home', 'হোমে ফিরে যান')}
      </Link>
    </section>
  );
}

function AppContent() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-[#fbfdf9] text-[#141A17]">
      <ScrollToTop />
      <Navbar />
      <main>
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm font-medium text-slate-500">
              {t('Loading page…', 'পাতা লোড হচ্ছে…')}
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/farm-map" element={<MapPage />} />
            <Route path="/rice-doctor" element={<RiceDoctorPage />} />
            <Route path="/surveillance" element={<SurveillancePage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/crop-care" element={<CropCarePage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/rivers" element={<RiversPage />} />
            <Route path="/alerts" element={<DisasterPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/biotech" element={<BiotechPage />} />
            <Route path="/microfinance" element={<MicrofinancePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/amar-krishi-kendro" element={<FriendProjectPage />} />
            <Route path="/climate-studio" element={<FriendProjectPage />} />
            <Route path="/friend-project" element={<FriendProjectPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={t('Back to top', 'উপরে যান')}
        className="fixed bottom-5 right-5 z-[990] flex h-10 w-10 items-center justify-center rounded-full bg-[#F4C430] text-[#141A17] shadow-lg transition-transform hover:scale-105 hover:bg-[#ffd24d]"
      >
        <ArrowUp className="h-4.5 w-4.5 stroke-[2.5]" />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
