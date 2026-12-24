import React from 'react';
import { NavLink } from 'react-router-dom';
import { Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import logo from '../assets/logo.svg';
import { INSTAGRAM_URL } from '../siteConfig';

const MobileMenu = ({ isOpen, navItems, onOpenChange, onOpenTerminal, onClosed }) => {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[280px] border-white/30 bg-black overflow-y-auto"
        aria-describedby={undefined}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          onClosed();
        }}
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
              onClick={close}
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
          <Button variant="outline" className="w-full" onClick={onOpenTerminal}>
            <Terminal className="w-4 h-4 mr-2" aria-hidden="true" />
            Terminal
          </Button>
          <Button
            variant="terminal"
            className="w-full"
            onClick={() => {
              window.open(INSTAGRAM_URL, '_blank');
              close();
            }}
          >
            $ ./join.sh
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
