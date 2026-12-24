import React, { Suspense, useEffect, useRef, useState } from 'react';

const LOAD_AHEAD = '800px'; // how far below the screen a section starts loading

// Holds a section's place, and downloads and shows it once the visitor gets near.
// Wrap a component made with React.lazy.
const LazySection = ({ minHeight, children }) => {
  const ref = useRef(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: LOAD_AHEAD }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const placeholder = <div ref={ref} style={{ minHeight }} />;
  return isNear ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder;
};

export default LazySection;
