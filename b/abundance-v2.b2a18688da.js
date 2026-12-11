const {
  useState,
  useEffect,
  useMemo
} = React;
const DI2 = window.DI;
const fmt2 = (v, plus = true) => window.DI.formatPercent(v, plus);
const compact = n => window.DI.formatCompact(n);
function Reveal({
  children,
  as = 'div',
  style = {}
}) {
  const Tag = as;
  return React.createElement(Tag, {
    style: style
  }, children);
}
const palettes = {
  paper: {
    bg: '#FBFAF7',
    bgAlt: '#FFFFFF',
    bgDeep: '#111316',
    ink: '#111316',
    inkSoft: '#55585F',
    inkMute: '#55585F',
    line: '#E3E1DB',
    accent: '#0B6E4F',
    accent2: '#B4380C',
    accentSoft: '#E8F6F0',
    di: '#0B6E4F',
    m2: '#55585F',
    cpi: '#B4380C'
  }
};
function makeTheme(paletteId) {
  const p = palettes[paletteId] || palettes.paper;
  return {
    ...p,
    font: "'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif",
    sans: "'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif",
    mono: "ui-monospace, 'Cascadia Code', 'SFMono-Regular', Menlo, monospace",
    grid: 'rgba(26,26,26,0.06)',
    tooltipBg: '#FFFFFF'
  };
}
function HeroPhone({
  T
}) {
  return React.createElement("svg", {
    viewBox: "0 0 320 380",
    style: {
      width: '100%',
      height: 'auto'
    }
  }, React.createElement("defs", null, React.createElement("radialGradient", {
    id: "phgGlow",
    cx: "50%",
    cy: "40%",
    r: "60%"
  }, React.createElement("stop", {
    offset: "0%",
    stopColor: T.accentSoft,
    stopOpacity: "0.95"
  }), React.createElement("stop", {
    offset: "100%",
    stopColor: T.accentSoft,
    stopOpacity: "0"
  }))), React.createElement("ellipse", {
    cx: "160",
    cy: "180",
    rx: "140",
    ry: "160",
    fill: "url(#phgGlow)"
  }), React.createElement("rect", {
    x: "98",
    y: "50",
    width: "124",
    height: "240",
    rx: "22",
    fill: T.ink
  }), React.createElement("rect", {
    x: "106",
    y: "64",
    width: "108",
    height: "212",
    rx: "14",
    fill: T.bgAlt
  }), React.createElement("rect", {
    x: "142",
    y: "62",
    width: "36",
    height: "10",
    rx: "5",
    fill: T.ink
  }), React.createElement("g", {
    transform: "translate(135, 105)"
  }, [8, 16, 26, 38, 52].map((h, i) => React.createElement("rect", {
    key: i,
    x: i * 11,
    y: 52 - h,
    width: "8",
    height: h,
    rx: "1.5",
    fill: i === 4 ? T.accent : T.accent2,
    opacity: 0.4 + i * 0.15
  }))), React.createElement("text", {
    x: "160",
    y: "200",
    textAnchor: "middle",
    fontFamily: T.font,
    fontSize: "34",
    fontWeight: "500",
    fill: T.ink
  }, "186 TB"), React.createElement("text", {
    x: "160",
    y: "222",
    textAnchor: "middle",
    fontFamily: T.mono,
    fontSize: "10",
    fill: T.inkMute,
    letterSpacing: ".1em"
  }, "FOR $100"), React.createElement("text", {
    x: "160",
    y: "252",
    textAnchor: "middle",
    fontFamily: T.sans,
    fontSize: "11",
    fill: T.inkMute
  }, "1998: 11 GB"), React.createElement("path", {
    d: "M 50 260 Q 100 280 160 240",
    fill: "none",
    stroke: T.accent,
    strokeWidth: "2.5",
    strokeDasharray: "4 4",
    opacity: "0.7"
  }), React.createElement("polygon", {
    points: "155,236 168,238 162,250",
    fill: T.accent
  }));
}
function HeroSolar({
  T
}) {
  return React.createElement("svg", {
    viewBox: "0 0 320 380",
    style: {
      width: '100%',
      height: 'auto'
    }
  }, React.createElement("defs", null, React.createElement("radialGradient", {
    id: "sunGlow",
    cx: "50%",
    cy: "35%",
    r: "50%"
  }, React.createElement("stop", {
    offset: "0%",
    stopColor: T.accent,
    stopOpacity: "0.45"
  }), React.createElement("stop", {
    offset: "100%",
    stopColor: T.accent,
    stopOpacity: "0"
  }))), React.createElement("ellipse", {
    cx: "160",
    cy: "160",
    rx: "140",
    ry: "140",
    fill: "url(#sunGlow)"
  }), React.createElement("circle", {
    cx: "160",
    cy: "120",
    r: "42",
    fill: T.accent
  }), Array.from({
    length: 12
  }).map((_, i) => {
    const a = i * 30 * Math.PI / 180;
    return React.createElement("line", {
      key: i,
      x1: 160 + Math.cos(a) * 52,
      y1: 120 + Math.sin(a) * 52,
      x2: 160 + Math.cos(a) * 68,
      y2: 120 + Math.sin(a) * 68,
      stroke: T.accent,
      strokeWidth: "3",
      strokeLinecap: "round"
    });
  }), React.createElement("g", {
    transform: "translate(80, 230) skewX(-8)"
  }, React.createElement("rect", {
    x: "0",
    y: "0",
    width: "160",
    height: "100",
    fill: T.ink,
    rx: "3"
  }), [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => React.createElement("rect", {
    key: r + '-' + c,
    x: 6 + c * 38,
    y: 6 + r * 23,
    width: "34",
    height: "19",
    fill: T.accent2,
    opacity: 0.55 + (r + c) * 0.05,
    rx: "1"
  })))), React.createElement("text", {
    x: "160",
    y: "356",
    textAnchor: "middle",
    fontFamily: T.font,
    fontSize: "22",
    fontWeight: "500",
    fill: T.ink
  }, "4\xA2/kWh"));
}
function HeroBattery({
  T
}) {
  const batt = DI2.sectors.find(s => s.id === 'transportation');
  const dropLabel = window.DI.formatPercent(batt.drop, false);
  const yrs = (DI2.dataEndMeasured || 2025) - (batt.dataStart || 2010);
  return React.createElement("svg", {
    viewBox: "0 0 320 380",
    style: {
      width: '100%',
      height: 'auto'
    }
  }, React.createElement("defs", null, React.createElement("radialGradient", {
    id: "bGlow",
    cx: "50%",
    cy: "50%",
    r: "55%"
  }, React.createElement("stop", {
    offset: "0%",
    stopColor: T.accent2,
    stopOpacity: "0.4"
  }), React.createElement("stop", {
    offset: "100%",
    stopColor: T.accent2,
    stopOpacity: "0"
  }))), React.createElement("ellipse", {
    cx: "160",
    cy: "190",
    rx: "140",
    ry: "150",
    fill: "url(#bGlow)"
  }), React.createElement("rect", {
    x: "60",
    y: "120",
    width: "180",
    height: "120",
    rx: "10",
    fill: T.ink
  }), React.createElement("rect", {
    x: "240",
    y: "155",
    width: "14",
    height: "50",
    rx: "3",
    fill: T.ink
  }), React.createElement("rect", {
    x: "68",
    y: "128",
    width: "164",
    height: "104",
    rx: "6",
    fill: T.bgAlt
  }), React.createElement("rect", {
    x: "68",
    y: "128",
    width: "155",
    height: "104",
    rx: "6",
    fill: T.accent2,
    opacity: "0.85"
  }), React.createElement("text", {
    x: "150",
    y: "190",
    textAnchor: "middle",
    fontFamily: T.font,
    fontSize: "28",
    fontWeight: "600",
    fill: T.bg
  }, "$108"), React.createElement("text", {
    x: "150",
    y: "210",
    textAnchor: "middle",
    fontFamily: T.mono,
    fontSize: "9",
    fill: T.bg,
    letterSpacing: ".1em",
    opacity: "0.85"
  }, "PER kWh \xB7 2025"), React.createElement("text", {
    x: "160",
    y: "290",
    textAnchor: "middle",
    fontFamily: T.mono,
    fontSize: "11",
    fill: T.inkMute
  }, "2010 \xB7 ~$1,000"), React.createElement("path", {
    d: "M 160 300 L 160 330",
    stroke: T.accent2,
    strokeWidth: "2",
    strokeLinecap: "round"
  }), React.createElement("polygon", {
    points: "155,322 165,322 160,335",
    fill: T.accent2
  }), React.createElement("text", {
    x: "160",
    y: "356",
    textAnchor: "middle",
    fontFamily: T.font,
    fontSize: "20",
    fontWeight: "500",
    fill: T.ink
  }, dropLabel, " in ", yrs, " yrs"));
}
function HeroChip({
  T
}) {
  return React.createElement("svg", {
    viewBox: "0 0 320 380",
    style: {
      width: '100%',
      height: 'auto'
    }
  }, React.createElement("defs", null, React.createElement("radialGradient", {
    id: "cGlow",
    cx: "50%",
    cy: "50%",
    r: "55%"
  }, React.createElement("stop", {
    offset: "0%",
    stopColor: T.accent2,
    stopOpacity: "0.4"
  }), React.createElement("stop", {
    offset: "100%",
    stopColor: T.accent2,
    stopOpacity: "0"
  }))), React.createElement("ellipse", {
    cx: "160",
    cy: "190",
    rx: "140",
    ry: "150",
    fill: "url(#cGlow)"
  }), React.createElement("rect", {
    x: "80",
    y: "110",
    width: "160",
    height: "160",
    rx: "10",
    fill: T.ink
  }), React.createElement("rect", {
    x: "92",
    y: "122",
    width: "136",
    height: "136",
    rx: "4",
    fill: T.accent2
  }), React.createElement("rect", {
    x: "108",
    y: "138",
    width: "104",
    height: "104",
    rx: "2",
    fill: T.ink
  }), [0, 1, 2, 3, 4].map(i => React.createElement("g", {
    key: i
  }, React.createElement("line", {
    x1: 120 + i * 16,
    y1: "138",
    x2: 120 + i * 16,
    y2: "242",
    stroke: T.accent,
    strokeWidth: "0.8",
    opacity: "0.6"
  }), React.createElement("line", {
    x1: "108",
    y1: 150 + i * 16,
    x2: "212",
    y2: 150 + i * 16,
    stroke: T.accent,
    strokeWidth: "0.8",
    opacity: "0.6"
  }))), React.createElement("text", {
    x: "160",
    y: "195",
    textAnchor: "middle",
    fontFamily: T.font,
    fontSize: "22",
    fontWeight: "600",
    fill: T.bg
  }, "1.4 PFLOPS"), React.createElement("text", {
    x: "160",
    y: "215",
    textAnchor: "middle",
    fontFamily: T.mono,
    fontSize: "9",
    fill: T.bg,
    letterSpacing: ".1em",
    opacity: "0.85"
  }, "FOR $100 \xB7 2025"), [0, 1, 2, 3, 4, 5].map(i => React.createElement("g", {
    key: i
  }, React.createElement("rect", {
    x: 92 + i * 24,
    y: "100",
    width: "8",
    height: "14",
    fill: T.ink
  }), React.createElement("rect", {
    x: 92 + i * 24,
    y: "266",
    width: "8",
    height: "14",
    fill: T.ink
  }))));
}
const HEROES = {
  computing: HeroChip,
  communications: HeroPhone,
  energy: HeroSolar,
  transportation: HeroBattery
};
function Dateline({
  T,
  parts = ['Early read', '2025 data']
}) {
  return React.createElement("span", {
    style: {
      display: 'inline-block',
      fontFamily: T.mono,
      fontSize: 'var(--fs-label)',
      letterSpacing: '.12em',
      textTransform: 'uppercase',
      color: T.inkMute,
      fontWeight: 500,
      lineHeight: 1.4
    }
  }, parts.map((p, i) => React.createElement(React.Fragment, {
    key: i
  }, i > 0 && React.createElement("span", {
    style: {
      margin: '0 .55rem',
      color: T.line
    },
    "aria-hidden": "true"
  }, "\xB7"), React.createElement("span", {
    style: i === 0 ? {
      color: T.ink,
      fontWeight: 600
    } : null
  }, p))));
}
const SUBSTACK_URL = 'https://deflationindex.substack.com';
function NewsletterForm({
  T
}) {
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const submit = e => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!ok) {
      setInvalid(true);
      return;
    }
    window.location.href = SUBSTACK_URL + '/subscribe?email=' + encodeURIComponent(email.trim());
  };
  return React.createElement("form", {
    onSubmit: submit,
    noValidate: true,
    style: {
      maxWidth: 420,
      margin: '0 auto'
    }
  }, React.createElement("div", {
    style: {
      display: 'flex',
      gap: '.5rem'
    }
  }, React.createElement("input", {
    type: "email",
    placeholder: "you@domain.com",
    value: email,
    "aria-label": "Email address",
    "aria-invalid": invalid,
    onChange: e => {
      setEmail(e.target.value);
      if (invalid) setInvalid(false);
    },
    style: {
      flex: 1,
      padding: '.85rem 1rem',
      border: `1px solid ${invalid ? T.accent : T.line}`,
      borderRadius: 999,
      background: T.bg,
      fontFamily: T.sans,
      fontSize: 'var(--fs-body)',
      outline: 'none',
      color: T.ink
    }
  }), React.createElement("button", {
    type: "submit",
    className: "di-tap",
    style: {
      padding: '.85rem 1.4rem',
      background: T.ink,
      color: '#F3F1EC',
      border: 'none',
      borderRadius: 999,
      fontFamily: T.sans,
      fontWeight: 500,
      cursor: 'pointer'
    }
  }, "Subscribe")), React.createElement("div", {
    style: {
      fontFamily: T.mono,
      fontSize: 'var(--fs-label)',
      color: invalid ? T.accent : T.inkMute,
      marginTop: '.6rem',
      letterSpacing: '.04em'
    }
  }, invalid ? 'That doesn’t look like an email address.' : 'Delivered via Substack. Unsubscribe anytime.'));
}
window.AbundanceV2NewsletterForm = NewsletterForm;
window.AbundanceV2SubstackUrl = SUBSTACK_URL;
function NavV2({
  route,
  nav,
  T,
  mobile = false
}) {
  const [page] = route.split('/');
  const L = [['/', 'Home'], ['/#ai', 'AI'], ['/sectors/', 'Sectors'], ['explore', 'Explore'], ['/method.html', "How it's built"]];
  const go = k => e => {
    if (k.startsWith('/')) return;
    e.preventDefault();
    nav(k);
  };
  const href = k => k.startsWith('/') ? k : '#/' + k;
  if (mobile) {
    return React.createElement("div", {
      className: "di-show-mobile",
      style: {
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: T.bg,
        borderTop: `1px solid ${T.line}`,
        padding: '.4rem .4rem max(.7rem, env(safe-area-inset-bottom))',
        justifyContent: 'space-around'
      }
    }, L.map(([k, lbl]) => React.createElement("a", {
      key: k,
      href: href(k),
      onClick: go(k),
      className: "di-tap",
      style: {
        border: 'none',
        background: 'transparent',
        color: page === k ? T.accent : T.inkMute,
        textDecoration: 'none',
        fontFamily: T.sans,
        fontSize: 'var(--fs-label)',
        fontWeight: 600,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        padding: '.4rem .25rem',
        cursor: 'pointer',
        flex: '1 1 0',
        minWidth: 0
      }
    }, React.createElement("span", {
      style: {
        width: 5,
        height: 5,
        borderRadius: '50%',
        background: page === k ? T.accent : 'transparent'
      }
    }), lbl)));
  }
  return React.createElement("nav", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(12px) saturate(160%)',
      borderBottom: `1px solid ${T.line}`
    }
  }, React.createElement("div", {
    style: {
      maxWidth: 1200,
      margin: '0 auto',
      padding: '.85rem 1.25rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '1rem'
    }
  }, React.createElement("a", {
    href: "/",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '.55rem',
      textDecoration: 'none',
      color: T.ink,
      fontFamily: T.font,
      fontWeight: 500,
      fontSize: 'var(--fs-h1)',
      minWidth: 0
    }
  }, React.createElement("img", {
    src: "/assets/logo/di_logo_no_border.svg",
    alt: "",
    style: {
      height: 32,
      width: 32,
      display: 'block',
      borderRadius: 6,
      flexShrink: 0
    }
  }), React.createElement("span", {
    style: {
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, "The Deflation Index")), React.createElement("div", {
    className: "di-hide-mobile",
    style: {
      alignItems: 'center',
      gap: '.4rem'
    }
  }, React.createElement("div", {
    style: {
      display: 'flex',
      gap: '.3rem',
      background: T.bgAlt,
      padding: 4,
      borderRadius: 999
    }
  }, L.map(([k, lbl]) => React.createElement("a", {
    key: k,
    href: href(k),
    onClick: go(k),
    style: {
      textDecoration: 'none',
      fontFamily: T.sans,
      fontSize: 'var(--fs-small)',
      padding: '.45rem .85rem',
      borderRadius: 999,
      background: page === k ? T.ink : 'transparent',
      color: page === k ? '#F3F1EC' : T.inkSoft,
      fontWeight: 500
    }
  }, lbl))))));
}
function DollarIcon({
  id,
  T
}) {
  const s = {
    width: 38,
    height: 38,
    display: 'block'
  };
  if (id === 'data') return React.createElement("svg", {
    viewBox: "0 0 38 38",
    style: s,
    "aria-hidden": "true"
  }, [9, 15, 22, 30].map((h, i) => React.createElement("rect", {
    key: i,
    x: 4 + i * 8.5,
    y: 33 - h,
    width: "6",
    height: h,
    rx: "1.5",
    fill: i === 3 ? T.accent : T.accent2,
    opacity: 0.55 + i * 0.15
  })));
  if (id === 'compute') return React.createElement("svg", {
    viewBox: "0 0 38 38",
    style: s,
    "aria-hidden": "true"
  }, React.createElement("rect", {
    x: "7",
    y: "7",
    width: "24",
    height: "24",
    rx: "3",
    fill: T.ink
  }), React.createElement("rect", {
    x: "12",
    y: "12",
    width: "14",
    height: "14",
    rx: "1.5",
    fill: T.accent2
  }), [0, 1, 2].map(i => React.createElement("g", {
    key: i
  }, React.createElement("rect", {
    x: 11 + i * 7,
    y: "2",
    width: "3",
    height: "4",
    fill: T.ink
  }), React.createElement("rect", {
    x: 11 + i * 7,
    y: "32",
    width: "3",
    height: "4",
    fill: T.ink
  }), React.createElement("rect", {
    x: "2",
    y: 11 + i * 7,
    width: "4",
    height: "3",
    fill: T.ink
  }), React.createElement("rect", {
    x: "32",
    y: 11 + i * 7,
    width: "4",
    height: "3",
    fill: T.ink
  }))));
  if (id === 'solar') return React.createElement("svg", {
    viewBox: "0 0 38 38",
    style: s,
    "aria-hidden": "true"
  }, React.createElement("circle", {
    cx: "19",
    cy: "19",
    r: "8",
    fill: T.accent
  }), Array.from({
    length: 8
  }).map((_, i) => {
    const a = i * 45 * Math.PI / 180;
    return React.createElement("line", {
      key: i,
      x1: 19 + Math.cos(a) * 11,
      y1: 19 + Math.sin(a) * 11,
      x2: 19 + Math.cos(a) * 15,
      y2: 19 + Math.sin(a) * 15,
      stroke: T.accent,
      strokeWidth: "2.5",
      strokeLinecap: "round"
    });
  }));
  return React.createElement("svg", {
    viewBox: "0 0 38 38",
    style: s,
    "aria-hidden": "true"
  }, React.createElement("rect", {
    x: "3",
    y: "12",
    width: "28",
    height: "14",
    rx: "3",
    fill: T.ink
  }), React.createElement("rect", {
    x: "31",
    y: "16",
    width: "4",
    height: "6",
    rx: "1.5",
    fill: T.ink
  }), React.createElement("rect", {
    x: "6",
    y: "15",
    width: "19",
    height: "8",
    rx: "1.5",
    fill: T.accent2
  }));
}
function ThenNowV2({
  entry,
  T,
  onClick
}) {
  return React.createElement("button", {
    onClick: onClick,
    style: {
      display: 'block',
      textAlign: 'left',
      width: '100%',
      background: T.bg,
      border: `2px solid ${T.line}`,
      borderRadius: 20,
      padding: '1.7rem 1.5rem',
      position: 'relative',
      cursor: 'pointer',
      transition: 'border-color .25s',
      fontFamily: T.sans,
      color: T.ink
    },
    onMouseEnter: e => {
      e.currentTarget.style.borderColor = T.accent;
    },
    onMouseLeave: e => {
      e.currentTarget.style.borderColor = T.line;
    }
  }, React.createElement("div", {
    style: {
      marginBottom: '.7rem',
      lineHeight: 1
    }
  }, React.createElement(DollarIcon, {
    id: entry.id,
    T: T
  })), React.createElement("div", {
    style: {
      fontFamily: T.font,
      fontSize: 'var(--fs-h3)',
      fontWeight: 500,
      letterSpacing: '-.005em',
      marginBottom: '1rem'
    }
  }, entry.label), React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      gap: '.6rem',
      alignItems: 'center'
    }
  }, React.createElement("div", null, React.createElement("div", {
    style: {
      fontFamily: T.mono,
      fontSize: 'var(--fs-label)',
      letterSpacing: '.1em',
      textTransform: 'uppercase',
      color: T.inkMute
    }
  }, entry.baseYear || 1990), React.createElement("div", {
    style: {
      fontFamily: T.font,
      fontSize: 'var(--fs-h3)',
      fontWeight: 500,
      color: T.inkSoft,
      marginTop: '.15rem'
    }
  }, compact(entry.then), " ", React.createElement("span", {
    style: {
      fontSize: 'var(--fs-small)',
      color: T.inkMute
    }
  }, entry.unit))), React.createElement("div", {
    style: {
      color: T.accent,
      fontSize: 'var(--fs-h3)'
    }
  }, "\u2192"), React.createElement("div", null, React.createElement("div", {
    style: {
      fontFamily: T.mono,
      fontSize: 'var(--fs-label)',
      letterSpacing: '.1em',
      textTransform: 'uppercase',
      color: T.accent2
    }
  }, "2025"), React.createElement("div", {
    style: {
      fontFamily: T.font,
      fontSize: 'var(--fs-h3)',
      fontWeight: 600,
      color: T.accent2,
      marginTop: '.15rem'
    }
  }, compact(entry.now), " ", React.createElement("span", {
    style: {
      fontSize: 'var(--fs-small)',
      color: T.inkMute
    }
  }, entry.unit)))), React.createElement("div", {
    className: "di-cols-1to2",
    style: {
      marginTop: '1rem',
      fontSize: 'var(--fs-small)',
      color: T.inkMute,
      lineHeight: 1.5,
      gap: '.5rem'
    }
  }, React.createElement("div", null, entry.thenText), React.createElement("div", {
    style: {
      color: T.accent2
    }
  }, entry.nowText)), React.createElement("div", {
    style: {
      position: 'absolute',
      top: 18,
      right: 18,
      background: T.bgDeep,
      color: T.bg,
      padding: '.3rem .8rem',
      borderRadius: 999,
      fontFamily: T.mono,
      fontSize: 'var(--fs-label)',
      fontWeight: 700,
      letterSpacing: '.04em'
    }
  }, entry.id === 'computing' || entry.id === 'compute' ? 'varies' : '×' + compact(entry.now / entry.then)));
}
window.AbundanceV2Theme = makeTheme;
window.AbundanceV2Nav = NavV2;
window.AbundanceV2Dateline = Dateline;
window.AbundanceV2Reveal = Reveal;
window.AbundanceV2Heroes = HEROES;
window.AbundanceV2Palettes = palettes;