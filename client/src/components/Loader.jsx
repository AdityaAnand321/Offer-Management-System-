import React from 'react';
import '../App.css';

const Loader = ({ show = true }) => {
  if (!show) return null;

  return (
    <div className="loader-overlay">
      <span className="loader"></span>
    </div>
  );
};

export default Loader;







