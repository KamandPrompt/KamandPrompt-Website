import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Terminal } from 'lucide-react';

const NotFound = () => {
  const { pathname } = useLocation();

  return (
    <main className="min-h-screen font-mono flex flex-col items-center justify-center text-center px-4">
      <div className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 mb-8 text-sm text-white/50 bg-black max-w-full">
        <Terminal className="w-4 h-4 shrink-0" />
        <span className="break-all">cd: no such directory: {pathname}</span>
      </div>
      <h1 className="text-6xl md:text-8xl font-bold text-white uppercase tracking-wider mb-6">404</h1>
      <p className="text-white/50 text-lg mb-10">This page does not exist.</p>
      <Link
        to="/home"
        className="px-8 py-4 border-2 border-white/50 bg-black text-white font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-all"
      >
        $ cd ~
      </Link>
    </main>
  );
};

export default NotFound;
