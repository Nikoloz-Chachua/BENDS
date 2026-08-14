'use client';

import { useState } from 'react';
import ModelStage, { type ModelSpec } from './ModelStage';

const products: ModelSpec[] = [
  { key: 'creatine', name: 'PULSE 78 Creatine Monohydrate', url: '/models/fitness-formula-creatine-jar.glb', initialEuler: [0, -Math.PI / 2, 0], fov: 38 },
  { key: 'phrino-creatine', name: 'PULSE 78 Phrino Creatine Monohydrate', url: '/models/fitness-formula-phrino-creatine.glb', initialEuler: [0, 0, 0], fov: 36 },
];

export default function FormulaModelSelector() {
  const [selected, setSelected] = useState(0);
  return <div className="formula-stage-wrap">
    <div className="product-selector" role="group" aria-label="Choose a PULSE 78 product">
      {products.map((product, index) => <button key={product.key} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{product.key === 'creatine' ? 'CREATINE' : 'PHRINO CREATINE'}</button>)}
    </div>
    <ModelStage model={products[selected]} theme="formula" />
  </div>;
}
