import Image from 'next/image';
import { projects } from '@/data/projects';

const [zecar, axis, formula] = projects;
const Live = ({ name, url }: { name: string; url: string }) => <a className="live" href={url} target="_blank" rel="noopener noreferrer" aria-label={`VIEW LIVE SITE — ${name} (opens in a new tab)`}>VIEW LIVE SITE <span>↗</span></a>;

export default function ProjectChapters() {
  return <section className="chapters" id="work" aria-label="Selected projects">
    <article className="chapter zecar" id="zecar" data-reveal>
      <header className="chapter-head"><p>{zecar.number} / {zecar.category}</p><p>DESIGN + DEVELOPMENT / {zecar.year}</p></header>
      <div className="zecar-title"><h2>{zecar.name}</h2><p>{zecar.headline}</p></div>
      <div className="zecar-panorama chapter-drift"><Image src={zecar.image} fill sizes="100vw" alt="ZECAR vehicle in a quiet landscape" /></div>
      <div className="zecar-screen"><Image src={zecar.capture} fill sizes="(max-width: 767px) 88vw, 48vw" alt="ZECAR multilingual vehicle catalogue" /></div>
      <div className="proof zecar-proof"><span>MULTILINGUAL CATALOGUE</span><span>INVENTORY FILTERING</span><span>RESPONSIVE SHOWROOM</span></div>
      <Live name={zecar.name} url={zecar.url} />
    </article>

    <article className="chapter axis" id="axis11" data-reveal>
      <header className="chapter-head"><p>{axis.number} / {axis.category}</p><p>90:00 / {axis.year}</p></header>
      <div className="axis-photo chapter-drift"><Image src={axis.image} fill sizes="70vw" alt="Football player in the AXIS11 campaign" /></div>
      <div className="axis-product"><Image src={axis.altImage} fill sizes="35vw" alt="Red football boot" /></div>
      <div className="axis-copy"><p>AXIS / PERFORMANCE SYSTEM</p><h2>BUILT FOR<br />THE FULL <em>90.</em></h2></div>
      <div className="axis-screen"><Image src={axis.capture} fill sizes="(max-width: 767px) 92vw, 40vw" alt="AXIS11 multilingual storefront" /></div>
      <div className="proof axis-proof"><span>COMMERCE</span><span>3D PRODUCT STORYTELLING</span><span>MULTILINGUAL STOREFRONT</span><span>ADMIN PLATFORM</span></div>
      <Live name={axis.name} url={axis.url} />
    </article>

    <article className="chapter formula" id="formula" data-reveal>
      <header className="chapter-head"><p>{formula.number} / {formula.category}</p><p>FORMULA / {formula.year}</p></header>
      <div className="formula-copy"><p>PERFORMANCE NUTRITION / 01</p><h2>WHAT’S YOUR<br /><span>FORMULA?</span></h2></div>
      <div className="formula-orbit" aria-hidden="true"><i /><i /><i /><span>Mg</span><span>Zn</span><span>B₆</span></div>
      <div className="formula-product"><Image src={formula.image} fill sizes="(max-width: 767px) 78vw, 38vw" alt="Fitness Formula nutrition container" /></div>
      <div className="formula-screen"><Image src={formula.capture} fill sizes="(max-width: 767px) 88vw, 42vw" alt="Fitness Formula guided product discovery" /></div>
      <p className="formula-note">A guided digital product system where ingredient science, discovery, and commerce work as one.</p>
      <div className="proof formula-proof"><span>INTERACTIVE 3D</span><span>GUIDED DISCOVERY</span><span>EDITORIAL COMMERCE</span><span>MULTILINGUAL UX</span></div>
      <Live name={formula.name} url={formula.url} />
    </article>
  </section>;
}
