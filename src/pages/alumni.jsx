import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin } from 'lucide-react';
import Card from '../components/card';
import DataStatus from '../components/DataStatus';
import FilterButton from '../components/FilterButton';
import PageHeader from '../components/PageHeader';
import { getAlumni, getAssetUrl } from '../api';
import { useData } from '../useData';

const IconLink = ({ href, label, icon: Icon }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="p-2 text-white/40 hover:text-white transition-colors"
  >
    <Icon className="w-4 h-4" />
  </a>
);

const HallOfFame = ({ batches, companiesAsOf }) => (
  <section className="mt-28">
    <h2 className="text-3xl md:text-5xl font-bold text-white uppercase tracking-wider text-center mb-4">Hall of Fame</h2>
    <p className="text-white/50 text-center mb-12">
      The people who made Kamand Prompt what it is. Companies are as listed in {companiesAsOf}.
    </p>
    {batches.map(({ batch, members }) => (
      <div key={batch} className="mb-12">
        <h3 className="flex items-center gap-4 text-lg font-bold text-white mb-4">
          Batch of {batch}
          <span className="h-px flex-1 bg-white/20" />
        </h3>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {members.map((member) => (
            <li
              key={member.name}
              className="group flex items-center gap-4 p-3 bg-black border border-white/20 hover:border-white/60 transition-colors"
            >
              <img
                src={getAssetUrl(member.image, '/team')}
                alt=""
                loading="lazy"
                className="w-14 h-14 object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
              />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-white truncate">{member.name}</div>
                <div className="text-sm text-white/50 truncate">{member.company}</div>
              </div>
              <div className="flex">
                {member.github && <IconLink href={member.github} label={`${member.name} on GitHub`} icon={Github} />}
                {member.linkedin && <IconLink href={member.linkedin} label={`${member.name} on LinkedIn`} icon={Linkedin} />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </section>
);

const Alumni = () => {
  const { data, failed } = useData(getAlumni);
  const [year, setYear] = useState(null);

  if (!data) return <DataStatus failed={failed} />;

  const team = data.teams.find((t) => t.year === year) ?? data.teams[0];

  return (
    <main className="min-h-screen font-mono pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader command="git log --team" title="Alumni">
        Everyone who kept the prompt blinking before us. Looking for the{' '}
        <Link to="/teams" className="text-white underline underline-offset-4">current team</Link>?
      </PageHeader>

      <div className="flex flex-wrap justify-center gap-2 mb-16" role="group" aria-label="Choose a year">
        {data.teams.map((t) => (
          <FilterButton key={t.year} active={t === team} onClick={() => setYear(t.year)}>
            {t.year}
          </FilterButton>
        ))}
      </div>

      <div key={team.year} className="animate-fadeIn">
        {team.roles.map(({ role, members }) => (
          <section key={role} className="mb-16">
            <h2 className="text-xl sm:text-3xl font-bold text-white uppercase text-center mb-8">{role}</h2>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-4 sm:gap-6">
              {members.map((member) => (
                <Card
                  key={member.name}
                  className={members.length === 1 ? 'col-span-2 mx-auto max-w-[240px]' : 'sm:w-[200px]'}
                  imageUrl={getAssetUrl(member.image, '/team')}
                  name={member.name}
                  github={member.github}
                  linkedin={member.linkedin}
                  instagram={member.instagram}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <HallOfFame {...data.hallOfFame} />
    </main>
  );
};

export default Alumni;
