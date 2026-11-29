'use client';

import React from 'react';

export function GullukChartBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full object-cover"
        viewBox="0 0 1000 1600"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle grid pattern */}
          <pattern id="gulluk-coord-grid" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="50" cy="50" r="1.2" className="fill-slate-600/25 dark:fill-white/10" />
            <path
              d="M 100 0 L 0 0 0 100"
              fill="none"
              className="stroke-slate-500/15 dark:stroke-white/5"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>

        {/* Base Grid Layer */}
        <rect width="1000" height="1600" fill="url(#gulluk-coord-grid)" />

        {/* =========================================================================
            GÜLLÜK KÖRFEZİ (GULLUK GULF) BATHYMETRIC DEPTH ISOBARS
            Aegean Coast, Turkey · 37°15'N 027°32'E
            ========================================================================= */}

        {/* 5m Coastal Shoal Contour (Dotted) */}
        <g className="stroke-sky-600/30 dark:stroke-sky-400/25 fill-none" strokeLinecap="round">
          <path
            d="M 950 150 C 850 200, 780 320, 820 450 C 860 580, 920 700, 900 850 C 880 980, 800 1100, 850 1250 C 890 1370, 950 1480, 1000 1520"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M 150 0 C 180 180, 240 320, 210 480 C 180 620, 120 740, 140 900 C 160 1050, 220 1200, 200 1380 C 180 1480, 150 1550, 100 1600"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </g>

        {/* 10m Isobar */}
        <path
          d="M 910 120 C 800 180, 720 300, 760 460 C 800 600, 860 740, 840 900 C 820 1040, 740 1160, 790 1320 C 830 1440, 900 1540, 960 1600"
          className="stroke-sky-700/35 dark:stroke-sky-400/30 fill-none"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* 20m Isobar (Inner Güllük Shelf) */}
        <path
          d="M 850 80 C 720 150, 640 280, 680 480 C 720 640, 780 790, 750 970 C 720 1120, 620 1240, 680 1400 C 720 1500, 820 1580, 900 1600"
          className="stroke-sky-800/40 dark:stroke-sky-400/35 fill-none"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* 30m Isobar */}
        <path
          d="M 770 40 C 630 120, 530 260, 580 500 C 620 700, 690 850, 640 1060 C 600 1220, 480 1320, 550 1480 C 600 1550, 700 1600, 760 1600"
          className="stroke-sky-800/45 dark:stroke-cyan-400/35 fill-none"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* 50m Isobar (Central Güllük Deep Basin) */}
        <path
          d="M 670 0 C 510 90, 400 240, 460 520 C 510 740, 580 910, 520 1140 C 470 1310, 320 1400, 400 1560 C 420 1590, 450 1600, 480 1600"
          className="stroke-sky-900/45 dark:stroke-cyan-300/40 fill-none"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* 70m Isobar (Outer Trench to Aegean Entrance) */}
        <path
          d="M 550 0 C 390 70, 270 220, 330 540 C 380 780, 460 970, 390 1220 C 330 1400, 180 1480, 240 1600"
          className="stroke-sky-900/50 dark:stroke-cyan-300/45 fill-none"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* 100m Deep Aegean Shelf Trench (Far West Entrance) */}
        <path
          d="M 420 0 C 260 50, 140 200, 200 560 C 250 820, 330 1030, 250 1300 C 190 1480, 50 1540, 0 1580"
          className="stroke-sky-950/50 dark:stroke-cyan-200/45 fill-none"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Toprak Ada Shoal Ring (37°17'N 027°22'E) */}
        <g className="stroke-sky-700/40 dark:stroke-sky-400/35 fill-none">
          <ellipse cx="280" cy="380" rx="65" ry="45" strokeWidth="1.5" strokeDasharray="6 3" />
          <ellipse cx="280" cy="380" rx="35" ry="25" strokeWidth="1.8" />
          <path d="M 270 375 L 290 385 M 290 375 L 270 385" strokeWidth="1.5" />
        </g>

        {/* Iasos / Kıyıkışlacık Bank Contour (North Inner Güllük) */}
        <path
          d="M 680 220 C 740 190, 830 210, 880 260 C 920 310, 900 370, 840 390 C 780 400, 700 370, 660 320 C 630 280, 650 240, 680 220 Z"
          className="stroke-sky-700/40 dark:stroke-sky-400/35 fill-none"
          strokeWidth="1.6"
        />

        {/* =========================================================================
            BATHYMETRIC DEPTH LABELS (ON CONTOUR PATHS)
            ========================================================================= */}
        <g className="fill-sky-950/60 dark:fill-sky-200/50 font-mono text-[12px] font-bold select-none">
          <text x="890" y="320" transform="rotate(70 890 320)">10m</text>
          <text x="810" y="480" transform="rotate(65 810 480)">20m</text>
          <text x="710" y="650" transform="rotate(60 710 650)">30m</text>
          <text x="590" y="820" transform="rotate(58 590 820)">50m</text>
          <text x="470" y="1020" transform="rotate(55 470 1020)">70m</text>
          <text x="330" y="1180" transform="rotate(50 330 1180)">100m</text>

          {/* Secondary repeat depth readings */}
          <text x="825" y="1200" transform="rotate(68 825 1200)">20m</text>
          <text x="690" y="1320" transform="rotate(62 690 1320)">30m</text>
          <text x="535" y="1390" transform="rotate(52 535 1390)">50m</text>
        </g>

        {/* =========================================================================
            NAUTICAL SOUNDINGS (WATER DEPTHS ACROSS GÜLLÜK GULF)
            Classic Admiralty Nautical Chart Subscript Format
            ========================================================================= */}
        <g className="fill-slate-800/60 dark:fill-slate-200/45 font-sans font-semibold text-[13px] italic select-none">
          {/* Inner Bay / Port Approaches */}
          <text x="850" y="240">8<tspan fontSize="9" dy="3">4</tspan></text>
          <text x="760" y="350">14<tspan fontSize="9" dy="3">2</tspan></text>
          <text x="870" y="580">12<tspan fontSize="9" dy="3">8</tspan></text>
          <text x="740" y="540">22</text>
          <text x="840" y="780">18<tspan fontSize="9" dy="3">5</tspan></text>

          {/* Central Basin */}
          <text x="650" y="450">32<tspan fontSize="9" dy="3">4</tspan></text>
          <text x="620" y="720">44</text>
          <text x="710" y="920">36<tspan fontSize="9" dy="3">8</tspan></text>
          <text x="540" y="620">56</text>
          <text x="580" y="960">48<tspan fontSize="9" dy="3">2</tspan></text>
          <text x="640" y="1180">38</text>

          {/* Deep Western Outer Channel */}
          <text x="440" y="480">68<tspan fontSize="9" dy="3">5</tspan></text>
          <text x="480" y="820">64</text>
          <text x="410" y="1120">78<tspan fontSize="9" dy="3">2</tspan></text>
          <text x="320" y="780">88</text>
          <text x="240" y="980">96<tspan fontSize="9" dy="3">4</tspan></text>
          <text x="180" y="1240">108</text>
          <text x="360" y="1420">72</text>
          <text x="460" y="1520">54<tspan fontSize="9" dy="3">6</tspan></text>
        </g>

        {/* =========================================================================
            NAVAL AIDS & MARITIME LANDMARKS (GÜLLÜK GULF)
            ========================================================================= */}
        <g className="stroke-slate-800/60 dark:stroke-sky-300/50 fill-none" strokeLinecap="round" strokeLinejoin="round">
          {/* Compass Rose / Navigation Crosshair at top right (820, 100) */}
          <g>
            <circle cx="820" cy="100" r="34" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="820" cy="100" r="8" strokeWidth="1.2" />
            <line x1="820" y1="55" x2="820" y2="145" strokeWidth="1.8" />
            <line x1="775" y1="100" x2="865" y2="100" strokeWidth="1.8" />
            <polygon points="820,50 814,68 826,68" className="fill-slate-800/80 dark:fill-sky-300/80 stroke-none" />
            <text x="815" y="42" className="fill-slate-800/80 dark:fill-sky-200/90 font-sans font-black text-[12px] stroke-none">N</text>
          </g>

          {/* Güllük Port Anchorage Symbol (Demir Yeri) at (780, 480) */}
          <g>
            <circle cx="780" cy="468" r="3.5" strokeWidth="1.5" />
            <line x1="780" y1="472" x2="780" y2="492" strokeWidth="2" />
            <line x1="771" y1="478" x2="789" y2="478" strokeWidth="2" />
            <path d="M 770 488 Q 780 498 790 488" strokeWidth="2" />
            <text x="796" y="488" className="fill-slate-800/70 dark:fill-sky-200/70 font-mono font-bold text-[10px] stroke-none">⚓ GÜLLÜK DEMİR</text>
          </g>

          {/* Güllük Port Light Beacon at (890, 420) */}
          <g>
            <circle cx="890" cy="420" r="5" className="fill-amber-500/40" strokeWidth="1.5" />
            <line x1="890" y1="410" x2="890" y2="430" strokeWidth="1.5" />
            <line x1="880" y1="420" x2="900" y2="420" strokeWidth="1.5" />
            <text x="906" y="424" className="fill-amber-600/80 dark:fill-amber-400/80 font-mono font-bold text-[10px] stroke-none">Fl.W.5s 12m 8M</text>
          </g>

          {/* Toprak Ada Cardinal Buoy / Light at (280, 380) */}
          <g>
            <line x1="280" y1="365" x2="280" y2="395" strokeWidth="1.8" />
            <polygon points="280,362 274,372 286,372" className="fill-slate-800/70 dark:fill-sky-300/70" strokeWidth="1" />
            <polygon points="280,380 274,372 286,372" className="fill-slate-800/70 dark:fill-sky-300/70" strokeWidth="1" />
            <text x="294" y="375" className="fill-slate-800/70 dark:fill-sky-200/70 font-mono font-bold text-[10px] stroke-none">TOPRAK ADA Fl(3) 10s</text>
          </g>

          {/* Submerged Danger Rock Crosses */}
          <g>
            <line x1="715" y1="280" x2="729" y2="280" strokeWidth="1.8" />
            <line x1="722" y1="273" x2="722" y2="287" strokeWidth="1.8" />
            <circle cx="722" cy="280" r="8" strokeWidth="1" strokeDasharray="2 2" />

            <line x1="195" y1="710" x2="209" y2="710" strokeWidth="1.8" />
            <line x1="202" y1="703" x2="202" y2="717" strokeWidth="1.8" />
            <circle cx="202" cy="710" r="8" strokeWidth="1" strokeDasharray="2 2" />
          </g>
        </g>

        {/* =========================================================================
            GÜLLÜK GULF GEOGRAPHIC CHART TITLES & COORDINATE TICKS
            ========================================================================= */}
        <g className="fill-slate-700/50 dark:fill-slate-300/35 font-mono select-none">
          {/* Main Chart Watermark in Gulf Center */}
          <g transform="translate(480, 680) rotate(-22)">
            <text x="0" y="0" textAnchor="middle" className="text-[20px] font-black tracking-[0.25em] opacity-40">
              GÜLLÜK KÖRFEZİ
            </text>
            <text x="0" y="24" textAnchor="middle" className="text-[11px] font-bold tracking-[0.18em] opacity-30">
              MANDALYA GULF · BATHYMETRIC CONTOURS
            </text>
            <text x="0" y="44" textAnchor="middle" className="text-[9px] font-semibold tracking-wider opacity-25">
              DEPTHS IN METERS · WGS 84
            </text>
          </g>

          {/* Geographic Coordinates on Margins */}
          <text x="30" y="140" className="text-[11px] font-bold">37°20.0&apos;N</text>
          <text x="30" y="650" className="text-[11px] font-bold">37°15.0&apos;N</text>
          <text x="30" y="1150" className="text-[11px] font-bold">37°10.0&apos;N</text>
          <text x="30" y="1560" className="text-[11px] font-bold">37°05.0&apos;N</text>

          <text x="220" y="35" className="text-[11px] font-bold">027°25.0&apos;E</text>
          <text x="550" y="35" className="text-[11px] font-bold">027°32.5&apos;E</text>
          <text x="820" y="35" className="text-[11px] font-bold">027°40.0&apos;E</text>
        </g>
      </svg>
    </div>
  );
}
