'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { ModelSpec } from './ModelStage';

export default function InteractiveModel({ model, theme }: { model: ModelSpec; theme: 'axis' | 'formula' }) {
  const mount = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    let object: THREE.Object3D | undefined;
    let framingSphere: THREE.Sphere | undefined;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(model.fov ?? (theme === 'axis' ? 29 : 38), 1, 0.1, 100);
    const rotation = new THREE.Euler(...model.initialEuler, 'XYZ');
    const rotationRoot = new THREE.Group();
    rotationRoot.rotation.copy(rotation);
    scene.add(rotationRoot);

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'axis' ? 1.22 : 1.05;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(theme === 'axis' ? 0xe9edf5 : 0xfff7e9, theme === 'axis' ? 0x10151a : 0x6d5a4c, theme === 'axis' ? 2.2 : 2.6));
    const key = new THREE.DirectionalLight(theme === 'axis' ? 0xffffff : 0xfff0dc, theme === 'axis' ? 4.5 : 4);
    key.position.set(4, 6, 7); scene.add(key);
    const fill = new THREE.DirectionalLight(theme === 'axis' ? 0x9ebcff : 0xb4a4ff, theme === 'axis' ? 2.4 : 2.2);
    fill.position.set(-5, 2, 4); scene.add(fill);
    const rim = new THREE.DirectionalLight(theme === 'axis' ? 0xcaff29 : 0xff9b62, 1.7);
    rim.position.set(1, 3, -5); scene.add(rim);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: theme === 'axis' ? .28 : .1, depthWrite: false }),
    );
    shadow.scale.set(1, .12, 1);
    shadow.visible = false;
    scene.add(shadow);

    const render = () => renderer.render(scene, camera);
    const fit = () => {
      if (!framingSphere) return;
      const center = framingSphere.center;
      const halfDepth = Math.max(framingSphere.radius, .001);
      const diameter = halfDepth * 2;
      const safeFraction = .8;
      const verticalTangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const horizontalTangent = verticalTangent * camera.aspect;
      const distance = halfDepth + Math.max(
        halfDepth / (verticalTangent * safeFraction),
        halfDepth / (horizontalTangent * safeFraction),
      );
      camera.position.set(center.x, center.y, center.z + distance);
      camera.lookAt(center);
      camera.near = Math.max(.01, distance - halfDepth * 2.5);
      camera.far = distance + halfDepth * 4 + 10;
      camera.updateProjectionMatrix();

      shadow.position.set(center.x, center.y - halfDepth - diameter * .012, center.z - halfDepth - .02);
      shadow.scale.set(Math.max(diameter * .38, .25), Math.max(diameter * .018, .045), 1);
      shadow.visible = true;
      host.dataset.cameraDistance = distance.toFixed(4);
      host.dataset.boundsSafe = 'true';
    };
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fit();
      render();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(model.url, (gltf) => {
      if (disposed) return;
      object = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(object);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const diameter = Math.max(size.length(), .001);
      const scale = (model.scale ?? 1) / diameter;
      object.scale.setScalar(scale);
      object.position.set(-center.x * scale, -center.y * scale + (model.yOffset ?? 0), -center.z * scale);
      object.updateMatrixWorld(true);
      framingSphere = new THREE.Box3().setFromObject(object).getBoundingSphere(new THREE.Sphere());
      object.traverse(child => {
        if ('material' in child) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach(material => { if (material && 'envMapIntensity' in material) material.envMapIntensity = 1.1; });
        }
      });
      rotationRoot.add(object);
      fit();
      render();
      requestAnimationFrame(() => { render(); setReady(true); });
    }, undefined, () => setFailed(true));

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      dragging = true; lastX = event.clientX; lastY = event.clientY;
      host.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!dragging) return;
      event.preventDefault();
      rotationRoot.rotation.y += (event.clientX - lastX) * .009;
      rotationRoot.rotation.x += (event.clientY - lastY) * .009;
      lastX = event.clientX; lastY = event.clientY;
      host.dataset.rotationX = rotationRoot.rotation.x.toFixed(4);
      host.dataset.rotationY = rotationRoot.rotation.y.toFixed(4);
      render();
    };
    const up = (event: PointerEvent) => {
      dragging = false;
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    };
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);

    return () => {
      disposed = true; resizeObserver.disconnect();
      host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
      object?.traverse(child => {
        if ('geometry' in child) (child.geometry as THREE.BufferGeometry | undefined)?.dispose();
        if ('material' in child) (Array.isArray(child.material) ? child.material : [child.material]).forEach(material => (material as THREE.Material | undefined)?.dispose());
      });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [model, theme]);

  return (
    <div
      ref={mount}
      className="model-drag-surface"
      role="img"
      tabIndex={0}
      aria-label={`${model.name}. Interactive 3D object. Drag left, right, up, or down to inspect. Zoom is disabled.`}
      data-model-ready={ready ? 'true' : 'false'}
      data-model-fallback={failed ? 'true' : 'false'}
      data-camera-distance="pending"
    >
      {!ready && !failed && <p className="model-loading">LOADING OBJECT</p>}
      {failed && <p className="model-fallback">{model.name}<br />3D OBJECT UNAVAILABLE</p>}
      <p className={`drag-hint ${ready ? 'is-ready' : ''}`} aria-hidden="true">DRAG TO INSPECT <span>↔</span></p>
    </div>
  );
}
