'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { ModelSpec } from './ModelStage';
import type { PortfolioCopy } from '@/data/localization';

export default function InteractiveModel({ model, theme, text }: { model: ModelSpec; theme: 'axis' | 'formula'; text: PortfolioCopy }) {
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

    const reportOrientation = () => {
      const { x, y, z, w } = rotationRoot.quaternion;
      host.dataset.quaternion = [x, y, z, w].map(value => value.toFixed(5)).join(',');
      const euler = new THREE.Euler().setFromQuaternion(rotationRoot.quaternion, 'XYZ');
      host.dataset.rotationX = euler.x.toFixed(4);
      host.dataset.rotationY = euler.y.toFixed(4);
      host.dataset.rotationZ = euler.z.toFixed(4);
    };
    const render = () => { reportOrientation(); renderer.render(scene, camera); };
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
    let touchIntent: 'idle' | 'pending' | 'scroll' | 'spin' = 'idle';
    let touchStartX = 0;
    let touchStartY = 0;
    const touchStartPoint = new THREE.Vector3();
    let lastPoint = new THREE.Vector3();
    let lastMoveTime = 0;
    const angularVelocity = new THREE.Vector3();
    let inertiaFrame = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const trackballPoint = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const radius = Math.max(Math.min(rect.width, rect.height) * .5, 1);
      const x = (event.clientX - rect.left - rect.width * .5) / radius;
      const y = (rect.height * .5 - event.clientY + rect.top) / radius;
      const lengthSquared = x * x + y * y;
      if (lengthSquared <= 1) return new THREE.Vector3(x, y, Math.sqrt(1 - lengthSquared));
      return new THREE.Vector3(x, y, 0).normalize();
    };
    const stopInertia = () => {
      if (inertiaFrame) cancelAnimationFrame(inertiaFrame);
      inertiaFrame = 0;
      angularVelocity.set(0, 0, 0);
    };
    const startInertia = () => {
      if (reducedMotion.matches || angularVelocity.lengthSq() < .00000001) return;
      let previous = performance.now();
      const tick = (now: number) => {
        const elapsed = Math.min(now - previous, 32);
        previous = now;
        const speed = angularVelocity.length();
        if (speed < .000025) { stopInertia(); return; }
        const delta = new THREE.Quaternion().setFromAxisAngle(angularVelocity.clone().normalize(), speed * elapsed);
        rotationRoot.quaternion.premultiply(delta).normalize();
        angularVelocity.multiplyScalar(Math.exp(-.0075 * elapsed));
        render();
        inertiaFrame = requestAnimationFrame(tick);
      };
      inertiaFrame = requestAnimationFrame(tick);
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      stopInertia();
      lastPoint = trackballPoint(event);
      lastMoveTime = performance.now();
      if (event.pointerType === 'touch') {
        dragging = false;
        touchIntent = 'pending';
        touchStartX = event.clientX;
        touchStartY = event.clientY;
        touchStartPoint.copy(lastPoint);
        return;
      }
      dragging = true;
      touchIntent = 'idle';
      host.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && touchIntent === 'pending') {
        const deltaX = event.clientX - touchStartX;
        const deltaY = event.clientY - touchStartY;
        if (Math.hypot(deltaX, deltaY) < 12) return;
        if (Math.abs(deltaX) <= Math.abs(deltaY) * 1.1) {
          touchIntent = 'scroll';
          return;
        }
        touchIntent = 'spin';
        dragging = true;
        lastPoint.copy(touchStartPoint);
        host.setPointerCapture(event.pointerId);
      }
      if (event.pointerType === 'touch' && touchIntent === 'scroll') return;
      if (!dragging) return;
      event.preventDefault();
      const now = performance.now();
      const point = trackballPoint(event);
      const delta = new THREE.Quaternion().setFromUnitVectors(lastPoint, point);
      rotationRoot.quaternion.premultiply(delta).normalize();
      const angle = 2 * Math.acos(THREE.MathUtils.clamp(delta.w, -1, 1));
      const axisLength = Math.sqrt(Math.max(1 - delta.w * delta.w, 0));
      if (angle && axisLength > .0001) {
        angularVelocity.set(delta.x / axisLength, delta.y / axisLength, delta.z / axisLength)
          .multiplyScalar(angle / Math.max(now - lastMoveTime, 8));
      }
      lastPoint = point;
      lastMoveTime = now;
      render();
    };
    const up = (event: PointerEvent) => {
      const shouldStartInertia = dragging && touchIntent !== 'scroll';
      dragging = false;
      touchIntent = 'idle';
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
      if (shouldStartInertia && performance.now() - lastMoveTime < 80) startInertia();
    };
    const cancel = (event: PointerEvent) => {
      dragging = false;
      touchIntent = 'idle';
      angularVelocity.set(0, 0, 0);
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    };
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', cancel);

    return () => {
      disposed = true; resizeObserver.disconnect(); stopInertia();
      host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', cancel);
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
      aria-label={`${model.name}. ${text.model.interactive}`}
      data-model-ready={ready ? 'true' : 'false'}
      data-model-fallback={failed ? 'true' : 'false'}
      data-camera-distance="pending"
    >
      {!ready && !failed && <p className="model-loading">{text.model.loading}</p>}
      {failed && <p className="model-fallback">{model.name}<br />{text.model.unavailable}</p>}
      <p className={`drag-hint ${ready ? 'is-ready' : ''}`} aria-hidden="true">{text.model.drag}</p>
    </div>
  );
}
