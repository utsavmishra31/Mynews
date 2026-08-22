'use client';

import React from 'react';
import { Render, type Data } from '@measured/puck';
import { config } from '@/puck.config';

interface PuckRendererProps {
  data: Data;
}

export default function PuckRenderer({ data }: PuckRendererProps) {
  if (!data || !data.content || data.content.length === 0) {
    return null;
  }

  return (
    <div className="puck-render-root">
      <Render config={config} data={data} />
    </div>
  );
}
