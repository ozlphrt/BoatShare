'use client';

import React from 'react';

/**
 * Authentic Güllük Gulf (Güllük Körfezi / Mandalya Körfezi)
 * Hydrographic Chart Background
 * Aegean Coast, Turkey · 37°15'N 027°32'E
 * 
 * Scaled to display the entire bay:
 * - North: Didim & Akbük Körfezi
 * - East: Kazıklı, Kıyıkışlacık (Iasos), Güllük Port
 * - South: Salih Adası & Bodrum Peninsula (Torba, Türkbükü, Gündoğan, Yalıkavak)
 * - West: Aegean Sea entrance & Toprak Adası
 * 
 * Designed as a subtle, sophisticated marine watermark.
 */
export function GullukChartBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full object-cover"
        viewBox="0 0 600 960"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle hydrographic coordinate matrix */}
          <pattern id="gulluk-subtle-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="0.6" className="fill-slate-600/10 dark:fill-white/5" />
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              className="stroke-slate-500/5 dark:stroke-white/3"
              strokeWidth="0.4"
            />
          </pattern>
        </defs>

        {/* Base Grid */}
        <rect width="600" height="960" fill="url(#gulluk-subtle-grid)" />

        {/* =========================================================================
            COASTLINE (GÜLLÜK KÖRFEZİ / MANDALYA GULF PERIMETER)
            Subtle fine line indicating land / sea boundary
            ========================================================================= */}
        <g className="stroke-slate-600/15 dark:stroke-slate-400/10 fill-none" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Northern Coast: Didim to Akbük to Kazıklı */}
          <path d="M 40 110 C 90 100, 140 120, 180 110 C 220 100, 260 115, 300 130 C 340 145, 380 135, 420 150 C 470 170, 510 190, 540 230 C 560 260, 550 300, 520 320 C 490 340, 510 380, 540 410" />

          {/* Eastern Coast: Kıyıkışlacık (Iasos) and Güllük Port */}
          <path d="M 540 410 C 565 435, 575 470, 550 500 C 525 530, 535 565, 560 590 C 570 605, 575 625, 565 645 C 550 670, 520 685, 495 700" />

          {/* Southern Coast: Bodrum Peninsula (Torba, Türkbükü, Gündoğan to Yalıkavak) */}
          <path d="M 495 700 C 450 725, 410 735, 360 740 C 310 745, 260 760, 220 775 C 170 795, 120 810, 70 825" />
        </g>

        {/* =========================================================================
            ISLANDS (SALİH ADASI & TOPRAK ADASI)
            ========================================================================= */}
        <g className="stroke-slate-500/20 dark:stroke-slate-400/12 fill-none" strokeWidth="0.75" strokeLinejoin="round">
          {/* Salih Adası (South-East in Gulf, off Güvercinlik/Torba) */}
          <path d="M 410 650 C 425 640, 445 645, 450 660 C 455 675, 435 690, 420 685 C 405 680, 395 660, 410 650 Z" />
          <text x="430" y="698" className="font-mono text-[7px] font-bold fill-slate-500/20 dark:fill-slate-400/15 tracking-wider" textAnchor="middle">
            SALİH ADASI
          </text>

          {/* Toprak Adası (Outer Gulf / Mouth Entrance) */}
          <path d="M 120 460 C 132 452, 145 456, 148 468 C 150 480, 138 490, 126 486 C 114 482, 108 468, 120 460 Z" />
          <text x="134" y="500" className="font-mono text-[7px] font-bold fill-slate-500/20 dark:fill-slate-400/15 tracking-wider" textAnchor="middle">
            TOPRAK ADA
          </text>

          {/* İkiz Adalar / Small reef islets */}
          <circle cx="490" cy="460" r="2" />
          <circle cx="498" cy="466" r="1.5" />
        </g>

        {/* =========================================================================
            BATHYMETRIC DEPTH ISOBARS (CONTOURS)
            Subtle nested curves filling the entire Güllük Bay
            ========================================================================= */}

        {/* 5m Coastal Shoal Contour (Dotted, fine) */}
        <g className="stroke-sky-600/14 dark:stroke-sky-400/8 fill-none" strokeLinecap="round" strokeDasharray="3 3" strokeWidth="0.65">
          {/* North 5m shelf */}
          <path d="M 50 125 C 100 115, 150 135, 190 125 C 230 115, 270 130, 310 145 C 350 160, 390 150, 430 165 C 475 185, 510 205, 530 240 C 545 265, 535 295, 510 315 C 480 335, 498 375, 528 405" />
          {/* East / South 5m shelf */}
          <path d="M 528 405 C 550 430, 560 465, 538 495 C 515 522, 522 555, 548 580 C 558 595, 560 615, 550 635 C 538 658, 510 672, 485 688 C 442 712, 402 722, 355 728 C 305 733, 258 748, 218 762 C 168 782, 120 798, 75 812" />
        </g>

        {/* 10m Depth Isobar */}
        <path
          d="M 60 145 C 120 135, 180 155, 220 145 C 260 135, 300 150, 340 168 C 380 185, 420 178, 460 195 C 495 215, 520 240, 510 275 C 498 305, 475 325, 495 365 C 515 405, 540 445, 522 485 C 500 515, 505 545, 530 572 C 538 588, 540 605, 530 622 C 518 642, 492 658, 468 672 C 430 695, 390 705, 348 710 C 300 715, 252 730, 212 745 C 165 765, 120 780, 80 795"
          className="stroke-sky-600/15 dark:stroke-sky-400/9 fill-none"
          strokeWidth="0.7"
          strokeLinecap="round"
        />

        {/* 20m Depth Isobar */}
        <path
          d="M 75 175 C 140 165, 205 185, 245 175 C 285 165, 325 180, 365 200 C 405 218, 442 215, 475 235 C 500 255, 495 285, 475 310 C 455 335, 460 375, 482 415 C 505 455, 512 488, 490 520 C 470 545, 475 568, 498 592 C 505 605, 505 618, 495 632 C 482 650, 460 662, 435 675 C 398 692, 360 700, 320 705 C 275 710, 230 722, 192 735 C 150 752, 110 768, 75 780"
          className="stroke-sky-600/16 dark:stroke-cyan-400/10 fill-none"
          strokeWidth="0.75"
          strokeLinecap="round"
        />

        {/* 30m Depth Isobar */}
        <path
          d="M 90 215 C 160 205, 225 225, 265 215 C 305 205, 345 222, 385 242 C 420 260, 450 262, 465 285 C 478 308, 458 335, 440 360 C 420 388, 428 425, 448 465 C 470 505, 472 532, 452 560 C 432 582, 435 602, 455 622 C 460 632, 455 642, 445 650 C 430 662, 410 670, 385 680 C 350 692, 315 698, 280 700 C 240 702, 200 712, 165 722 C 130 735, 95 748, 65 760"
          className="stroke-sky-600/18 dark:stroke-cyan-400/11 fill-none"
          strokeWidth="0.8"
          strokeLinecap="round"
        />

        {/* 50m Depth Isobar (Central Güllük Deep Basin) */}
        <path
          d="M 110 270 C 180 260, 245 278, 285 268 C 325 258, 360 275, 395 295 C 422 312, 438 325, 435 348 C 430 372, 408 395, 392 425 C 375 455, 382 485, 400 518 C 418 550, 415 572, 398 595 C 382 612, 375 628, 388 642 C 375 650, 355 658, 332 665 C 300 672, 270 675, 240 675 C 205 675, 172 682, 142 690 C 112 700, 82 712, 55 722"
          className="stroke-sky-600/20 dark:stroke-cyan-300/12 fill-none"
          strokeWidth="0.85"
          strokeLinecap="round"
        />

        {/* 70m Depth Isobar (Channel exiting to Aegean Sea) */}
        <path
          d="M 130 330 C 195 320, 255 338, 295 330 C 335 322, 365 338, 385 358 C 400 375, 402 392, 390 410 C 375 432, 355 452, 345 478 C 335 505, 342 530, 355 558 C 368 585, 362 602, 348 618 C 332 632, 315 640, 290 645 C 260 650, 230 652, 202 650 C 172 648, 145 655, 120 662 C 95 670, 70 680, 48 690"
          className="stroke-sky-700/22 dark:stroke-cyan-300/13 fill-none"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* 90m Trench at Gulf Mouth Entrance */}
        <path
          d="M 150 390 C 205 385, 258 400, 290 395 C 320 390, 340 405, 350 422 C 360 440, 345 460, 325 480 C 305 502, 308 525, 318 548 C 328 570, 320 588, 305 600 C 285 612, 265 618, 242 620 C 218 622, 192 620, 168 620 C 142 620, 118 625, 95 632 C 72 638, 50 648, 32 655"
          className="stroke-sky-700/24 dark:stroke-cyan-200/14 fill-none"
          strokeWidth="0.95"
          strokeLinecap="round"
        />

        {/* =========================================================================
            DEPTH LABELS (METERS) ALONG CONTOURS
            ========================================================================= */}
        <g className="font-mono text-[7px] font-bold fill-slate-500/25 dark:fill-slate-400/15 select-none">
          <text x="350" y="164" transform="rotate(12 350 164)">10m</text>
          <text x="370" y="196" transform="rotate(14 370 196)">20m</text>
          <text x="390" y="238" transform="rotate(15 390 238)">30m</text>
          <text x="400" y="292" transform="rotate(18 400 292)">50m</text>
          <text x="382" y="352" transform="rotate(22 382 352)">70m</text>
          <text x="345" y="418" transform="rotate(25 345 418)">90m</text>

          <text x="280" y="707" transform="rotate(-3 280 707)">30m</text>
          <text x="320" y="702" transform="rotate(-4 320 702)">20m</text>
          <text x="350" y="714" transform="rotate(-6 350 714)">10m</text>
        </g>

        {/* =========================================================================
            BATHYMETRIC SOUNDINGS (WATER DEPTHS IN METERS)
            Subtle italic depth soundings across the bay floor
            ========================================================================= */}
        <g className="font-sans text-[8px] italic font-semibold fill-slate-500/25 dark:fill-slate-400/14 select-none">
          {/* Akbük / Northern inner waters */}
          <text x="300" y="180">8<tspan fontSize="5" dy="2">4</tspan></text>
          <text x="430" y="210">14<tspan fontSize="5" dy="2">2</tspan></text>
          <text x="480" y="280">18</text>

          {/* Iasos / Kıyıkışlacık bay */}
          <text x="490" y="380">12<tspan fontSize="5" dy="2">6</tspan></text>
          <text x="510" y="450">9<tspan fontSize="5" dy="2">8</tspan></text>

          {/* Güllük Port Approach & Anchorage */}
          <text x="500" y="540">16<tspan fontSize="5" dy="2">5</tspan></text>
          <text x="475" y="615">22</text>
          <text x="430" y="630">27</text>

          {/* Central Deep Basin */}
          <text x="330" y="280">34</text>
          <text x="360" y="325">46<tspan fontSize="5" dy="2">5</tspan></text>
          <text x="310" y="365">62</text>
          <text x="260" y="420">78</text>
          <text x="210" y="460">88<tspan fontSize="5" dy="2">4</tspan></text>
          <text x="180" y="520">94</text>

          {/* South Gulf / Torba & Salih Channel */}
          <text x="360" y="670">28</text>
          <text x="310" y="675">32<tspan fontSize="5" dy="2">2</tspan></text>
          <text x="250" y="685">42</text>
          <text x="190" y="700">56</text>
        </g>

        {/* =========================================================================
            GEOGRAPHIC NAMES & LANDMARKS
            Authentic, discreet chart typography
            ========================================================================= */}
        <g className="font-sans font-extrabold select-none">
          {/* Main Bay Title */}
          <g className="opacity-15 dark:opacity-10">
            <text x="280" y="490" className="text-[13px] fill-slate-700 dark:fill-slate-300 tracking-[0.25em]" textAnchor="middle">
              GÜLLÜK KÖRFEZİ
            </text>
            <text x="280" y="506" className="text-[7.5px] font-mono fill-slate-600 dark:fill-slate-400 tracking-[0.18em]" textAnchor="middle">
              (MANDALYA GULF · AEGEAN SEA)
            </text>
          </g>

          {/* Coastal Place Names */}
          <g className="text-[7px] fill-slate-600/25 dark:fill-slate-400/15 tracking-wider">
            {/* North */}
            <text x="90" y="95">DİDİM</text>
            <text x="320" y="115">AKBÜK</text>
            <text x="480" y="175">KAZIKLI</text>

            {/* East */}
            <text x="515" y="370">KIYIKIŞLACIK (IASOS)</text>
            <text x="525" y="570">⚓ GÜLLÜK</text>

            {/* South (Bodrum Peninsula) */}
            <text x="410" y="725">TORBA</text>
            <text x="290" y="750">TÜRKBÜKÜ</text>
            <text x="190" y="775">GÜNDOĞAN</text>
            <text x="75" y="810">YALIKAVAK</text>
          </g>
        </g>

        {/* =========================================================================
            NAUTICAL AIDS (BEACON, BUOY, LIGHT, COMPASS ROSE)
            ========================================================================= */}
        <g className="stroke-slate-600/20 dark:stroke-slate-400/12 fill-none" strokeLinecap="round" strokeLinejoin="round">
          {/* Compass Rose at mouth entrance (Top-Left 80, 220) */}
          <g opacity="0.2">
            <circle cx="80" cy="220" r="28" strokeWidth="0.6" strokeDasharray="2 3" />
            <circle cx="80" cy="220" r="6" strokeWidth="0.6" />
            <line x1="80" y1="185" x2="80" y2="255" strokeWidth="0.75" />
            <line x1="45" y1="220" x2="115" y2="220" strokeWidth="0.75" />
            <polygon points="80,183 76,196 84,196" className="fill-slate-600/30 dark:fill-slate-300/20" />
            <text x="80" y="178" className="font-sans text-[7px] font-bold fill-slate-600/35 dark:fill-slate-300/25" textAnchor="middle" stroke="none">
              N
            </text>
          </g>

          {/* Güllük Port Light (Fl.W.5s 12m 8M) at (555, 595) */}
          <g opacity="0.2">
            <circle cx="555" cy="595" r="2.5" strokeWidth="0.75" />
            <line x1="555" y1="588" x2="555" y2="602" strokeWidth="0.6" />
            <line x1="548" y1="595" x2="562" y2="595" strokeWidth="0.6" />
            <text x="548" y="612" className="font-mono text-[6px] fill-amber-500/35 dark:fill-amber-400/25 font-bold" stroke="none">
              Fl.W.5s
            </text>
          </g>

          {/* Toprak Ada Light (Fl(3) 10s) */}
          <g opacity="0.2">
            <circle cx="134" cy="472" r="2" strokeWidth="0.75" />
            <line x1="134" y1="466" x2="134" y2="478" strokeWidth="0.5" />
            <text x="140" y="475" className="font-mono text-[6px] fill-amber-500/35 dark:fill-amber-400/25 font-bold" stroke="none">
              Fl(3).10s
            </text>
          </g>

          {/* Güllük Commercial & Marina Anchorage (⚓) */}
          <g opacity="0.25" stroke="none" className="fill-slate-600/30 dark:fill-slate-400/20 font-mono text-[9px]">
            <text x="500" y="565">⚓</text>
          </g>
        </g>

        {/* Latitude & Longitude Border Graticule Ticks */}
        <g className="font-mono text-[7px] fill-slate-500/20 dark:fill-slate-500/15 select-none" stroke="none">
          <text x="15" y="30">37°20'N</text>
          <text x="15" y="940">37°08'N</text>
          <text x="490" y="940">027°40'E</text>
          <text x="150" y="940">027°18'E</text>
        </g>
      </svg>
    </div>
  );
}
