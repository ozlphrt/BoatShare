const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

function generateSvg(size) {
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0E172E"/>
        <stop offset="100%" stop-color="#080E1E"/>
      </linearGradient>
      <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FCD34D"/>
        <stop offset="100%" stop-color="#D97706"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="${size * 0.02}" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
    </defs>

    <!-- Outer rounded background -->
    <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bgGrad)"/>
    <rect x="${size * 0.04}" y="${size * 0.04}" width="${size * 0.92}" height="${size * 0.92}" rx="${size * 0.18}" fill="none" stroke="#1E293B" stroke-width="${size * 0.015}"/>

    <!-- Inner subtle chart ring -->
    <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.38}" fill="none" stroke="#FCD34D" stroke-opacity="0.15" stroke-dasharray="${size * 0.02} ${size * 0.02}" stroke-width="${size * 0.008}"/>

    <!-- Brass Anchor Emblem -->
    <g transform="translate(${size * 0.5}, ${size * 0.5}) scale(${size / 100})" filter="url(#glow)">
      <!-- Top Ring -->
      <circle cx="0" cy="-28" r="6" fill="none" stroke="url(#brassGrad)" stroke-width="4.5"/>
      <!-- Cross Bar -->
      <line x1="-16" y1="-14" x2="16" y2="-14" stroke="url(#brassGrad)" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="-16" cy="-14" r="2.5" fill="url(#brassGrad)"/>
      <circle cx="16" cy="-14" r="2.5" fill="url(#brassGrad)"/>
      <!-- Main Shank -->
      <line x1="0" y1="-22" x2="0" y2="24" stroke="url(#brassGrad)" stroke-width="5" stroke-linecap="round"/>
      <!-- Bottom Flukes Arc -->
      <path d="M -24 4 C -24 26, 24 26, 24 4" fill="none" stroke="url(#brassGrad)" stroke-width="5" stroke-linecap="round"/>
      <!-- Left Arrow Peak -->
      <polygon points="-24,4 -28,8 -20,8" fill="url(#brassGrad)"/>
      <!-- Right Arrow Peak -->
      <polygon points="24,4 28,8 20,8" fill="url(#brassGrad)"/>
      <!-- Crown Base -->
      <circle cx="0" cy="24" r="3.5" fill="url(#brassGrad)"/>
    </g>
  </svg>
  `;
}

async function makeIcons() {
  const svg192 = Buffer.from(generateSvg(192));
  await sharp(svg192).png().toFile(path.join(iconsDir, 'icon-192.png'));

  const svg512 = Buffer.from(generateSvg(512));
  await sharp(svg512).png().toFile(path.join(iconsDir, 'icon-512.png'));

  const svgApple = Buffer.from(generateSvg(180));
  await sharp(svgApple).png().toFile(path.join(iconsDir, 'apple-icon.png'));

  console.log('✓ Successfully generated icon-192.png, icon-512.png, and apple-icon.png');
}

makeIcons().catch(console.error);
