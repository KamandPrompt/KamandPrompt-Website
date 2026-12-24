import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Card from '../components/card';
import DataStatus from '../components/DataStatus';
import FilterButton from '../components/FilterButton';
import PageHeader from '../components/PageHeader';
import { getGsoc, getAssetUrl } from '../api';
import { countGsocSelections } from '../stats';
import { useData } from '../useData';

// [["The Linux Foundation", 20], ["Zulip", 6], ...], most selections first
const countOrganizations = (years) => {
  const counts = new Map();
  years.forEach(({ selections }) =>
    selections.forEach(({ organization }) => {
      if (organization) counts.set(organization, (counts.get(organization) ?? 0) + 1);
    })
  );
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

const STEPS = [
  ['Learn Git', 'Make your first pull request to any project, even a small documentation fix.'],
  ['Pick an organisation', 'Start with one from the list above. Seniors who worked there can guide you.'],
  ['Contribute early', 'Applications usually open in March. Fix a few issues before that so mentors know you.'],
  ['Write a proposal', 'Ask a past contributor to review it before you submit.'],
];

const HowToApply = () => (
  <section className="mt-24 text-left">
    <h2 className="text-3xl md:text-5xl font-bold text-white uppercase tracking-wider text-center mb-12">Want to be next?</h2>
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
      {STEPS.map(([title, text], index) => (
        <li key={title} className="p-5 bg-black border border-white/20">
          <div className="text-white/30 text-sm mb-3">{String(index + 1).padStart(2, '0')}</div>
          <h3 className="font-bold text-white mb-2">{title}</h3>
          <p className="text-sm text-white/50">{text}</p>
        </li>
      ))}
    </ol>
    <div className="flex flex-wrap justify-center gap-4 text-sm">
      <a
        href="https://summerofcode.withgoogle.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black font-bold hover:bg-white/80 transition-colors"
      >
        Official GSoC site <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </a>
      <Link to="/resources" className="px-5 py-3 bg-black border border-white/30 text-white hover:border-white transition-colors">
        Our learning resources
      </Link>
    </div>
  </section>
);

const Gsoc = () => {
  const { data, failed } = useData(getGsoc);
  const [organization, setOrganization] = useState(null);
  const [showAll, setShowAll] = useState(false);

  if (!data) return <DataStatus failed={failed} />;

  const organizations = countOrganizations(data.years);
  const frequent = organizations.filter(([, count]) => count > 1);
  const visible = showAll ? organizations : frequent;
  const years = data.years
    .map((y) => ({ ...y, selections: y.selections.filter((s) => !organization || s.organization === organization) }))
    .filter((y) => y.selections.length > 0);

  return (
    <main className="min-h-screen font-mono pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <PageHeader command="./list_gsoc.sh --all" title="GSoC">
        {countGsocSelections(data)} Google Summer of Code selections from IIT Mandi, across {organizations.length} open
        source organisations.
      </PageHeader>

      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by organisation">
        <FilterButton active={!organization} onClick={() => setOrganization(null)}>All</FilterButton>
        {visible.map(([name, count]) => (
          <FilterButton key={name} active={organization === name} onClick={() => setOrganization(name)}>
            {name} <span className="opacity-60">{count}</span>
          </FilterButton>
        ))}
        {organizations.length > frequent.length && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => {
              setShowAll(!showAll);
              // Don't leave the page filtered by a button that is now hidden
              if (showAll && !frequent.some(([name]) => name === organization)) setOrganization(null);
            }}
            className="px-3 py-2 text-xs sm:text-sm text-white/60 hover:text-white underline underline-offset-4"
          >
            {showAll ? 'Show fewer' : `+${organizations.length - frequent.length} more`}
          </button>
        )}
      </div>

      {years.map(({ year, selections }) => (
        <section key={year} className="pt-12 sm:pt-20">
          <h2 className="text-3xl sm:text-4xl md:text-7xl font-bold text-white mb-6 sm:mb-8">{year}</h2>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-3 sm:gap-6">
            {selections.map((student) => (
              <Card
                key={student.name}
                className="text-left sm:w-[260px]"
                imageUrl={getAssetUrl(student.imageUrl)}
                name={student.name}
                role={student.organization}
                detail={student.project}
                projectUrl={student.projectUrl}
                github={student.github}
              />
            ))}
          </div>
        </section>
      ))}

      <HowToApply />
    </main>
  );
};

export default Gsoc;
