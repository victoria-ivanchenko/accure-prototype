import { asset } from './icons';
import './Hero.css';

export function Hero() {
  return (
    <div className="hero">
      <img className="hero__image" src={asset('hero.png')} alt="Battery storage containers beside a solar field" />
      <button type="button" className="hero__edit" aria-label="Change cover image">
        <img src={asset('edit-2.svg')} alt="" width={16} height={16} />
      </button>
    </div>
  );
}
