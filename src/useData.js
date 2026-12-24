import { useEffect, useState } from 'react';

// Runs one of the api.js loaders. data stays null until it arrives.
export const useData = (load) => {
  const [state, setState] = useState({ data: null, failed: false });

  useEffect(() => {
    let current = true;
    setState({ data: null, failed: false });
    load()
      .then((data) => current && setState({ data, failed: false }))
      .catch(() => current && setState({ data: null, failed: true })); // already logged by api.js
    return () => {
      current = false;
    };
  }, [load]);

  return state;
};
