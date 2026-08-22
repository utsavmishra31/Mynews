import React from 'react';
import { dbAdapter } from '@/lib/db/adapter';
import { INITIAL_PUCK_HOME_DATA } from '@/lib/db/seedData';
import PuckRenderer from '@/components/puck/PuckRenderer';
import type { Data } from '@measured/puck';

export const dynamic = 'force-dynamic';

export default async function PublicLiveHomePage() {
  const puckPage = await dbAdapter.getPuckPage('home');
  const puckData = (puckPage?.data || INITIAL_PUCK_HOME_DATA) as Data;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col font-serif">
      {/* Live Home Page with Puck Rendered News Blocks & Active Ad Slots */}
      <main className="flex-1 w-full">
        <PuckRenderer data={puckData} />
      </main>
    </div>
  );
}
