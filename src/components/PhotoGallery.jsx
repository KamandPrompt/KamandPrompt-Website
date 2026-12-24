import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

// Full-screen photos of one event. Arrow keys move between them, Esc closes.
const PhotoGallery = ({ title, photos, onClose }) => {
  const [index, setIndex] = useState(0);
  const openerRef = useRef(document.activeElement);

  // Hand keyboard focus back to the button that opened the photos
  useEffect(() => {
    const opener = openerRef.current;
    return () => setTimeout(() => opener?.focus());
  }, []);

  const move = (step) => setIndex((i) => (i + step + photos.length) % photos.length);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
  };

  const button = 'p-3 bg-black border border-white/30 text-white/70 hover:text-white hover:border-white transition-colors';

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[150] bg-black/90" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby={undefined}
          className="fixed inset-0 z-[160] flex flex-col items-center justify-center gap-4 p-4 font-mono"
        >
          <div className="flex items-center justify-between w-full max-w-5xl">
            <Dialog.Title className="text-lg font-bold text-white uppercase">{title}</Dialog.Title>
            <Dialog.Close className={button} aria-label="Close photos">
              <X className="w-4 h-4" />
            </Dialog.Close>
          </div>
          <img src={photos[index]} alt={`${title}, photo ${index + 1}`} className="max-w-full max-h-[70vh] object-contain border border-white/20" />
          {photos.length > 1 && (
            <div className="flex items-center gap-4 text-sm text-white/60">
              <button type="button" className={button} onClick={() => move(-1)} aria-label="Previous photo">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {index + 1} / {photos.length}
              <button type="button" className={button} onClick={() => move(1)} aria-label="Next photo">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default PhotoGallery;
