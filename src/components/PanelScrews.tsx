'use client';

import React from 'react';

function CornerScrew({ className }: { className: string }) {
  return (
    <div
      className={`helm-screw absolute ${className} w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full flex items-center justify-center pointer-events-none`}
      aria-hidden="true"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-black/55 dark:bg-black/75 border border-white/10" />
    </div>
  );
}

/** Four machined socket-head corner screws for marine helm dial panels. */
export function PanelScrews() {
  return (
    <>
      <CornerScrew className="top-2.5 left-2.5" />
      <CornerScrew className="top-2.5 right-2.5" />
      <CornerScrew className="bottom-2.5 left-2.5" />
      <CornerScrew className="bottom-2.5 right-2.5" />
    </>
  );
}
