import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Menu, 
  X, 
  ExternalLink, 
  FileDown,
  FileText, 
  LayoutDashboard,
  Home,
  Newspaper,
  Calendar,
  GraduationCap,
  Award,
  Users,
  PhoneCall,
  Info,
  Sun,
  Moon,
  BadgeCheck
} from 'lucide-react';
import { getNavigationItems, getSettings, getInitialSettingsSnapshot } from '../../lib/db';
import { INITIAL_NAVIGATION } from '../../lib/mockData';
import { NavigationItem, SiteSetting } from '../../types';
import { useAuth } from '../../lib/auth';
import type { PublicThemeMode } from './PublicLayout';

interface NavbarProps {
  themeMode?: PublicThemeMode;
  onToggleTheme?: () => void;
}

const NAV_ICONS: Record<string, React.ReactNode> = {
  '/': <Home className="w-4 h-4" />,
  '/about': <Info className="w-4 h-4" />,
  '/news': <Newspaper className="w-4 h-4" />,
  '/events': <Calendar className="w-4 h-4" />,
  '/courses': <GraduationCap className="w-4 h-4" />,
  '/opportunities': <Award className="w-4 h-4" />,
  '/documents': <FileText className="w-4 h-4" />,
  '/membership': <FileText className="w-4 h-4" />,
  '/contact': <PhoneCall className="w-4 h-4" />,
};

