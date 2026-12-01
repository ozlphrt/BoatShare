import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

const isProd = process.env.NODE_ENV === 'production';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isProd ? '/BoatShare' : '');

let appVersion = 'dev';
try {
  const versionFile = path.join(process.cwd(), 'public', 'version.json');
  if (fs.existsSync(versionFile)) {
    const parsed = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
    if (parsed?.version) {
      appVersion = String(parsed.version);
    }
  }
} catch {
  // Fallback to 'dev'
}

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: basePath,
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
