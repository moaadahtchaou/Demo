import { type PropsWithChildren, useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import audit from '../utils/audit';
import { announceToScreenReader, trapFocus, isNavigationKey, handleArrowNavigation } from '../utils/accessibility';
import Icon from '../components/ui/Icon';

export default function AppLayout({ children }: PropsWithChildren) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentNavIndex, setCurrentNavIndex] = useState(0);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const skipLinkRef = useRef<HTMLAnchorElement>(null);

  // Announce route changes to screen readers
  useEffect(() => {
    const routeNames: Record<string, string> = {
      '/dashboard': t('nav_dashboard'),
      '/meetings': t('nav_meetings'),
      '/invitations': t('nav_invitations'),
      '/agenda': t('nav_agenda'),
      '/documents': t('nav_documents'),
      '/minutes': t('nav_minutes'),
      '/decisions': t('nav_decisions'),
      '/archive': t('nav_archive'),
    };
    
    const currentRoute = routeNames[location.pathname];
    if (currentRoute) {
      announceToScreenReader(t('navigated_to', { page: currentRoute }));
    }
  }, [location.pathname, t]);

  // Handle mobile menu focus trap
  useEffect(() => {
    if (isMobileMenuOpen && mobileMenuRef.current) {
      const cleanup = trapFocus(mobileMenuRef.current);
      return cleanup;
    }
  }, [isMobileMenuOpen]);

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  const toggleLang = () => {
    const next = i18n.language === 'ar' ? 'fr' : 'ar';
    i18n.changeLanguage(next);
    audit.record('i18n.toggle', { to: next });
  };

  const toggleMobileMenu = () => {
    const newState = !isMobileMenuOpen;
    setIsMobileMenuOpen(newState);
    
    // Announce state change to screen readers
    announceToScreenReader(
      newState ? t('mobile_menu_opened') : t('mobile_menu_closed')
    );
  };

  // Handle keyboard navigation for sidebar
  const handleSidebarKeyDown = (event: React.KeyboardEvent) => {
    if (sidebarRef.current && isNavigationKey(event.key)) {
      const navLinks = Array.from(
        sidebarRef.current.querySelectorAll('a[role="menuitem"]')
      ) as HTMLElement[];
      
      const newIndex = handleArrowNavigation(event.nativeEvent, navLinks, currentNavIndex);
      setCurrentNavIndex(newIndex);
    }
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
      isActive 
        ? 'bg-primary-500 text-white shadow-sm' 
        : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
    }`;

  const mobileNavItemClass = ({ isActive }: { isActive: boolean }) =>
    `block px-3 py-2.5 text-base font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
      isActive 
        ? 'bg-primary-500 text-white' 
        : 'text-neutral-700 hover:bg-neutral-100'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">
      {/* Skip to content link for accessibility */}
      <a 
        ref={skipLinkRef}
        href="#main" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:border focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:text-primary-600 focus:font-medium"
        onFocus={() => announceToScreenReader(t('skip_link_focused'))}
      >
        {t('skip_to_content')}
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200/50 shadow-sm" role="banner">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-xl font-bold text-primary-700 hover:text-primary-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 rounded-lg"
              aria-label={t('home_link')}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center" aria-hidden={true}>
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="hidden sm:block">{t('app_title')}</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              <button
                onClick={toggleLang}
                className="px-4 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg border border-neutral-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                aria-label={t('language')}
              >
                {i18n.language === 'ar' ? t('french') : t('arabic')}
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={toggleMobileMenu}
              className="lg:hidden p-2 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors duration-200"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? t('close_menu') : t('open_menu')}
            >
              <Icon 
                name={isMobileMenuOpen ? "x" : "menu"} 
                size="md" 
                aria-hidden={true} 
              />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div 
            id="mobile-menu"
            ref={mobileMenuRef}
            className="lg:hidden border-t border-neutral-200 bg-white/95 backdrop-blur-md animate-slide-down"
            role="menu"
            aria-label={t('mobile_navigation')}
          >
            <div className="px-4 py-4 space-y-2">
              <NavLink 
                to="/dashboard" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/dashboard' ? 'page' : undefined}
              >
                {t('nav_dashboard')}
              </NavLink>
              <NavLink 
                to="/meetings" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/meetings' ? 'page' : undefined}
              >
                {t('nav_meetings')}
              </NavLink>
              <NavLink 
                to="/invitations" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/invitations' ? 'page' : undefined}
              >
                {t('nav_invitations')}
              </NavLink>
              <NavLink 
                to="/agenda" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/agenda' ? 'page' : undefined}
              >
                {t('nav_agenda')}
              </NavLink>
              <NavLink 
                to="/documents" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/documents' ? 'page' : undefined}
              >
                {t('nav_documents')}
              </NavLink>
              <NavLink 
                to="/minutes" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/minutes' ? 'page' : undefined}
              >
                {t('nav_minutes')}
              </NavLink>
              <NavLink 
                to="/decisions" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/decisions' ? 'page' : undefined}
              >
                {t('nav_decisions')}
              </NavLink>
              <NavLink 
                to="/archive" 
                className={mobileNavItemClass} 
                onClick={() => setIsMobileMenuOpen(false)}
                role="menuitem"
                aria-current={location.pathname === '/archive' ? 'page' : undefined}
              >
                {t('nav_archive')}
              </NavLink>
              
              <div className="pt-4 border-t border-neutral-200">
                <button
                  onClick={toggleLang}
                  className="w-full text-left px-3 py-2.5 text-base font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors duration-200"
                >
                  {i18n.language === 'ar' ? t('french') : t('arabic')}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Layout */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-6 py-6">
          {/* Desktop Sidebar Navigation */}
          <nav 
            ref={sidebarRef}
            className="hidden lg:block w-64 flex-shrink-0" 
            role="navigation" 
            aria-label={t('main_navigation')}
            onKeyDown={handleSidebarKeyDown}
          >
            <div className="sticky top-24 space-y-1" role="menu">
              <NavLink 
                to="/dashboard" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/dashboard' ? 'page' : undefined}
              >
                <Icon name="dashboard" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_dashboard')}
              </NavLink>
              
              <NavLink 
                to="/meetings" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/meetings' ? 'page' : undefined}
              >
                <Icon name="calendar" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_meetings')}
              </NavLink>
              
              <NavLink 
                to="/invitations" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/invitations' ? 'page' : undefined}
              >
                <Icon name="mail" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_invitations')}
              </NavLink>
              
              <NavLink 
                to="/agenda" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/agenda' ? 'page' : undefined}
              >
                <Icon name="clipboard" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_agenda')}
              </NavLink>
              
              <NavLink 
                to="/documents" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/documents' ? 'page' : undefined}
              >
                <Icon name="document" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_documents')}
              </NavLink>
              
              <NavLink 
                to="/minutes" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/minutes' ? 'page' : undefined}
              >
                <Icon name="edit" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_minutes')}
              </NavLink>
              
              <NavLink 
                to="/decisions" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/decisions' ? 'page' : undefined}
              >
                <Icon name="check-circle" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_decisions')}
              </NavLink>
              
              <NavLink 
                to="/archive" 
                className={navItemClass}
                role="menuitem"
                aria-current={location.pathname === '/archive' ? 'page' : undefined}
              >
                <Icon name="archive" size="sm" className="mr-3 flex-shrink-0" aria-hidden={true} />
                {t('nav_archive')}
              </NavLink>
            </div>
          </nav>

          {/* Main Content */}
          <main 
            id="main" 
            className="flex-1 min-w-0" 
            role="main"
            tabIndex={-1}
          >
            <div className="animate-fade-in">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}