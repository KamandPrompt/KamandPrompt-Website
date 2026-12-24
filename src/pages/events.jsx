import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Images, MapPin } from 'lucide-react';
import DataStatus from '../components/DataStatus';
import FilterButton from '../components/FilterButton';
import PageHeader from '../components/PageHeader';
import PhotoGallery from '../components/PhotoGallery';
import { getEvents, getAssetUrl } from '../api';
import { daysUntil, formatDate, splitEvents } from '../eventDates';
import { INSTAGRAM_URL } from '../siteConfig';
import { useData } from '../useData';

const countdown = (event) => {
  const days = daysUntil(event.date);
  if (days <= 0) return 'Happening now';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
};

const SectionTitle = ({ children }) => (
  <h2 className="flex items-center gap-4 text-2xl font-bold text-white uppercase tracking-wide mb-8">
    {children}
    <span className="h-px flex-1 bg-white/20" />
  </h2>
);

const EventCard = ({ event, isUpcoming, onOpenPhotos }) => {
  const photos = [event.image, ...(event.photos ?? [])].filter(Boolean);

  return (
    <article className="group relative bg-zinc-900 border border-zinc-800 hover:border-white/50 transition-colors duration-300 overflow-hidden flex flex-col">
      <div className="relative h-48 overflow-hidden bg-black">
        {event.image ? (
          <img
            src={getAssetUrl(event.image)}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-7xl font-bold text-white/10" aria-hidden="true">
            {event.date.slice(0, 4)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent pointer-events-none" />
        <span className="absolute top-3 left-3 px-2 py-1 bg-black text-[10px] text-white/70 font-bold uppercase tracking-wider">
          {event.category}
        </span>
        {isUpcoming && (
          <span className="absolute top-3 right-3 px-2 py-1 bg-white text-[10px] text-black font-bold uppercase tracking-wider">
            {countdown(event)}
          </span>
        )}
        {photos.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenPhotos({ title: event.title, photos: photos.map((photo) => getAssetUrl(photo)) })}
            aria-label={`View photos of ${event.title}`}
            className="absolute inset-0 flex items-end justify-end p-3 text-xs text-white/70 hover:text-white"
          >
            <span className="inline-flex items-center gap-2 px-2 py-1 bg-black">
              <Images className="w-3 h-3" aria-hidden="true" />
              {photos.length === 1 ? '1 photo' : `${photos.length} photos`}
            </span>
          </button>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
        <p className="text-sm text-zinc-400 mb-4 flex-1">{event.description}</p>
        <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-zinc-300">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-zinc-500" aria-hidden="true" />
            {formatDate(event.date)}
            {event.endDate && ` to ${formatDate(event.endDate)}`}
          </div>
          {event.venue && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3 text-zinc-500" aria-hidden="true" />
              {event.venue}
            </div>
          )}
        </div>
        {isUpcoming && event.registerUrl && (
          <a
            href={event.registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Register for ${event.title}`}
            className="mt-4 inline-flex items-center justify-center gap-2 py-3 bg-white text-black text-sm font-bold hover:bg-white/80 transition-colors"
          >
            $ ./register.sh <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
        {event.blogPost && (
          <Link
            to={`/blog/${event.blogPost}`}
            aria-label={`Read the write-up of ${event.title}`}
            className="mt-4 text-sm text-white/70 underline underline-offset-4 hover:text-white"
          >
            Read the write-up
          </Link>
        )}
      </div>
    </article>
  );
};

const Events = () => {
  const { data, failed } = useData(getEvents);
  const [category, setCategory] = useState(null);
  const [gallery, setGallery] = useState(null);

  if (!data) return <DataStatus failed={failed} />;

  const { upcoming, past } = splitEvents(data.events);
  const categories = [...new Set(past.map((event) => event.category))].sort();
  const shownPast = past.filter((event) => !category || event.category === category);
  const grid = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  return (
    <main className="min-h-screen font-mono pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <PageHeader command="./list_events.sh --all" title="Events">
        Workshops, bootcamps, and community gatherings.
      </PageHeader>

      <section className="mb-20">
        <SectionTitle>Upcoming</SectionTitle>
        {upcoming.length > 0 ? (
          <div className={grid}>
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} isUpcoming onOpenPhotos={setGallery} />
            ))}
          </div>
        ) : (
          <div className="p-8 bg-black border border-dashed border-white/20 text-center text-white/50">
            <p className="mb-3">Nothing scheduled right now. The next one is probably being debugged.</p>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
              Follow us on Instagram to hear first
            </a>
          </div>
        )}
      </section>

      <section>
        <SectionTitle>Past</SectionTitle>
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter past events">
          <FilterButton active={!category} onClick={() => setCategory(null)}>All</FilterButton>
          {categories.map((name) => (
            <FilterButton key={name} active={category === name} onClick={() => setCategory(name)}>
              {name}
            </FilterButton>
          ))}
        </div>
        <div className={grid}>
          {shownPast.map((event) => (
            <EventCard key={event.id} event={event} onOpenPhotos={setGallery} />
          ))}
        </div>
      </section>

      {gallery && <PhotoGallery {...gallery} onClose={() => setGallery(null)} />}
    </main>
  );
};

export default Events;
