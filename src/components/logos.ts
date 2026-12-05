// Which artwork sits on which tile. Kept out of src/domain so the rules there stay
// free of image files. The marks belong to their companies; see the README.
import adobe from '../assets/logos/adobe.svg';
import canva from '../assets/logos/canva.svg';
import figma from '../assets/logos/figma.svg';
import google from '../assets/logos/google.svg';
import icloud from '../assets/logos/icloud.svg';
import netflix from '../assets/logos/netflix.svg';
import notion from '../assets/logos/notion.svg';
import spotify from '../assets/logos/spotify.svg';
import youtube from '../assets/logos/youtube.svg';

/** Keyed by the catalog's service id. `background` is chosen so each mark stays legible. */
export const LOGOS: Record<string, { src: string; background: string }> = {
  netflix: { src: netflix, background: '#000000' },
  icloud: { src: icloud, background: '#3693f3' },
  notion: { src: notion, background: '#ffffff' },
  spotify: { src: spotify, background: '#000000' },
  adobe: { src: adobe, background: '#ffffff' },
  youtube: { src: youtube, background: '#ffffff' },
  figma: { src: figma, background: '#1e1e1e' },
  google: { src: google, background: '#ffffff' },
  canva: { src: canva, background: '#ffffff' },
};
