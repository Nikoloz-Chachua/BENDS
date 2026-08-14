import Image from 'next/image';
import { projects } from '@/data/projects';

const [zecar, axis, formula] = projects;
const Live = ({ name, url }: { name: string; url: string }) => <a className="live" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${name} — VIEW LIVE SITE (opens in a new tab)`}>VIEW LIVE SITE <span>↗</span></a>;

export default function ProjectChapters() {
  return <section className="chapters" id="work" aria-label="Selected projects">
    <article className="chapter zecar" id="zecar">
      <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
      <header className="chapter-head"><p>{zecar.number} / DIGITAL SHOWROOM</p><p>DESIGN + DEVELOPMENT / {zecar.year}</p></header>
      <div className="zecar-title"><h2>{zecar.name}</h2><p>Built around the way people actually search for a car.</p></div>
      <div className="zecar-panorama"><Image src={zecar.image} fill priority sizes="100vw" alt="Blue Chevrolet Trailblazer in a mountain landscape" /></div>
      <div className="zecar-detail"><Image src={zecar.altImage} fill sizes="100vw" alt="Black Hyundai Santa Fe seen from the rear in a mountain landscape" /></div>
      <div className="proof zecar-proof">MULTILINGUAL CATALOGUE / INVENTORY FILTERING / RESPONSIVE SHOWROOM</div>
      <Live name={zecar.name} url={zecar.url} />
    </article>

    <article className="chapter axis" id="axis11">
      <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
      <header className="chapter-head"><p>{axis.number} / FOOTBALL COMMERCE</p><p>90:00 / {axis.year}</p></header>
      <div className="axis-copy"><p>AXIS11 / PERFORMANCE</p><h2>BUILT FOR<br />THE FULL 90.</h2></div>
      <div className="axis-timing" aria-hidden="true"><span>00</span><i /><span>90</span></div>
      <div className="axis-photo"><Image src={axis.image} fill sizes="(max-width: 767px) 100vw, 72vw" alt="A campaign arrangement of red and white football boots" /></div>
      <div className="axis-product"><Image src={axis.altImage} fill sizes="(max-width: 767px) 58vw, 28vw" alt="Isolated white and red football boots" /></div>
      <div className="proof axis-proof">COMMERCE / PRODUCT STORYTELLING / MULTILINGUAL / ADMIN PLATFORM</div>
      <Live name={axis.name} url={axis.url} />
    </article>

    <article className="chapter formula" id="formula">
      <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
      <header className="chapter-head"><p>{formula.number} / PERFORMANCE NUTRITION</p><p>DAILY SYSTEM / {formula.year}</p></header>
      <div className="formula-copy"><p>FITNESS FORMULA</p><h2>WHAT’S YOUR<br /><em>FORMULA?</em></h2></div>
      <div className="formula-science" aria-hidden="true"><span>Na</span><span>K</span><span>Mg</span></div>
      <div className="formula-orbit" aria-hidden="true"><i /><i /><i /></div>
      <figure className="formula-product" role="img" aria-label="Original illustrated off-white Fitness Formula electrolyte blend jar with a violet label and cream ribbed lid">
        <div className="formula-jar" aria-hidden="true">
          <div className="formula-jar-lid" />
          <div className="formula-jar-neck" />
          <div className="formula-jar-body">
            <div className="formula-jar-label">
              <span className="jar-brand">FITNESS FORMULA</span>
              <strong>ELECTROLYTE<br />BLEND</strong>
              <span className="jar-minerals">Na + K + Mg</span>
              <span className="jar-detail">30 SERVINGS / DAILY HYDRATION</span>
            </div>
          </div>
        </div>
      </figure>
      <div className="formula-label"><span>ELECTROLYTE BLEND</span><p>HYDRATION / RECOVERY / DAILY PERFORMANCE</p></div>
      <div className="proof formula-proof">INTERACTIVE 3D / GUIDED DISCOVERY / EDITORIAL COMMERCE / MULTILINGUAL UX</div>
      <Live name={formula.name} url={formula.url} />
    </article>
  </section>;
}
