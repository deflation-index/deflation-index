/* global React, DIChart */
const { useState: useStateP, useEffect: useEffectP, useMemo: useMemoP, useRef: useRefP } = React;
const DIp = window.DI;
const RevealP = window.AbundanceV2Reveal;
const DatelineP = window.AbundanceV2Dateline;
const HEROES_P = window.AbundanceV2Heroes;

const fmtP = (v, plus=true) => window.DI.formatPercent(v, plus);
const compactP = (n) => window.DI.formatCompact(n);
// Small quantities (< 0.01) in plain decimal instead of 1.0e-4; same value, easier to read.
const fmtBuyP = (n) => { const a = Math.abs(n); if (a > 0 && a < 0.01) { const dp = Math.min(10, Math.ceil(-Math.log10(a)) + 2); return (n < 0 ? '\u2212' : '') + a.toFixed(dp).replace(/0+$/, ''); } return compactP(n); };

// =====================================================================
// SECTOR PAGE — expanded narrative
// =====================================================================
function SectorPageV2({ id, T, nav }) {
  const sector = DIp.sectors.find(s => s.id === id) || DIp.sectors[0];
  const Hero = HEROES_P[sector.id];
  const isMobileP = window.AbundanceV2UseIsMobile ? window.AbundanceV2UseIsMobile() : false;
  const idx = DIp.sectors.indexOf(sector);
  const next = DIp.sectors[(idx+1) % DIp.sectors.length];
  const prev = DIp.sectors[(idx-1+DIp.sectors.length) % DIp.sectors.length];

  // Per-sector stats
  const start = sector.dataStart || 1990;
  const startIdx = DIp.years.indexOf(start);
  const startVal = sector.data[startIdx];
  const endVal = sector.data[sector.data.length - 1];
  const halflife = Math.log(2) / Math.abs(Math.log(1 + sector.annualRate/100));

  // Build a per-sector chart series
  const sectorSeries = [
    { key:sector.id, label:sector.metric, color:T.accent2, data:sector.data },
    { key:'cpi',     label:'CPI',          color:T.cpi,    data:DIp.cpi, dashed:true },
  ];

  return (
    <div style={{background:T.bg, color:T.ink, fontFamily:T.sans, paddingBottom:'5rem'}}>
      {/* Sector hero */}
      <section style={{background:T.bgAlt, padding:'3.5rem 1.5rem 2.5rem'}}>
        <div className="di-cols-1to-1p3" style={{maxWidth:1100, margin:'0 auto', gap:'2.5rem', alignItems:'center'}}>
          <div>
            <a href="#/sectors" onClick={(e)=>{e.preventDefault();nav('sectors');}} style={{display:'inline-block', textDecoration:'none', background:'transparent', border:'none', fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.08em', textTransform:'uppercase', cursor:'pointer', padding:0, marginBottom:'.8rem'}}>← All sectors</a>
            <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', letterSpacing:'.12em', textTransform:'uppercase', color:T.accent, marginBottom:'.6rem'}}>Sector · weight {(sector.weight*100).toFixed(1)}%</div>
            <h1 style={{fontFamily:T.font, fontSize:'var(--fs-h1)', fontWeight:700, letterSpacing:'-.02em', lineHeight:1.05, margin:'0 0 1rem'}}>{sector.name}</h1>
            <p style={{fontSize:'var(--fs-h3)', lineHeight:1.55, color:T.inkSoft, marginBottom:'1.5rem', maxWidth:'46ch'}}>
              {sector.narrative}
            </p>
            <div style={{display:'inline-flex', gap:'.6rem', padding:'.7rem 1rem', background:T.bg, border:`1px solid ${T.line}`, borderRadius:14, fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkSoft}}>
              <span style={{color:T.accent}}>●</span>{sector.metricLong}
            </div>
          </div>
          <div>
            <Hero T={T}/>
          </div>
        </div>
      </section>

      {/* Big stats strip */}
      <section style={{maxWidth:1100, margin:'-1.5rem auto 0', padding:'0 1.5rem', position:'relative', zIndex:2}}>
        <div className="di-cols-1to4" style={{background:T.bg, border:`2px solid ${T.line}`, borderRadius:18, padding:'2rem', gap:'1.5rem'}}>
          {[
            {lbl:'Cumulative drop', val: fmtP(sector.drop,false), big:true, color:T.accent2},
            {lbl:'Annual rate', val: fmtP(sector.annualRate,false), big:true, color:T.accent},
            {lbl:'Halving every', val: halflife.toFixed(1) + ' yrs', big:true, color:T.ink},
            {lbl:'2025 raw', val: sector.raw2025, big:false, color:T.ink},
          ].map((s,i)=>(
            <div key={i}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem'}}>{s.lbl}</div>
              <div style={{fontFamily:T.font, fontSize: s.big ? 'clamp(1.8rem,3.6vw,2.6rem)' : '1.3rem', fontWeight:500, color:s.color, letterSpacing:'-.015em', lineHeight:1}}>{s.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tangible narrative */}
      <section style={{maxWidth:780, margin:'0 auto', padding:'4rem 1.5rem'}}>
        <RevealP>
          <div className="di-cols-1to2" style={{gap:'2rem'}}>
            <div style={{padding:'1.6rem', background:T.bgAlt, borderRadius:14, borderLeft:`4px solid ${T.inkMute}`}}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem'}}>Then · {start}</div>
              <p style={{fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:400, lineHeight:1.35, margin:0, letterSpacing:'-.005em'}}>{sector.tangible.then}</p>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkSoft, marginTop:'.8rem'}}>{sector.raw1990}</div>
            </div>
            <div style={{padding:'1.6rem', background:T.bg, borderRadius:14, borderLeft:`4px solid ${T.accent2}`, border:`1px solid ${T.line}`}}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.accent2, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.5rem'}}>Now · 2025</div>
              <p style={{fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:400, lineHeight:1.35, margin:0, letterSpacing:'-.005em'}}>{sector.tangible.now}</p>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.accent2, marginTop:'.8rem'}}>{sector.raw2025}</div>
            </div>
          </div>
        </RevealP>
      </section>

      {/* The chart */}
      <section style={{maxWidth:1100, margin:'0 auto', padding:'0 1.5rem 4rem'}}>
        <RevealP>
          <div style={{marginBottom:'1.2rem'}}>
            <h2 style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:400, margin:0, letterSpacing:'-.015em'}}>{sector.name} cost against CPI, 1990 = 100</h2>
          </div>
        </RevealP>
        <RevealP>
          <div style={{background:T.bg, border:`2px solid ${T.line}`, borderRadius:18, padding: isMobileP ? '1rem' : '1.5rem'}}>
            <DIChart theme={T} height={isMobileP ? 280 : 400} seriesOverride={sectorSeries}/>
          </div>
        </RevealP>
      </section>

      {/* The $100 test */}
      <section style={{background:T.bgDeep, color:T.bg, padding:'4rem 1.5rem'}}>
        <div style={{maxWidth:780, margin:'0 auto', textAlign:'center'}}>
          <h2 style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:400, letterSpacing:'-.02em', margin:'0 0 2rem', color:T.bg}}>What the same $100 buys</h2>
          <div style={{display:'grid', gridTemplateColumns:'1fr auto 1fr', gap:'2rem', alignItems:'center'}}>
            <div>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', letterSpacing:'.1em', textTransform:'uppercase', color:'rgba(255,255,255,.5)', marginBottom:'.6rem'}}>{start}</div>
              <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:500, color:'rgba(255,255,255,.7)'}}>{sector.buysPer100.then}</div>
            </div>
            <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', color:T.accent}}>→</div>
            <div>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', letterSpacing:'.1em', textTransform:'uppercase', color:T.accent2, marginBottom:'.6rem'}}>2025</div>
              <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:600, color:T.accent2}}>{sector.buysPer100.now}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Sources */}
      <section style={{maxWidth:780, margin:'0 auto', padding:'3rem 1.5rem'}}>
        <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.12em', textTransform:'uppercase', marginBottom:'.7rem'}}>Sources</div>
        <div style={{display:'flex', flexWrap:'wrap', gap:'.5rem'}}>
          {sector.sources.map(src=>(
            <span key={src} style={{padding:'.5rem .9rem', background:T.bgAlt, borderRadius:999, fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkSoft}}>{src}</span>
          ))}
        </div>
      </section>

      {/* Prev / Next */}
      <section style={{maxWidth:1100, margin:'0 auto', padding:'2rem 1.5rem'}}>
        <div className="di-cols-1to2" style={{gap:'1rem'}}>
          {[prev, next].map((s,i)=>(
            <a key={s.id} href={'#/sectors/'+s.id} onClick={(e)=>{e.preventDefault();nav('sectors/'+s.id);}} style={{
              display:'block', textDecoration:'none', color:'inherit',
              textAlign:i===0?'left':'right', background:T.bgAlt, border:`1px solid ${T.line}`,
              borderRadius:14, padding:'1.4rem 1.6rem', cursor:'pointer', fontFamily:T.sans
            }}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.1em', textTransform:'uppercase'}}>{i===0?'← Previous':'Next →'}</div>
              <div style={{fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:500, marginTop:'.3rem'}}>{s.name}</div>
              <div style={{fontSize:'var(--fs-small)', color:T.inkSoft, marginTop:'.2rem'}}>{fmtP(s.drop,false)} since {s.dataStart||1990}</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

// =====================================================================
// SECTORS INDEX
// =====================================================================
function SectorsIndexV2({ T, nav }) {
  return (
    <div style={{background:T.bg, color:T.ink, fontFamily:T.sans, padding:'3rem 1.5rem 5rem'}}>
      <div style={{maxWidth:1100, margin:'0 auto'}}>
        <RevealP>
          <div style={{marginBottom:'2.5rem'}}>
            <h1 style={{fontFamily:T.font, fontSize:'var(--fs-h1)', fontWeight:700, letterSpacing:'-.02em', margin:0}}>The four series behind the index</h1>
            <p style={{color:T.inkSoft, fontSize:'var(--fs-body)', maxWidth:'52ch', marginTop:'.6rem'}}>Each is a single sourced metric; the index is their weighted geometric mean.</p>
          </div>
        </RevealP>
        <div className="di-cols-1to2" style={{gap:'1.4rem'}}>
          {DIp.sectors.map((s,i)=>{
            const Hero = HEROES_P[s.id];
            return (
              <RevealP key={s.id}>
                <a href={'#/sectors/'+s.id} onClick={(e)=>{e.preventDefault();nav('sectors/'+s.id);}} style={{
                  textAlign:'left', display:'block', width:'100%', textDecoration:'none', color:'inherit',
                  background:T.bg, border:`2px solid ${T.line}`,
                  borderRadius:18, padding:'1.6rem', cursor:'pointer', fontFamily:T.sans,
                  transition:'border-color .25s'
                }} onMouseEnter={e=>{e.currentTarget.style.borderColor=T.accent;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=T.line;}}>
                  <div className="di-cols-1to-fixR" style={{gap:'1.2rem', alignItems:'center'}}>
                    <div>
                      <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.accent, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.4rem'}}>{s.metric}</div>
                      <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:500, letterSpacing:'-.01em', marginBottom:'.5rem'}}>{s.name}</div>
                      <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:500, color:T.accent2, lineHeight:1}}>{fmtP(s.drop,false)}</div>
                      <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, marginTop:'.4rem'}}>since {s.dataStart||1990}</div>
                    </div>
                    <div><Hero T={T}/></div>
                  </div>
                </a>
              </RevealP>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// =====================================================================
// EXPLORE — interactive playground
// =====================================================================
function ExploreV2({ T }) {
  const [yearA, setYearA] = useStateP(1990);
  const [yearB, setYearB] = useStateP(2025);
  const [sectorId, setSectorId] = useStateP('computing');
  const [dollars, setDollars] = useStateP(100);

  const sector = DIp.sectors.find(s=>s.id===sectorId);
  const idxA = DIp.years.indexOf(yearA);
  const idxB = DIp.years.indexOf(yearB);
  const valA = sector.data[idxA];
  const valB = sector.data[idxB];

  // What $X buys at A vs B (units inverse to index value).
  // baseUnit = what $100 bought at each series' first measured year (v4).
  const baseUnit = sector.id === 'computing' ? 0.000104 : sector.id === 'communications' ? 10.8 : sector.id === 'energy' ? 240 : 0.086;
  const buyA = (baseUnit * 100 / valA) * (dollars/100);
  const buyB = (baseUnit * 100 / valB) * (dollars/100);
  const unit = sector.id === 'computing' ? 'GFLOPS' : sector.id === 'communications' ? 'GB moved' : sector.id === 'energy' ? 'kWh' : 'kWh';

  const m2A = DIp.m2[idxA], m2B = DIp.m2[idxB];
  const cpiA = DIp.cpi[idxA], cpiB = DIp.cpi[idxB];
  const diA = DIp.di[idxA], diB = DIp.di[idxB];

  const isMobileE = window.AbundanceV2UseIsMobile ? window.AbundanceV2UseIsMobile() : false;
  const card = {background:T.bgAlt, borderRadius:18, padding: isMobileE ? '1.1rem' : '1.5rem'};
  const lbl = {fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.4rem'};

  return (
    <div style={{background:T.bg, color:T.ink, fontFamily:T.sans, padding:'3rem 1.5rem 5rem'}}>
      <div style={{maxWidth:1100, margin:'0 auto'}}>
        <RevealP>
          <div style={{marginBottom:'2rem'}}>
            <h1 style={{fontFamily:T.font, fontSize:'var(--fs-h1)', fontWeight:700, letterSpacing:'-.02em', margin:0}}>Compare any two years</h1>
            <p style={{color:T.inkSoft, fontSize:'var(--fs-body)', maxWidth:'52ch', marginTop:'.6rem'}}>Pick two years and see what a hundred dollars bought in each, across every series.</p>
          </div>
        </RevealP>

        {/* Big chart */}
        <RevealP>
          <div style={{...card, marginBottom:'1.4rem'}}>
            <DIChart theme={T} height={isMobileE ? 320 : 460} annotations={[{year:yearA,label:'A'},{year:yearB,label:'B'}]}/>
          </div>
        </RevealP>

        {/* Year compare row */}
        <RevealP>
          <div style={{...card, marginBottom:'1.4rem'}}>
            <div style={lbl}>Year compare · A vs B</div>
            <div className="di-cols-1to2" style={{gap:'1.5rem', marginBottom:'1.5rem'}}>
              {[['A',yearA,setYearA,T.inkMute],['B',yearB,setYearB,T.accent]].map(([k,v,setV,col])=>(
                <div key={k}>
                  <div style={{fontFamily:T.font, fontSize:'var(--fs-h2)', fontWeight:500, color:col, lineHeight:1, marginBottom:'.5rem'}}>{v}</div>
                  <input type="range" min={1990} max={2025} step={1} value={v} aria-label={'Comparison year '+k} onChange={e=>setV(+e.target.value)} style={{width:'100%', accentColor:col}}/>
                </div>
              ))}
            </div>
            <div className="di-cols-1to3" style={{gap:'1rem'}}>
              {[
                {lab:'Tech (DI)', a:diA, b:diB, color:T.di},
                {lab:'M2', a:m2A, b:m2B, color:T.m2},
                {lab:'CPI', a:cpiA, b:cpiB, color:T.cpi},
              ].map(r=>{
                const pct = ((r.b/r.a) - 1) * 100;
                return (
                  <div key={r.lab} style={{padding:'1rem', background:T.bgAlt, borderRadius:12}}>
                    <div style={lbl}>{r.lab}</div>
                    <div style={{display:'flex', alignItems:'baseline', gap:'.6rem'}}>
                      <span style={{fontFamily:T.font, fontSize:'var(--fs-body)', color:T.inkSoft}}>{r.a.toFixed(r.a<10?2:0)}</span>
                      <span style={{color:T.inkMute}}>→</span>
                      <span style={{fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:500}}>{r.b.toFixed(r.b<10?2:0)}</span>
                    </div>
                    <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color: pct<0?T.accent2:T.accent, marginTop:'.4rem'}}>{fmtP(pct, true)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </RevealP>

        {/* Dollar calculator */}
        <RevealP>
          <div style={{...card}}>
            <div style={lbl}>Dollar calculator</div>
            <h3 style={{fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:400, margin:'0 0 1.2rem'}}>What does <span style={{color:T.accent}}>${dollars}</span> buy in <span style={{color:T.inkMute}}>{yearA}</span> vs <span style={{color:T.accent2}}>{yearB}</span>?</h3>

            <div className="di-cols-1to-fixL" style={{gap:'1.5rem', marginBottom:'1.5rem'}}>
              <div>
                <input type="range" min={1} max={1000} step={1} value={dollars} aria-label="Dollar amount" onChange={e=>setDollars(+e.target.value)} style={{width:'100%', accentColor:T.accent}}/>
                <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, marginTop:'.4rem'}}>$1 — $1,000</div>
              </div>
              <div style={{display:'flex', gap:'.5rem', flexWrap:'wrap'}}>
                {DIp.sectors.map(s=>(
                  <button key={s.id} onClick={()=>setSectorId(s.id)} style={{
                    padding:'.6rem 1rem', borderRadius:999, fontFamily:T.sans, fontSize:'var(--fs-small)', fontWeight:500,
                    background: sectorId===s.id ? T.ink : 'transparent',
                    color: sectorId===s.id ? '#F3F1EC' : T.ink,
                    border:`1px solid ${sectorId===s.id?T.ink:T.line}`, cursor:'pointer'
                  }}>{s.name}</button>
                ))}
              </div>
            </div>

            <div style={{display:'grid', gridTemplateColumns: (sector.id === 'computing' || isMobileE) ? '1fr 1fr' : '1fr auto 1fr', gap: isMobileE ? '1rem' : '1.5rem', alignItems:'center', padding: isMobileE ? '1.5rem .75rem' : '2rem 1rem', background:T.bgAlt, borderRadius:14}}>
              <div style={{textAlign:'center'}}>
                <div style={lbl}>{yearA}</div>
                <div style={{fontFamily:T.font, fontSize:'var(--fs-stat)', fontWeight:500, color:T.inkSoft, whiteSpace:'nowrap'}}>{fmtBuyP(buyA)}</div>
                <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, marginTop:'.3rem'}}>{unit}</div>
              </div>
              {sector.id !== 'computing' && (
                <div style={isMobileE ? {gridColumn:'1 / -1', order:1, fontSize:'var(--fs-h3)', color:T.accent, textAlign:'center', borderTop:`1px solid ${T.line}`, paddingTop:'.7rem'} : {fontSize:'var(--fs-h2)', color:T.accent}}>{'×'}{compactP(buyB/buyA)}</div>
              )}
              <div style={{textAlign:'center'}}>
                <div style={{...lbl, color:T.accent2}}>{yearB}</div>
                <div style={{fontFamily:T.font, fontSize:'var(--fs-stat)', fontWeight:600, color:T.accent2, whiteSpace:'nowrap'}}>{fmtBuyP(buyB)}</div>
                <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, marginTop:'.3rem'}}>{unit}</div>
              </div>
              {sector.id === 'computing' && (
                <div style={{gridColumn:'1 / -1', fontFamily:T.sans, fontSize:'var(--fs-small)', color:T.inkSoft, textAlign:'center', lineHeight:1.45, borderTop:`1px solid ${T.line}`, paddingTop:'.9rem', marginTop:'.2rem'}}>
                  about 530,000× on one chain-linked measure (range 310,000–1.4 million; see Known limits)
                </div>
              )}
            </div>
          </div>
        </RevealP>
      </div>
    </div>
  );
}

// =====================================================================
// METHODOLOGY
// =====================================================================
function MethodV2({ T }) {
  const sectionTitle = {fontFamily:T.font, fontSize:'var(--fs-h3)', fontWeight:500, letterSpacing:'-.01em', margin:'2rem 0 .8rem'};
  const para = {fontFamily:T.sans, fontSize:'var(--fs-body)', color:T.inkSoft, lineHeight:1.65, marginBottom:'1rem'};

  return (
    <div style={{background:T.bg, color:T.ink, fontFamily:T.sans, padding:'3rem 1.5rem 5rem'}}>
      <div style={{maxWidth:720, margin:'0 auto'}}>
        <RevealP>
          <div style={{marginBottom:'2rem'}}>
            <h1 style={{fontFamily:T.font, fontSize:'var(--fs-h1)', fontWeight:700, letterSpacing:'-.02em', margin:0}}>How it's built</h1>
            <p style={{color:T.inkSoft, fontSize:'var(--fs-body)', maxWidth:'52ch', marginTop:'.6rem'}}>The Deflation Index measures cost per unit of capability: what a dollar buys in compute, bandwidth, kilowatt-hours, and stored energy. It is not a cost-of-living measure. The distance between the two is the subject.</p>
            <p style={{color:T.inkSoft, fontSize:'var(--fs-body)', maxWidth:'52ch', marginTop:'.6rem'}}>Mechanically, it is a weighted average of four technology-cost indices, each rebased so that 1990 = 100.</p>
          </div>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>The formula</h2>
          <pre style={{
            background:T.bgDeep, color:T.bg, padding:'1.4rem', borderRadius:14,
            fontFamily:T.mono, fontSize:'var(--fs-small)', overflow:'auto',
            lineHeight:1.7, margin:'1rem 0 1.4rem'
          }}>{`DI(t) = Π Iᵢ(t)^wᵢ        (weighted geometric mean)

where:
  wᵢ = sector weight (sum to 1.0)
  Iᵢ(t) = sector index, 100 at its first measured year;
          held at 100 before measurement begins

Sector weights (composite series v4.1.0):          Series starts:
  Computing       0.2941          1990
  Communications  0.2353          1998
  Energy          0.2941          2010
  Transportation  0.1765          2010

A geometric mean treats a halving as a halving wherever
it happens; an arithmetic mean is dominated by the
slowest components. The arithmetic variant is published
as a sensitivity in data/v4/draft_output.json.`}</pre>
          <p style={{...para, fontSize:'var(--fs-small)'}}>
            The weights balance GDP contribution, enabling effect, and deflationary force — and that third factor makes the index partly weighted by the thing it measures. We disclose and size that circularity in <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/methodology/WEIGHT_JUSTIFICATION.md#a-circularity-in-the-weighting" target="_blank" rel="noopener" style={{color:T.accent}}>the weighting doc</a>: removing the factor entirely leaves the composite at −99.93% (published: −99.92%).
          </p>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>The line, and its reference</h2>
          <p style={para}>
            <strong style={{color:T.ink}}>Deflation Index (DI):</strong> the weighted geometric mean above — the measurement this site exists for. A value of 0.082 in 2025 (1990=100) means the basket costs about 8.2 cents on a 1990 hundred-dollar bill. The same $100 of 1990 consumer goods costs $246: that ratio, about 3,000×, is the abundance gap.
          </p>
          <p style={para}>
            <strong style={{color:T.ink}}>CPI (reference):</strong> the Consumer Price Index for All Urban Consumers, from the Bureau of Labor Statistics (series CUUR0000SA0, annual averages), indexed to 1990 = 100. Drawn alongside the index so a nominal-dollar series has its context: it answers "compared to what?" before you have to ask.
          </p>
          <p style={para}>
            <strong style={{color:T.ink}}>M2:</strong> the broad money supply (FRED, M2SL) is published in our data and available in <a href="#/explore" style={{color:T.accent}}>Explore</a> for anyone who wants the monetary comparison. It is kept out of the headline.
          </p>
          <p style={para}>
            <strong style={{color:T.ink}}>AI price of capability (companion series):</strong> the cost of reaching a fixed AI benchmark score, from Epoch AI's open data (CC BY 4.0). It is charted <a href="/ai-price-of-capability.html" style={{color:T.accent}}>on its own page</a> and is <strong style={{color:T.ink}}>not</strong> part of the composite: the series is about three years long, and it prices a test score rather than a physical unit.
          </p>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>What the v4 series means</h2>
          <DatelineP T={T} parts={['composite v4.1.0', 'site v' + (window.DI_SITE_VERSION || '4.2.0'), '2025 measured']}/>
          <p style={{...para, marginTop:'1rem'}}>
            Every sector's 2025 point is now <strong style={{color:T.ink}}>measured</strong> — IRENA published solar in July 2026, BloombergNEF's battery survey and TeleGeography's transit pricing are in, and M2/CPI come directly from FRED/BLS. The verification ledger stays open by design: every anchor datapoint in <a href="https://github.com/deflation-index/deflation-index/tree/main/data/v4" target="_blank" rel="noopener" style={{color:T.accent}}>data/v4</a> carries a status — verified against a primary document, cross-checked against a cited secondary, or interpolated within documented bounds — and the release standard requires every row to cite a published source. The ledger stays open: anyone can promote or challenge a row from the public record, and the 2026 point is added when its source series publish.
          </p>
          <div className="di-cols-1to2" style={{gap:'1rem', marginTop:'1.5rem'}}>
            <div style={{padding:'1.2rem', background:T.bgAlt, borderRadius:12}}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.accent, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.6rem'}}>Measured, 2025</div>
              <ul style={{margin:0, paddingLeft:'1.2rem', fontSize:'var(--fs-small)', color:T.inkSoft, lineHeight:1.7}}>
                {DIp.early2025.measured.map(m=><li key={m}>{m}</li>)}
              </ul>
            </div>
            <div style={{padding:'1.2rem', background:T.bgAlt, borderRadius:12}}>
              <div style={{fontFamily:T.mono, fontSize:'var(--fs-label)', color:T.inkMute, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:'.6rem'}}>Verification ledger — as shipped</div>
              <ul style={{margin:0, paddingLeft:'1.2rem', fontSize:'var(--fs-small)', color:T.inkSoft, lineHeight:1.7}}>
                {DIp.early2025.pending.map(m=><li key={m}>{m}</li>)}
              </ul>
            </div>
          </div>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>Sources</h2>
          <p style={{...para, marginBottom:'1.2rem'}}>One canonical link per institution below. Series-level URLs and per-datapoint provenance live in <a href="https://github.com/deflation-index/deflation-index/blob/main/data/constants.json" target="_blank" rel="noopener" style={{color:T.accent, textDecoration:'underline', textDecorationThickness:1, textUnderlineOffset:'2px'}}>constants.json</a>.</p>
          <ul style={{listStyle:'none', padding:0, margin:0}}>
            {[
              ['Compute','Cost-of-computing record (period primaries)','https://en.wikipedia.org/wiki/Floating_point_operations_per_second'],
              ['Storage','Komorowski / Backblaze cost-per-GB','https://www.backblaze.com/blog/hard-drive-cost-per-gigabyte/'],
              ['Memory','McCallum series via Our World in Data','https://ourworldindata.org/grapher/historical-cost-of-computer-memory-and-storage'],
              ['Communications','DrPeering + TeleGeography — IP transit','https://resources.telegeography.com/ip-transit-pricing-data'],
              ['Energy','IRENA — Renewable Power Generation Costs','https://www.irena.org/Publications'],
              ['Transportation','BloombergNEF — Li-ion Battery Price Survey','https://about.bnef.com/blog/category/transportation/'],
              ['M2','Federal Reserve via FRED (M2SL)','https://fred.stlouisfed.org/series/M2SL'],
              ['CPI','U.S. Bureau of Labor Statistics, CPI-U annual averages (CUUR0000SA0)','https://data.bls.gov/timeseries/CUUR0000SA0'],
            ].map(([k,v,url])=>(
              <li key={k} className="di-cols-1to-fixL" style={{padding:'.85rem 0', borderBottom:`1px solid ${T.line}`, gap:'.4rem', alignItems:'baseline'}}>
                <span style={{fontFamily:T.font, fontWeight:500}}>{k}</span>
                <a href={url} target="_blank" rel="noopener" style={{fontFamily:T.mono, fontSize:'var(--fs-small)', color:T.inkSoft, textDecoration:'none'}}
                   onMouseEnter={e=>{e.currentTarget.style.color=T.accent;}}
                   onMouseLeave={e=>{e.currentTarget.style.color=T.inkSoft;}}>{v} <span style={{color:T.inkMute}}>↗</span></a>
              </li>
            ))}
          </ul>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>What it isn't</h2>
          <p style={para}>
            It is not a replacement for CPI. The Bureau of Labor Statistics measures what people actually pay; the Deflation Index measures what technology made possible. The two together tell a story — but they answer different questions.
          </p>
          <p style={para}>
            It is also not yet complete. The four sectors here are the first generation: computing, communications, energy, and lithium-ion batteries — input layers with the longest time series and the cleanest data. Healthcare, education, housing, and other sectors will follow as the data reaches the same standard. We'd rather wait for measurements we can defend than publish numbers we can't.
          </p>
          <p style={para}>
            When those sectors are added, they will measure the same thing the current four measure: the <em>technology input layer</em> of each sector — genomic sequencing cost, AI-assisted radiology per scan, online-learning cost-per-credit, modular-construction cost-per-square-foot — not insurance premiums, not tuition, not home prices. Those are what CPI measures. The gap between the two is what this index exists to make visible.
          </p>
          <p style={{...para, marginTop:'.8rem'}}>
            <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/methodology/INPUT_LAYER_PRINCIPLE.md" target="_blank" rel="noopener" style={{color:T.accent, textDecoration:'underline', textDecorationThickness:1, textUnderlineOffset:'2px', fontFamily:T.mono, fontSize:'var(--fs-small)'}}>
              → Why we measure inputs, not headline prices
            </a>
          </p>
        </RevealP>

        <RevealP>
          <h2 style={sectionTitle}>The correction, shipped</h2>
          <p style={para}>
            In July 2026 we audited our own index and found the published headline was too conservative: arithmetic averaging muted the fastest-falling components, several early-year series were back-extrapolations rather than measurements, and sector labels didn't match their construction. This release candidate is the fix — geometric averaging, single sourced metrics per sector, and series that start when measurement starts. The corrections cut both ways: computing got much deeper; energy's claim got smaller, because the honest series is shorter.
          </p>
          <p style={para}>
            The full audit — including the unflattering parts — is public, next to the data it criticizes. The retired arithmetic method is published alongside as a sensitivity. Numbers that survive that kind of scrutiny are the only kind worth publishing.
          </p>
          <p style={{...para, marginTop:'.8rem'}}>
            <a href="https://github.com/deflation-index/deflation-index/blob/main/docs/methodology/AUDIT_2026-07_COMPUTING_SERIES.md" target="_blank" rel="noopener" style={{color:T.accent, textDecoration:'underline', textDecorationThickness:1, textUnderlineOffset:'2px', fontFamily:T.mono, fontSize:'var(--fs-small)'}}>
              → Read the full audit
            </a>
          </p>
        </RevealP>
      </div>
    </div>
  );
}

window.AbundanceV2Sectors = SectorsIndexV2;
window.AbundanceV2Sector = SectorPageV2;
window.AbundanceV2Explore = ExploreV2;
window.AbundanceV2Method = MethodV2;
