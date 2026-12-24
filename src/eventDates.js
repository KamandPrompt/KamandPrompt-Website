// Event dates are written as "2026-01-31" in website-data

const parse = (date) => new Date(`${date}T00:00`);
const today = () => new Date(new Date().setHours(0, 0, 0, 0));

export const formatDate = (date) =>
  parse(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const daysUntil = (date) => Math.round((parse(date) - today()) / 86_400_000);

// Upcoming events soonest first, past events newest first.
// An event with an endDate counts as upcoming until that day is over.
export const splitEvents = (events) => {
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const isUpcoming = (event) => daysUntil(event.endDate ?? event.date) >= 0;
  return {
    upcoming: sorted.filter(isUpcoming),
    past: sorted.filter((event) => !isUpcoming(event)).reverse(),
  };
};
