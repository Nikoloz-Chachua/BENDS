import Image from 'next/image';
import { projects } from '@/data/projects';
import ModelStage from './ModelStage';
import FormulaModelSelector from './FormulaModelSelector';
import type { PortfolioCopy } from '@/data/localization';

const [zecar, axis, formula] = projects;
const Live = ({ name, url, text }: { name: string; url: string; text: PortfolioCopy }) => <a className="live" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${text.chapters.liveAriaPrefix} ${name} ${text.chapters.liveAriaSuffix}`}>{text.chapters.live} <span>↗</span></a>;

export default function ProjectChapters({ text }: { text: PortfolioCopy }) {
  return <section className="chapters" id="work" aria-label={text.chapters.selected}>
    <article className="chapter zecar" id="zecar">
      <header className="chapter-head"><p>{zecar.number} / {text.chapters.zecar.category}</p><p>{text.chapters.design} / {zecar.year}</p></header>
      <div className="zecar-title"><h2>{zecar.name}</h2><p>{text.chapters.zecar.line}</p></div>
      <div className="zecar-panorama"><Image src={zecar.image} fill sizes="100vw" alt={text.chapters.zecar.alt} /></div>
      <div className="proof zecar-proof">{text.chapters.zecar.proof}</div>
      <Live name={zecar.name} url={zecar.url} text={text} />
    </article>

    <article className="chapter axis" id="axis11">
      <header className="chapter-head"><p>{axis.number} / {text.chapters.axis.category}</p><p>90:00 / {axis.year}</p></header>
      <div className="axis-copy"><p>{text.chapters.axis.eyebrow}</p><h2>{text.chapters.axis.heading}</h2></div>
      <div className="axis-rule" aria-hidden="true"><span>00</span><i /><span>90</span></div>
      <div className="axis-object-label">{text.chapters.axis.object}</div>
      <div className="axis-stage-wrap"><ModelStage model={{ key: 'axis-kit', name: 'PSG Jordan Home Kit', url: '/models/axis11-psg-jordan-home-kit.glb', initialEuler: [0, 0, 0], scale: 1.08 }} theme="axis" text={text} /></div>
      <div className="proof axis-proof">{text.chapters.axis.proof}</div>
      <Live name={axis.name} url={axis.url} text={text} />
    </article>

    <article className="chapter formula" id="formula">
      <header className="chapter-head"><p>{formula.number} / {text.chapters.formula.category}</p><p>{text.chapters.formula.system} / {formula.year}</p></header>
      <div className="formula-copy"><p>{text.chapters.formula.eyebrow}</p><h2>{text.chapters.formula.heading.split(' / ')[0]}<br /><em>{text.chapters.formula.heading.split(' / ')[1]}</em></h2></div>
      <FormulaModelSelector text={text} />
      <div className="formula-label"><span>{text.chapters.formula.label}</span><p>{text.chapters.formula.detail}</p></div>
      <div className="proof formula-proof">{text.chapters.formula.proof}</div>
      <Live name={formula.name} url={formula.url} text={text} />
    </article>
  </section>;
}
