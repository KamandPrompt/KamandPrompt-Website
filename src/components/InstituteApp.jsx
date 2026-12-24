import React from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Download } from 'lucide-react';

const PLAY_STORE_LINK =
  'https://play.google.com/store/apps/details?id=com.vertex.instituteapp';

const InstituteApp = () => {
  return (
    <section className="relative py-24 border-t border-white/20 font-mono overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-between gap-10 border border-white/10 bg-black rounded-2xl px-8 py-12 md:px-16"
        >
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-4 mb-6">
              <Smartphone className="w-5 h-5 text-white/40" />
              <span className="text-sm text-white/40 uppercase tracking-widest">
                $ open /apps/institute-app
              </span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-white uppercase tracking-tight mb-4">
              INSTITUTE APP
            </h2>
            <p className="text-white/40 text-lg max-w-xl">
              Get the official Institute App on the Play Store
            </p>
          </div>

          <a
            href={PLAY_STORE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 border border-white/20 text-white hover:bg-white hover:text-black transition-colors uppercase tracking-wider text-sm shrink-0"
          >
            <Download className="w-4 h-4" />
            Get it on Play Store
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default InstituteApp;
