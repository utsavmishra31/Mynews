import React from 'react';
import Link from 'next/link';
import { dbAdapter } from '@/lib/db/adapter';
import { buildSignInPageData } from '@/lib/db/seedData';
import PuckRenderer from '@/components/puck/PuckRenderer';
import type { Data } from '@measured/puck';
import { LayoutGrid, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PublicSignInPage() {
  const puckPage = await dbAdapter.getPuckPage('signin');
  const puckData = (puckPage?.data || buildSignInPageData()) as unknown as Data;
  const hasContent = Array.isArray(puckData?.content) && puckData.content.length > 0;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 flex flex-col font-sans">
      <main className="flex-1 w-full">
        {hasContent ? (
          <PuckRenderer data={puckData} />
        ) : (
          <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-md w-full bg-white border border-neutral-200 rounded-3xl p-8 shadow-xl space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-neutral-900 text-white flex items-center justify-center mx-auto shadow-md">
                <LayoutGrid className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-neutral-900 font-serif">Sign In Page Layout Canvas</h2>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  This page is completely dynamic. Open the PageBuilder to drag and drop your desired components (e.g. NavbarCard, SignInPageLayout, FooterCard) and click Publish.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/pagebuilder"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-950 text-white hover:bg-neutral-800 text-xs font-bold transition-all shadow-sm"
                >
                  <span>Open PageBuilder to Design</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
