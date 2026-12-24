import React from 'react';
import { cn } from '@/lib/utils';

const FilterButton = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      'px-3 py-2 text-xs sm:text-sm border transition-colors duration-200',
      active
        ? 'bg-white text-black border-white font-bold'
        : 'bg-black text-white/60 border-white/20 hover:text-white hover:border-white/60'
    )}
  >
    {children}
  </button>
);

export default FilterButton;
