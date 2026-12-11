/* global React, ReactDOM */
const { useState, useEffect, useCallback } = React;

// Viewport-driven isMobile — single source of truth for layout decisions
// that CSS @media queries can't reach (chart height prop, conditional renders).
function useIsMobile(maxPx = 768) {
  const [m, setM] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(`(max-width: ${maxPx}px)`).matches);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${maxPx}px)`);
    const onChange = (e) => setM(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [maxPx]);
  return m;
}
// Expose to JSX files loaded as separate scripts.
window.AbundanceV2UseIsMobile = useIsMobile;

function useRoute() {
  const [route, setRoute] = useState(() => (window.location.hash.replace('#/','')) || 'explore');
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace('#/','') || 'explore');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const nav = useCallback((r) => { window.location.hash = '#/' + r; window.scrollTo({top:0, behavior:'smooth'}); }, []);
  return [route, nav];
}

function loadTweaks() {
  try {
    const raw = localStorage.getItem('di-v2-tweaks');
    if (raw) return { ...window.__TWEAKS__, ...JSON.parse(raw) };
  } catch {}
  return window.__TWEAKS__;
}

function App() {
  const [tw, setTw] = useState(loadTweaks);
  const [route, nav] = useRoute();
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    try { localStorage.setItem('di-v2-tweaks', JSON.stringify(tw)); } catch {}
  }, [tw]);

  useEffect(() => {
    const onMsg = (e) => {
      const d = e.data;
      if (!d || !d.type) return;
      if (d.type === '__activate_edit_mode') setEditMode(true);
      if (d.type === '__deactivate_edit_mode') setEditMode(false);
    };
    window.addEventListener('message', onMsg);
    try { window.parent.postMessage({type:'__edit_mode_available'}, '*'); } catch {}
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const setTweak = (key, val) => {
    setTw(prev => {
      const next = { ...prev, [key]: val };
      try { window.parent.postMessage({type:'__edit_mode_set_keys', edits:{[key]:val}}, '*'); } catch {}
      return next;
    });
  };

  const T = window.AbundanceV2Theme(tw.palette);

  // Inject root bg color
  useEffect(() => {
    document.body.style.background = T.bg;
  }, [T.bg]);

  const [page, sub] = route.split('/');

  // Per-route document.title — keeps history, tabs, bookmarks and analytics honest.
  useEffect(() => {
    const SITE = 'The Deflation Index';
    const pageTitles = { sectors:'Sectors', explore:'Explore the data', method:"How it's built" };
    let t = 'Explore the data — ' + SITE;
    if (page === 'sectors' && sub) {
      const s = (window.DI.sectors || []).find(x => x.id === sub);
      if (s) t = s.name + ' — ' + SITE;
    } else if (pageTitles[page]) {
      t = pageTitles[page] + ' — ' + SITE;
    }
    document.title = t;
  }, [page, sub]);

  let content;
  if (page === 'sectors' && sub) content = <window.AbundanceV2Sector id={sub} T={T} nav={nav}/>;
  else if (page === 'sectors') content = <window.AbundanceV2Sectors T={T} nav={nav}/>;
  else if (page === 'explore') content = <window.AbundanceV2Explore T={T}/>;
  else if (page === 'method') content = <window.AbundanceV2Method T={T}/>;
  else content = <window.AbundanceV2Explore T={T}/>;

  // Two sources of "mobile-ness":
  //   - viewportMobile reflects the actual screen width (matchMedia)
  //   - tw.device === 'mobile' is a manual override from the dev panel
  // Either makes us render the mobile-shaped UI for things CSS can't handle.
  const viewportMobile = useIsMobile(768);
  const isMobile = tw.device === 'mobile' || viewportMobile;

  return (
    <div style={{background:T.bg, minHeight:'60vh'}}>
      {content}

      {/* Tweaks */}
      {editMode && (
        <div style={{
          position:'fixed', bottom:20, right:20, width:280, zIndex:100,
          background:T.bg, borderRadius:14, boxShadow:'0 14px 38px rgba(0,0,0,0.2)',
          border:`1px solid ${T.line}`, fontFamily:T.sans
        }}>
          <div style={{padding:'1rem 1.1rem .7rem', borderBottom:`1px solid ${T.line}`, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h2 style={{margin:0, fontFamily:T.font, fontWeight:500, fontSize:'var(--fs-body)'}}>Tweaks</h2>
            <span style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, cursor:'pointer'}} onClick={()=>setEditMode(false)}>close ✕</span>
          </div>
          <div style={{padding:'.9rem 1.1rem 1.1rem'}}>
            <div style={{marginBottom:'.9rem'}}>
              <label style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, textTransform:'uppercase', letterSpacing:'.1em', marginBottom:'.45rem', display:'block'}}>Palette</label>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:4, padding:3, borderRadius:10, background:T.bgAlt}}>
                {Object.keys(window.AbundanceV2Palettes).map(k=>{
                  const p = window.AbundanceV2Palettes[k];
                  return (
                    <button key={k} onClick={()=>setTweak('palette',k)} style={{
                      background: tw.palette===k ? T.ink : 'transparent',
                      color: tw.palette===k ? '#F3F1EC' : T.ink,
                      border:'none', padding:'.55rem .3rem', borderRadius:7, cursor:'pointer',
                      fontFamily:T.font, fontSize:'var(--fs-small)', fontWeight:500, textTransform:'capitalize',
                      display:'flex', flexDirection:'column', alignItems:'center', gap:4
                    }}>
                      <span style={{display:'flex', gap:2}}>
                        <span style={{width:8,height:8,borderRadius:'50%',background:p.accent}}/>
                        <span style={{width:8,height:8,borderRadius:'50%',background:p.accent2}}/>
                      </span>
                      {k}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{marginBottom:'.9rem'}}>
              <label style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, textTransform:'uppercase', letterSpacing:'.1em', marginBottom:'.45rem', display:'block'}}>Device</label>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:4, padding:3, borderRadius:10, background:T.bgAlt}}>
                {[['desktop','Desktop'],['mobile','Mobile']].map(([k,v])=>(
                  <button key={k} onClick={()=>setTweak('device',k)} style={{
                    background: tw.device===k ? T.ink : 'transparent',
                    color: tw.device===k ? '#F3F1EC' : T.ink,
                    border:'none', padding:'.55rem .3rem', borderRadius:7, cursor:'pointer',
                    fontFamily:T.sans, fontSize:'var(--fs-label)', fontWeight:500
                  }}>{v}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, textTransform:'uppercase', letterSpacing:'.1em', marginBottom:'.45rem', display:'block'}}>Jump to</label>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:4, padding:3, borderRadius:10, background:T.bgAlt}}>
                {[['sectors','Sectors'],['explore','Explore'],['method','Method']].map(([k,v])=>(
                  <button key={k} onClick={()=>nav(k)} style={{
                    background: route.split('/')[0]===k ? T.ink : 'transparent',
                    color: route.split('/')[0]===k ? '#F3F1EC' : T.ink,
                    border:'none', padding:'.5rem .3rem', borderRadius:7, cursor:'pointer',
                    fontFamily:T.sans, fontSize:'var(--fs-label)', fontWeight:500
                  }}>{v}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Dev tweaks panel is gated behind editMode, which only flips on
          via __activate_edit_mode postMessage from a parent preview frame.
          The public-facing trigger button has been removed. */}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App/>);
