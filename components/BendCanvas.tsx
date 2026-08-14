'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type StageDetail = {
  progress: number;
  transition: 0 | 1 | 2;
  transitionProgress: number;
  texture: number;
  active: boolean;
};

const texturePaths = [
  '/images/captures/zecar-screen.webp',
  '/images/captures/axis11-screen.webp',
  '/images/captures/formula-screen.webp',
];

const vertexShader = `
  uniform float uBend;
  uniform float uMode;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float edge = abs(uv.x - 0.5) * 2.0;
    float eased = sin(uProgress * 1.5707963);

    if (uMode < 1.5) {
      float outerCurve = pow(edge, 2.2) * uBend * eased;
      p.z -= outerCurve;
      p.y += outerCurve * 0.08;
      p.xy *= 1.0 - eased * 0.12;
    } else {
      float sideFold = pow(edge, 1.35) * uBend * eased;
      p.x *= 1.0 - eased * 0.7;
      p.z += sideFold;
      p.y += p.x * eased * 0.2;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uProjectTexture;
  uniform vec2 uTextureAspect;
  uniform float uOpacity;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    vec2 coverUv = (vUv - 0.5) * uTextureAspect + 0.5;
    vec4 project = texture2D(uProjectTexture, coverUv);
    float edgeShade = 1.0 - smoothstep(0.35, 1.0, abs(vUv.x - 0.5) * 2.0) * uProgress * 0.32;
    gl_FragColor = vec4(project.rgb * edgeShade, project.a * uOpacity);
  }
`;

export default function BendCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || matchMedia('(prefers-reduced-motion: reduce), (max-width: 767px)').matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      canvas.dataset.failed = 'true';
      return;
    }

    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 10);
    camera.position.z = 2.55;
    const geometry = new THREE.PlaneGeometry(3.6, 2.1, 72, 40);
    const fallbackTexture = new THREE.Texture();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uProjectTexture: { value: fallbackTexture },
        uTextureAspect: { value: new THREE.Vector2(1, 1) },
        uBend: { value: 0 },
        uMode: { value: 1 },
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader,
      fragmentShader,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    texturePaths.forEach((path, index) => {
      loader.load(path, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        textures[index] = texture;
      });
    });

    let needsRender = false;
    let stageActive = false;
    let animationFrame = 0;

    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      const textureAspect = 1440 / 900;
      material.uniforms.uTextureAspect.value.set(
        camera.aspect < textureAspect ? camera.aspect / textureAspect : 1,
        camera.aspect > textureAspect ? textureAspect / camera.aspect : 1,
      );
      needsRender = true;
    };

    const render = () => {
      animationFrame = 0;
      if (!stageActive || document.hidden || !needsRender) return;
      renderer.render(scene, camera);
      needsRender = false;
    };

    const requestRender = () => {
      needsRender = true;
      if (!animationFrame) animationFrame = requestAnimationFrame(render);
    };

    const update = (event: Event) => {
      const detail = (event as CustomEvent<StageDetail>).detail;
      stageActive = detail.active && detail.transition !== 0;
      canvas.classList.toggle('is-visible', stageActive);
      material.uniforms.uMode.value = detail.transition;
      material.uniforms.uProgress.value = detail.transitionProgress;
      material.uniforms.uBend.value = detail.transition === 1 ? 1.15 : 0.78;
      material.uniforms.uOpacity.value = stageActive ? 1 : 0;
      if (textures[detail.texture]) material.uniforms.uProjectTexture.value = textures[detail.texture];
      mesh.rotation.z = detail.transition === 2 ? detail.transitionProgress * -0.22 : 0;
      requestRender();
    };

    const deactivate = () => {
      stageActive = false;
      canvas.classList.remove('is-visible');
    };

    const visibility = () => {
      if (!document.hidden && stageActive) requestRender();
    };

    resize();
    addEventListener('resize', resize);
    addEventListener('projectstage:progress', update);
    addEventListener('projectstage:inactive', deactivate);
    document.addEventListener('visibilitychange', visibility);

    return () => {
      cancelAnimationFrame(animationFrame);
      removeEventListener('resize', resize);
      removeEventListener('projectstage:progress', update);
      removeEventListener('projectstage:inactive', deactivate);
      document.removeEventListener('visibilitychange', visibility);
      geometry.dispose();
      material.dispose();
      fallbackTexture.dispose();
      textures.forEach((texture) => texture?.dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="bend-canvas" aria-hidden="true" />;
}