export const Navbar: React.FC<NavbarProps> = ({ themeMode = 'dark', onToggleTheme }) => {
  const isLight = themeMode === 'light';
  const [navItems, setNavItems] = useState<NavigationItem[]>(() =>
    INITIAL_NAVIGATION.filter((item) => item.is_active && item.path !== '/opportunities')
  );
  const [settings, setSettings] = useState<Record<string, SiteSetting>>(() => getInitialSettingsSnapshot());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    async function loadNavData() {
      try {
        const [items, setts] = await Promise.all([
          getNavigationItems(),
          getSettings(),
        ]);
        setNavItems(items);
        setSettings(setts);
      } catch (err) {
        console.error('Error loading navigation data:', err);
      }
    }
    loadNavData();

    const handleUpdate = () => {
      loadNavData();
    };
    window.addEventListener('ifps_content_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('ifps_content_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 15;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const siteName = settings['site_name']?.value_ar || 'جمعية أطباء الأسرة العراقية';
  const siteNameEn = settings['site_name']?.value_en || 'Iraqi Family Physicians Society';
  const logoUrl = settings['official_logo_url']?.value_ar || '/fps.png';

  const renderComingSoonItem = (mobile = false) => (
    <div
      key="society-id-coming-soon"
      aria-disabled="true"
      className={
        mobile
          ? `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold cursor-not-allowed opacity-75 ${
              isLight ? 'text-slate-500 bg-slate-100/60' : 'text-slate-300 bg-white/5'
            }`
          : `inline-flex items-center gap-1 px-2 xl:px-2.5 py-2 text-xs xl:text-[13px] font-semibold whitespace-nowrap border border-transparent rounded-xl cursor-not-allowed opacity-80 select-none shrink-0 ${
              isLight ? 'text-slate-500' : 'text-slate-300'
            }`
      }
      title="قريباً — هوية الجمعية الرقمية"
    >
      <div className={mobile ? 'flex items-center gap-3' : 'flex items-center gap-1.5'}>
        {mobile && (
          <span className={isLight ? 'text-slate-400' : 'text-teal-300/70'}>
            <BadgeCheck className="w-4 h-4" />
          </span>
        )}
        <span>هوية الجمعية</span>
      </div>
      <span
        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
          isLight
            ? 'bg-amber-100 text-amber-800 border-amber-300'
            : 'bg-amber-400/15 text-amber-300 border-amber-400/35'
        }`}
      >
        قريباً
      </span>
    </div>
  );

  return (
    <header className="sticky top-0 pt-0 sm:pt-3 z-50 sm:px-4 lg:px-6">
      <div
        className={`max-w-7xl mx-auto transition-shadow duration-300 sm:rounded-3xl border-b sm:border ${
          isScrolled || isMobileMenuOpen
            ? 'liquid-glass-nav shadow-2xl border-white/25'
            : 'liquid-glass-nav border-white/18'
        }`}
      >
        <div className="px-3 sm:px-5 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            
            {/* Official Brand / Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-teal-400 rounded-2xl p-1 -m-1 shrink-0"
              aria-label={`الرئيسية - ${siteName}`}
            >
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <img 
                  src={logoUrl} 
                  alt={siteName} 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className={`font-extrabold text-sm sm:text-[15px] leading-tight tracking-tight whitespace-nowrap ${isLight ? 'text-navy-900' : 'text-white'}`}>
                  {siteName}
                </span>
                <span className={`text-[10px] font-sans tracking-wide font-medium whitespace-nowrap ${isLight ? 'text-medical-700' : 'text-teal-200/85'}`}>
                  {siteNameEn}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="القائمة الرئيسية">
              {navItems
                .filter((item) => item.path !== '/courses')
                .map((item) => {
                const isActive = location.pathname === item.path || 
                  (item.path !== '/' && location.pathname.startsWith(item.path));
                
                return (
                  <React.Fragment key={item.id}>
                    {item.is_external ? (
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-xs xl:text-[13px] font-semibold whitespace-nowrap border border-transparent rounded-xl transition-colors ${
                          isLight
                            ? 'text-slate-700 hover:text-navy-900 hover:bg-navy-900/5'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <span>{item.label_ar}</span>
                        <ExternalLink className={`w-3 h-3 ${isLight ? 'text-medical-600' : 'text-teal-300'}`} />
                      </a>
                    ) : (
                      <Link
                        to={item.path}
                        className={`px-2.5 xl:px-3 py-2 text-xs xl:text-[13px] font-semibold whitespace-nowrap border rounded-xl transition-colors ${
                          isActive 
                            ? isLight
                              ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                              : 'bg-teal-400/20 text-teal-200 border-teal-300/35 shadow-sm'
                            : isLight
                              ? 'text-slate-700 border-transparent hover:text-navy-900 hover:bg-navy-900/5'
                              : 'text-slate-200 border-transparent hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {item.label_ar}
                      </Link>
                    )}
                    {item.path === '/news' && renderComingSoonItem(false)}
                  </React.Fragment>
                );
              })}
            </nav>

            {/* Header Actions (Desktop) */}
            <div className="hidden lg:flex items-center gap-2">
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isLight
                      ? 'text-navy-900 bg-white/75 hover:bg-white border-slate-200/80 shadow-xs'
                      : 'text-amber-300 bg-white/10 hover:bg-white/20 border-white/20'
                  }`}
                  aria-label={isLight ? 'تفعيل الوضع الليلي' : 'تفعيل الوضع النهاري'}
                  title={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع النهاري'}
                >
                  {isLight ? <Moon className="w-4 h-4 text-navy-800" /> : <Sun className="w-4 h-4 text-amber-300" />}
                </button>
              )}

              {user && (
                <Link 
                  to="/admin/dashboard" 
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    isLight
                      ? 'text-navy-900 bg-slate-100 hover:bg-slate-200 border-slate-200'
                      : 'text-white bg-white/12 hover:bg-white/20 border-white/20'
                  }`}
                >
                  <LayoutDashboard className={`w-3.5 h-3.5 ${isLight ? 'text-medical-600' : 'text-teal-300'}`} />
                  <span>لوحة الإدارة</span>
                </Link>
              )}
            </div>

            {/* Mobile Controls (Theme Toggle + Menu Button) */}
            <div className="flex items-center gap-2 lg:hidden">
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`p-2.5 rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400 ${
                    isLight
                      ? 'text-navy-900 bg-white/75 hover:bg-white border-slate-200/80'
                      : 'text-amber-300 hover:text-amber-200 hover:bg-white/12 border-white/15'
                  }`}
                  aria-label={isLight ? 'تفعيل الوضع الليلي' : 'تفعيل الوضع النهاري'}
                  title={isLight ? 'الوضع الليلي' : 'الوضع النهاري'}
                >
                  {isLight ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
              )}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`p-2.5 rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400 ${
                  isLight
                    ? 'text-navy-900 hover:bg-navy-900/5 border-slate-200/80'
                    : 'text-slate-100 hover:text-white hover:bg-white/12 border-white/15'
                }`}
                aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-white/15 max-h-[calc(100dvh-75px)] overflow-y-auto px-4 py-5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-teal-200/80 uppercase tracking-wider px-3 mb-1">
                أقسام الموقع
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {navItems
                  .filter((item) => item.path !== '/courses')
                  .map((item) => {
                  const isActive = location.pathname === item.path || 
                    (item.path !== '/' && location.pathname.startsWith(item.path));
                  const icon = NAV_ICONS[item.path] || <Users className="w-4 h-4" />;

                  return (
                    <React.Fragment key={item.id}>
                      {item.is_external ? (
                        <a
                          href={item.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-colors border border-transparent ${
                            isLight
                              ? 'text-slate-700 hover:bg-navy-900/5'
                              : 'text-slate-100 hover:bg-white/10 hover:border-white/15'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={isLight ? 'text-medical-600' : 'text-teal-300'}>{icon}</span>
                            <span>{item.label_ar}</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-slate-300" />
                        </a>
                      ) : (
                        <Link
                          to={item.path}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                            isActive 
                              ? isLight
                                ? 'bg-navy-900 text-white shadow-sm'
                                : 'bg-teal-400/20 text-teal-200 border border-teal-300/35 shadow-sm'
                              : isLight
                                ? 'text-slate-700 hover:bg-navy-900/5'
                                : 'text-slate-100 hover:bg-white/10'
                          }`}
                        >
                          <span className={isActive ? 'text-teal-300' : isLight ? 'text-slate-500' : 'text-slate-300'}>
                            {icon}
                          </span>
                          <span>{item.label_ar}</span>
                        </Link>
                      )}
                      {item.path === '/news' && renderComingSoonItem(true)}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Mobile Footer CTAs */}
            <div className="pt-5 border-t border-white/15 mt-6">
              <div className="flex items-center justify-between text-xs text-slate-300 px-2">
                <a href="mailto:info@iraqifps.org" className="hover:text-white font-sans">
                  info@iraqifps.org
                </a>
                {user && (
                  <Link 
                    to="/admin/dashboard" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-teal-300 font-bold hover:underline"
                  >
                    لوحة الإدارة
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
