import { useRef, useState } from 'react';
import { asset } from './icons';
import './Hero.css';

const KEY = 'accure.coverImage';

// The uploaded cover survives switching screens (module state) and, when it fits, a reload (localStorage).
let savedCover: string | null = (() => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
})();

function saveCover(cover: string | null) {
  savedCover = cover;
  try {
    if (cover) localStorage.setItem(KEY, cover);
    else localStorage.removeItem(KEY);
  } catch {
    // Too large for storage or storage unavailable: the cover still lasts until reload.
  }
}

export function Hero() {
  const [cover, setCover] = useState(savedCover);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file (JPG, PNG, WebP or GIF).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      saveCover(url);
      setCover(url);
      setError('');
    };
    reader.onerror = () => setError('The image could not be read. Try another file.');
    reader.readAsDataURL(file);
  };

  const reset = () => {
    saveCover(null);
    setCover(null);
    setError('');
  };

  return (
    <div className="hero">
      {cover ? (
        <img className="hero__image hero__image--custom" src={cover} alt="Cover image" />
      ) : (
        <img className="hero__image" src={asset('hero.png')} alt="Battery storage containers beside a solar field" />
      )}
      <div className="hero__actions">
        {cover && (
          <button type="button" className="hero__reset" onClick={reset}>
            Restore default
          </button>
        )}
        <button type="button" className="hero__edit" onClick={() => inputRef.current?.click()} aria-label="Upload a cover image">
          <img src={asset('edit-2.svg')} alt="" width={16} height={16} />
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && (
        <p className="hero__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
