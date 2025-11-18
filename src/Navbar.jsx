import React from 'react';

export default function Navbar({pages, current, onNavigate}){
  return (
    <div className="navbar" role="navigation" aria-label="Main navigation">
      {pages.map(p => (
        <button
          key={p.id}
          className={current === p.id ? 'active' : ''}
          onClick={() => onNavigate(p.id)}
        >
          {p.title}
        </button>
      ))}
    </div>
  );
}
