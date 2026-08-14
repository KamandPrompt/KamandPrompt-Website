import React from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import TeamCard from './card';

const GSOC_2026_SELECTIONS = [
  { name: 'Garvit Khandelwal', imageUrl: '' },
  { name: 'Anish', imageUrl: '' },
  { name: 'Naren', imageUrl: '' },
];

const GsocAnnouncement = () => {
  return (
    <section className="relative py-24 border-t border-white/20 bg-black font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 mb-8 text-sm text-white/50">
            <Terminal className="w-4 h-4" />
            $ ./list_gsoc.sh --year 2026
          </div>
          <h2 className="text-4xl md:text-6xl font-bold text-white uppercase tracking-wider mb-4">
            GSOC 2026
          </h2>
          <p className="text-white/50">
            Congratulations to our Google Summer of Code 2026 selectees
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-6">
          {GSOC_2026_SELECTIONS.map((student, index) => (
            <motion.div
              key={student.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <TeamCard imageUrl={student.imageUrl} name={student.name} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GsocAnnouncement;
