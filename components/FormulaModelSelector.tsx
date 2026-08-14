'use client';

import { useState } from 'react';
import ModelStage, { type ModelSpec } from './ModelStage';

const products: ModelSpec[] = [
  { key: 'creatine', name: 'Fitness Formula Creatine Monohydrate', url: '/models/fitness-formula-creatine-jar.glb', initialEuler: [0, -Math.PI / 2, 0], fov: 38 },
  { key: 'phrino-creatine', name: 'Fitness Formula Phrino Creatine Monohydrate', url: '/models/fitness-formula-phrino-creatine.glb', initialEuler: [0, 0, 0], fov: 36 },
];

export default function FormulaModelSelector() {
  const [selected, setSelected] = useState(0);
  return <div className="formula-stage-wrap">
    <div className="product-selector" role="group" aria-label="Choose a Fitness Formula product">
      {products.map((product, index) => <button key={product.key} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{product.key === 'creatine' ? 'CREATINE' : 'PHRINO CREATINE'}</button>)}
    </div>
    <ModelStage model={products[selected]} theme="formula" />
  </div>;
}
