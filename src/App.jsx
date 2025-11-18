import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';

const PAGES = [
  {
    id: 0,
    title: 'Page 1',
    content: `React is a JavaScript library for building user interfaces. Learning React is fun.
This page mentions React three times. React components are reusable.`
  },
  {
    id: 1,
    title: 'Page 2',
    content: `On this page we mention React multiple times. React helps build interactive UIs.
Use React with hooks. React can be combined with other libraries.`
  },
  {
    id: 2,
    title: 'Page 3',
    content: `React once more on page three.`
  }
];

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function App(){
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const [occurrences, setOccurrences] = useState([]); 
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(()=>{
    if(activeIndex >=0 && activeIndex < occurrences.length){
      const occ = occurrences[activeIndex];
      setCurrentPage(occ.page);
      setTimeout(()=>{
        const el = document.querySelector('[data-occurrence-index="'+activeIndex+'"]');
        if(el){
          el.scrollIntoView({behavior:'smooth', block:'center'});
        }
      }, 120);
    }
  }, [activeIndex, occurrences]);

  const totalCount = occurrences.length;

  function runSearchForTerm(term){
    term = term.trim();
    if(!term){
      setOccurrences([]);
      setActiveIndex(-1);
      return;
    }
    
    const regex = new RegExp(escapeRegExp(term), 'gi');
    const found = [];
    for(let p=0;p<PAGES.length;p++){
      const text = PAGES[p].content;
      let match;
      while((match = regex.exec(text)) !== null){
        found.push({page:p, start:match.index, end: match.index + match[0].length, text: match[0]});

        regex.lastIndex = match.index + 1;
      }
    }
    setOccurrences(found);
    setActiveIndex(found.length ? 0 : -1);
  }


  function liveSearch(term){
    setSearch(term);
    runSearchForTerm(term);
  }

  function onArrow(delta){
    if(occurrences.length===0) return;
    let next = activeIndex + delta;
    if(next < 0) next = 0;
    if(next >= occurrences.length) next = occurrences.length -1;
    setActiveIndex(next);
  }

  function goToOccurrenceGlobally(idx){
    if(idx<0 || idx>=occurrences.length) return;
    setActiveIndex(idx);
  }

  function renderHighlighted(text, pageIndex){
    const term = search.trim();
    if(!term) return text;
    const regex = new RegExp(escapeRegExp(term), 'gi');
    const parts = [];
    let lastIndex = 0;
    let match;
    let localCount = 0;

    const globalIndicesOnPage = occurrences
      .map((o, i)=> ({...o, globalIndex:i}))
      .filter(o => o.page === pageIndex)
      .sort((a,b)=> a.start - b.start);

    while((match = regex.exec(text)) !== null){
      const s = match.index;
      const e = s + match[0].length;
      parts.push(text.slice(lastIndex, s));
      const gi = globalIndicesOnPage[localCount] ? globalIndicesOnPage[localCount].globalIndex : -1;
      const isActive = gi === activeIndex;
      parts.push(
        <mark
          key={localCount}
          data-occurrence-index={gi}
          tabIndex={isActive ? 0 : -1}
          className={isActive ? 'active' : ''}
          onClick={()=> goToOccurrenceGlobally(gi)}
          style={{cursor:'pointer'}}
        >
          {match[0]}
        </mark>
      );
      lastIndex = e;
      localCount++;
      regex.lastIndex = s + 1;
    }
    parts.push(text.slice(lastIndex));
    return parts;
  }

  return (
    <div className="app">
      <h2>Live Substring Search — Auto Count Update</h2>
      <Navbar pages={PAGES} current={currentPage} onNavigate={setCurrentPage} />

      <div className="searchRow">
        <input
          placeholder="Type to search (live substring search)"
          value={search}
          onChange={e => liveSearch(e.target.value)}
          style={{flex:1, padding:8, borderRadius:6, border:'1px solid #ccc'}}
        />
        <div className="totalCount">Total: {totalCount}</div>

        <div className="arrows">
          <button className="arrowBtn" onClick={()=> onArrow(-1)} disabled={totalCount===0 || activeIndex<=0}>⬆️</button>
          <button className="arrowBtn" onClick={()=> onArrow(1)} disabled={totalCount===0 || activeIndex===totalCount-1}>⬇️</button>
        </div>
      </div>

      <div style={{display:'flex', gap:12}}>
        <div style={{flex:1}}>
          <div className="page" aria-live="polite">
            <h3>{PAGES[currentPage].title}</h3>
            <p>{renderHighlighted(PAGES[currentPage].content, currentPage)}</p>
          </div>

          <div className="controls">
            <div>Active occurrence: { totalCount ? (activeIndex+1) + ' / ' + totalCount : '—' }</div>
            <div style={{marginTop:6}}></div>
          </div>
        </div>

        <div style={{width:300}}>
          <div style={{padding:12, border:'1px solid #eee', borderRadius:8}}>
            <h4>Occurrences list</h4>
            {occurrences.length===0 && <div>No matches</div>}
            <ol className="occList">
              {occurrences.map((o, i)=> (
                <li key={i} style={{marginBottom:6, cursor:'pointer', fontSize:14}} onClick={()=> goToOccurrenceGlobally(i)}>
                  Page {o.page+1} — "{o.text}" <small style={{color:'#666'}}> (#{i+1})</small>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
