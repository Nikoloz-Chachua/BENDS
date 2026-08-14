'use client';

import dynamic from 'next/dynamic';
import { useLayoutEffect, useRef, useState } from 'react';
import { projects } from '@/data/projects';
import BrowserFrame from './BrowserFrame';

const BendCanvas = dynamic(() => import('./BendCanvas'), { ssr: false });

type StageDetail = {
  progress: number;
  transition: 0 | 1 | 2;
  transitionProgress: number;
  texture: number;
  active: boolean;
};

function sceneState(progress: number, index: number) {
  const ranges = [
    { enter: 0.08, full: 0.23, exit: 0.44 },
    { enter: 0.34, full: 0.44, exit: 0.7 },
    { enter: 0.6, full: 0.7, exit: 1 },
  ];
  const range = ranges[index];
  const enter = Math.min(1, Math.max(0, (progress - range.enter) / (range.full - range.enter)));
  const exit = Math.min(1, Math.max(0, (progress - (range.exit - 0.1)) / 0.1));
  return { enter, exit };
}

export default function ProjectStage() {
  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState(0);

  useLayoutEffect(() => {
    const stage = root.current;
    const viewport = sticky.current;
    if (!stage || !viewport) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = matchMedia('(min-width: 768px)').matches;
    if (reduced || !desktop) return;

    let context: { revert: () => void } | undefined;
    let cancelled = false;

    void (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      context = gsap.context(() => {
        const scenes = gsap.utils.toArray<HTMLElement>('.stage-scene');
        const metadata = viewport.querySelector<HTMLElement>('.stage-meta');

        ScrollTrigger.create({
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: ({ progress, isActive }) => {
            const active = progress < 0.39 ? 0 : progress < 0.65 ? 1 : 2;
            setActiveProject((current) => (current === active ? current : active));

            scenes.forEach((scene, index) => {
              const { enter, exit } = sceneState(progress, index);
              const initialScale = 0.86 - index * 0.035;
              const scale = initialScale + (1 - initialScale) * enter - exit * (index === 2 ? 0.18 : 0.12);
              const rotateX = (1 - enter) * (7 + index * 3) + exit * (index === 0 ? -24 : 8);
              const rotateY = index === 1 ? exit * 24 : 0;
              const y = (1 - enter) * (index * 30 + 46) - exit * 50;
              const visible = progress < rangeEnd(index) && progress > rangeStart(index);
              const reveal = index === 0 ? 1 : enter;
              const aperture = Math.max(0, Math.min(100, reveal * 150 - 5));
              const edge = Math.max(0, 100 - aperture);

              gsap.set(scene, {
                scale,
                xPercent: 0,
                y,
                rotateX,
                rotateY,
                opacity: visible ? (index === 2 ? Math.max(0.22, 1 - exit * 1.6) : 1) : 0,
                zIndex: index + 2,
                pointerEvents: active === index ? 'auto' : 'none',
                clipPath: index === 0
                  ? 'inset(0)'
                  : `polygon(${Math.min(100, edge + 8)}% 0, 100% 0, 100% 100%, ${Math.max(0, edge - 8)}% 100%)`,
              });
              scene.classList.toggle('is-taken-over', enter > 0.82 && exit < 0.1);
              scene.classList.toggle('is-active', active === index);
              scene.style.setProperty('--scene-progress', String(enter - exit));
            });

            const transition = progress >= 0.34 && progress <= 0.44 ? 1 : progress >= 0.6 && progress <= 0.7 ? 2 : 0;
            const transitionProgress = transition === 1 ? (progress - 0.34) / 0.1 : transition === 2 ? (progress - 0.6) / 0.1 : 0;
            const detail: StageDetail = {
              progress,
              transition,
              transitionProgress: Math.max(0, Math.min(1, transitionProgress)),
              texture: transition === 2 ? 1 : 0,
              active: isActive,
            };
            window.dispatchEvent(new CustomEvent<StageDetail>('projectstage:progress', { detail }));

            viewport.style.setProperty('--stage-progress', String(progress));
            metadata?.style.setProperty('--meta-shift', String(active));
          },
          onLeave: () => window.dispatchEvent(new CustomEvent('projectstage:inactive')),
          onLeaveBack: () => window.dispatchEvent(new CustomEvent('projectstage:inactive')),
        });
      }, stage);
    })();

    return () => {
      cancelled = true;
      context?.revert();
      window.dispatchEvent(new CustomEvent('projectstage:inactive'));
    };
  }, []);

  const active = projects[activeProject];

  return (
    <section className="project-stage" id="work" ref={root} data-testid="project-stage">
      <div className="stage-intro">
        <span>SELECTED WORK / 2026</span>
        <h2>THREE BUSINESSES.<br />THREE DIFFERENT WORLDS.</h2>
      </div>
      <div className="stage-runway">
        <div className="stage-viewport" ref={sticky}>
          <div className="stage-scenes">
            {projects.map((project) => <BrowserFrame project={project} key={project.slug} />)}
          </div>
          <BendCanvas />
          <aside className="stage-meta" aria-live="polite">
            <strong>{active.number} / 03</strong>
            <span>{active.category}</span>
            <span>DESIGN + DEVELOPMENT</span>
            <span>{active.year}</span>
          </aside>
          <div className="stage-final-stack" aria-hidden="true">
            {projects.map((project, index) => (
              <div
                key={project.slug}
                style={{
                  backgroundImage: `url(${project.capture})`,
                  transform: `translateY(${index * 18}px) translateZ(${-index * 55}px)`,
                  opacity: index === 2 ? 1 : 0.24,
                }}
              />
            ))}
            <span>PULL BACK / ALL WORLDS</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function rangeStart(index: number) {
  return index === 0 ? -1 : index === 1 ? 0.3 : 0.57;
}

function rangeEnd(index: number) {
  return index === 0 ? 0.45 : index === 1 ? 0.71 : 1.01;
}
