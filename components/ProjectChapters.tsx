import Image from 'next/image';
import { projects } from '@/data/projects';
import ModelStage from './ModelStage';
import FormulaModelSelector from './FormulaModelSelector';

const [zecar, axis, formula] = projects;
const Live = ({ name, url }: { name: string; url: string }) => <a className="live" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${name} — VIEW LIVE SITE (opens in a new tab)`}>VIEW LIVE SITE <span>↗</span></a>;

export default function ProjectChapters() {
  return <section className="chapters" id="work" aria-label="Selected projects">
    <article className="chapter zecar" id="zecar">
      <header className="chapter-head"><p>{zecar.number} / DIGITAL SHOWROOM</p><p>DESIGN + DEVELOPMENT / {zecar.year}</p></header>
      <div className="zecar-title"><h2>{zecar.name}</h2><p>Built around the way people actually search for a car.</p></div>
      <div className="zecar-panorama"><Image src={zecar.image} fill sizes="100vw" alt="Complete blue Chevrolet Trailblazer parked in a mountain landscape" /></div>
      <div className="proof zecar-proof">MULTILINGUAL CATALOGUE / INVENTORY FILTERING / RESPONSIVE SHOWROOM</div>
      <Live name={zecar.name} url={zecar.url} />
    </article>

    <article className="chapter axis" id="axis11">
      <header className="chapter-head"><p>{axis.number} / FOOTBALL COMMERCE</p><p>90:00 / {axis.year}</p></header>
      <div className="axis-copy"><p>AXIS11 / PERFORMANCE</p><h2>BUILT FOR<br />THE FULL 90.</h2></div>
      <div className="axis-rule" aria-hidden="true"><span>00</span><i /><span>90</span></div>
      <div className="axis-object-label">PSG × JORDAN<br />HOME KIT<br />INTERACTIVE 3D</div>
      <div className="axis-stage-wrap"><ModelStage model={{ key: 'axis-kit', name: 'PSG Jordan Home Kit', url: '/models/axis11-psg-jordan-home-kit.glb', initialEuler: [0, 0, 0], scale: 1.08 }} theme="axis" /></div>
      <div className="proof axis-proof">COMMERCE / PRODUCT STORYTELLING / INTERACTIVE PRODUCT</div>
      <Live name={axis.name} url={axis.url} />
    </article>

    <article className="chapter formula" id="formula">
      <header className="chapter-head"><p>{formula.number} / PERFORMANCE NUTRITION</p><p>DAILY SYSTEM / {formula.year}</p></header>
      <div className="formula-copy"><p>FITNESS FORMULA / PERFORMANCE STACK</p><h2>WHAT’S YOUR<br /><em>FORMULA?</em></h2></div>
      <FormulaModelSelector />
      <div className="formula-label"><span>CREATINE SYSTEM</span><p>STRENGTH / POWER / DAILY CREATINE</p></div>
      <div className="proof formula-proof">INTERACTIVE 3D / GUIDED DISCOVERY / EDITORIAL COMMERCE</div>
      <Live name={formula.name} url={formula.url} />
    </article>
  </section>;
}
