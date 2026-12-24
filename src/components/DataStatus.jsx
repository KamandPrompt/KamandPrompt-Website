import React from 'react';

const DataStatus = ({ failed }) => (
  <div className="min-h-screen flex items-center justify-center text-white/50 font-mono" role="status">
    {failed ? 'Could not load this page. Please try again in a moment.' : 'Loading...'}
  </div>
);

export default DataStatus;
