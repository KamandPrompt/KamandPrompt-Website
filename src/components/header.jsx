import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import logo from '../assets/logo.svg';
import { INSTAGRAM_URL } from '../siteConfig';

// Downloaded the first time it is needed; hovering a button that opens it gives a head start
const loadTerminal = () => import('./Terminal');
const TerminalWindow = lazy(loadTerminal);

// Wide screens show the links in the header, so only smaller ones download the menu
const loadMobileMenu = () => import('./MobileMenu');
const MobileMenu = lazy(loadMobileMenu);

const navItems = [
  { name: 'HOME', path: '/home' },
  { name: 'GSOC', path: '/gsoc' },
  { name: 'TEAM', path: '/teams' },
  { name: 'ALUMNI', path: '/alumni', menuOnly: true }, // linked from the team page on wide screens
  { name: 'EVENTS', path: '/events' },
  { name: 'COMPETE', path: '/compete' },
  { name: 'RESOURCES', path: '/resources' },
  { name: 'BLOG', path: '/blog' },
  { name: 'CONTACT', path: '/contact' },
];

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [wasMenuOpened, setWasMenuOpened] = useState(false);
  const menuButtonRef = useRef(null);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [wasTerminalOpened, setWasTerminalOpened] = useState(false);
  // Both stay on the page once opened: the terminal keeps its history, and the menu can slide out
  if (isTerminalOpen && !wasTerminalOpened) setWasTerminalOpened(true);
  if (isOpen && !wasMenuOpened) setWasMenuOpened(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch the menu right after the page shows, so it opens without a wait
  useEffect(() => {
    if (window.matchMedia('(max-width: 1279px)').matches) loadMobileMenu();
  }, []);

  // Press ` anywhere outside a text field to open the terminal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      setIsTerminalOpen(true);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 w-full z-[100] transition-all duration-300 font-mono',
          isScrolled
            ? 'bg-black border-b border-white/30'
            : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Logo - Opens Terminal */}
            <button
              type="button"
              onClick={() => setIsTerminalOpen(true)}
              onPointerEnter={loadTerminal}
              onFocus={loadTerminal}
              aria-label="Kamand Prompt, open terminal"
              className="flex items-center space-x-3 group cursor-pointer select-none"
            >
              <img
                src={logo}
                alt=""
                className="h-8 md:h-9 invert group-hover:scale-110 transition-transform duration-300"
              />
              <span className="text-lg md:text-xl font-bold text-white tracking-wider uppercase group-hover:text-white/80 transition-colors">
                KAMAND PROMPT
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center space-x-1">
              {navItems.filter((item) => !item.menuOnly).map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative px-3 py-2 text-sm font-bold tracking-wider transition-all duration-200',
                      'hover-underline',
                      isActive
                        ? 'text-white'
                        : 'text-white/60 hover:text-white'
                    )
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex px-3"
                onClick={() => setIsTerminalOpen(true)}
                onPointerEnter={loadTerminal}
                onFocus={loadTerminal}
                aria-label="Open terminal"
                aria-keyshortcuts="`"
                title="Open terminal (press `)"
              >
                <Terminal className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => window.open(INSTAGRAM_URL, '_blank')}
                aria-label="Join Kamand Prompt on Instagram"
              >
                ./join.sh
              </Button>

              <Button
                ref={menuButtonRef}
                variant="ghost"
                size="icon"
                className="xl:hidden text-white"
                onClick={() => setIsOpen(true)}
                aria-label="Open navigation menu"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {wasMenuOpened && (
        <Suspense fallback={null}>
          <MobileMenu
            isOpen={isOpen}
            navItems={navItems}
            onOpenChange={setIsOpen}
            onOpenTerminal={() => {
              setIsOpen(false);
              setIsTerminalOpen(true);
            }}
            // Hand focus back to the menu button, unless the terminal is taking it
            onClosed={() => !isTerminalOpen && menuButtonRef.current?.focus()}
          />
        </Suspense>
      )}

      {/* Terminal Popup */}
      {wasTerminalOpened && (
        <Suspense fallback={null}>
          <TerminalWindow isOpen={isTerminalOpen} onClose={() => setIsTerminalOpen(false)} />
        </Suspense>
      )}
    </>
  );
};

export default Header;
