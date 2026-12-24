import React from 'react';
import { Terminal } from 'lucide-react';

// The command, title and intro shown at the top of a page
const PageHeader = ({ command, title, children }) => (
  <div className="text-center mb-16 animate-fadeIn">
    <div className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 mb-8 text-sm text-white/50 bg-black">
      <Terminal className="w-4 h-4" aria-hidden="true" />
      $ {command}
    </div>
    <h1 className="text-4xl md:text-6xl font-bold text-white uppercase tracking-wider mb-6">{title}</h1>
    <p className="text-white/50 max-w-2xl mx-auto text-lg">{children}</p>
  </div>
);

export default PageHeader;
