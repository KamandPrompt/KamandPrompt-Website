import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import logo from '../assets/logo.svg';
import TerminalWindow from './Terminal';
import { INSTAGRAM_URL } from '../siteConfig';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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

  const navItems = [
    { name: 'HOME', path: '/home' },
    { name: 'GSOC', path: '/gsoc' },
    { name: 'TEAM', path: '/teams' },
    { name: 'EVENTS', path: '/events' },
    { name: 'COMPETE', path: '/compete' },
    { name: 'RESOURCES', path: '/resources' },
    { name: 'CONTACT', path: '/contact' },
  ];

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
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative px-4 py-2 text-sm font-bold tracking-wider transition-all duration-200',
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

              {/* Mobile Menu */}
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild className="xl:hidden">
                  <Button variant="ghost" size="icon" className="text-white" aria-label="Open navigation menu">
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-[280px] border-white/30 bg-black"
                  aria-describedby={undefined}
                  // Leave focus in the terminal when the menu opened it
                  onCloseAutoFocus={(e) => isTerminalOpen && e.preventDefault()}
                >
                  <SheetHeader className="text-left pb-6 border-b border-white/20">
                    <SheetTitle className="flex items-center space-x-2 text-white">
                      <img src={logo} alt="" className="h-6 invert" />
                      <span className="uppercase tracking-wider">MENU</span>
                    </SheetTitle>
                  </SheetHeader>

                  <nav className="flex flex-col space-y-1 mt-6">
                    {navItems.map((item, index) => (
                      <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'px-4 py-3 text-sm font-bold tracking-wider transition-all duration-200 border-l-2',
                            isActive
                              ? 'border-white text-white bg-white/10'
                              : 'border-transparent text-white/60 hover:text-white hover:border-white/50'
                          )
                        }
                      >
                        <span className="text-white/40 mr-2">{String(index + 1).padStart(2, '0')}.</span>
                        {item.name}
                      </NavLink>
                    ))}
                  </nav>

                  <div className="mt-8 px-4 space-y-3">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setIsOpen(false);
                        setIsTerminalOpen(true);
                      }}
                    >
                      <Terminal className="w-4 h-4 mr-2" aria-hidden="true" />
                      Terminal
                    </Button>
                    <Button
                      variant="terminal"
                      className="w-full"
                      onClick={() => {
                        window.open(INSTAGRAM_URL, '_blank');
                        setIsOpen(false);
                      }}
                    >
                      $ ./join.sh
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Terminal Popup */}
      <TerminalWindow isOpen={isTerminalOpen} onClose={() => setIsTerminalOpen(false)} />
    </>
  );
};

export default Header;