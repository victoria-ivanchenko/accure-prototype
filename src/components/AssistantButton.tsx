import { sharedAsset } from './sharedIcons';
import './AssistantButton.css';

/** Floating assistant button in the bottom-right corner; not wired to anything yet. */
export function AssistantButton() {
  return (
    <button type="button" className="assistant-button" aria-label="Open assistant">
      <img src={sharedAsset('assistant.svg')} alt="" width={28} height={24.5} />
    </button>
  );
}
