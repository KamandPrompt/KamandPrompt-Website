// Manual patches applied on top of the website-data JSON. Shared by the pages and
// the terminal so both show the same thing. Delete once website-data is updated.

const GSOC_2026 = {
  year: 2026,
  selections: [
    { name: 'Garvit Khandelwal', imageUrl: '' },
    { name: 'Anish Kumar', imageUrl: '' },
    { name: 'Naren', imageUrl: '' },
  ],
};

export const applyGsocOverrides = (data) => ({
  ...data,
  // Years in the JSON are strings, so compare as strings
  years: data.years.some((y) => String(y.year) === String(GSOC_2026.year))
    ? data.years
    : [GSOC_2026, ...data.years],
});

export const applyEventOverrides = (data) => ({
  ...data,
  events: data.events.map((event) => ({
    ...event,
    date: event.date ? event.date.replaceAll('2024', '2025') : event.date,
  })),
});
