'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

export type ModelSpec = {
  key: string;
  name: string;
  url: string;
  initialEuler: [number, number, number];
  fov?: number;
  scale?: number;
  yOffset?: number;
};

const InteractiveModel = dynamic(() => import('./InteractiveModel'), { ssr: false });

export default function ModelStage({ model, theme }: { model: ModelSpec; theme: 'axis' | 'formula' }) {
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: '240px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={`model-stage model-stage-${theme}`} data-model-stage={model.key}>
      {near ? <InteractiveModel key={model.key} model={model} theme={theme} /> : <p className="model-loading">OBJECT / STANDBY</p>}
    </div>
  );
}
