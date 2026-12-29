import { LY_PER_PC } from './relativity';
import type { Star } from './sky';
import { place, type V3 } from './vec';

// Worlds and stars too faint for the bright-star catalogue, added by hand. SIMBAD positions, parallax distances.
const at = (ra: number, dec: number, ly: number, V: number, T: number): Star => {
  const pc = ly / LY_PER_PC, [x, y, z] = place(ra, dec, pc);
  return { x, y, z, M: V - 5 * Math.log10(pc / 10), T };
};
export const SUN: Star = { x: 0, y: 0, z: 0, M: 4.83, T: 5772 };
export const EXTRA = {
  proxima: at(217.429, -62.679, 4.246, 11.13, 2992),
  teegarden: at(43.254, 16.881, 12.497, 15.08, 2904),
  trappist: at(346.622, -5.041, 40.66, 18.8, 2566),
  orion: at(83.819, -5.390, 1344, 5.13, 39000),
};
/** `star` is a name in the catalogue, or a key of EXTRA */
export const PLACES = [
  { id: 'proxima', star: 'proxima' }, { id: 'sirius', star: 'Sirius' }, { id: 'teegarden', star: 'teegarden' }, { id: 'trappist', star: 'trappist' },
  { id: 'antares', star: 'Antares' }, { id: 'betelgeuse', star: 'Betelgeuse' }, { id: 'orion', star: 'orion' },
] as const;
export type PlaceId = (typeof PLACES)[number]['id'];
export const position = (s: Star): V3 => [s.x, s.y, s.z];

/** Stars worth a label. Vietnamese names come from the old Sino-Vietnamese star names. */
export const LABELS: Record<string, string> = {
  Sirius: 'Thiên Lang', Canopus: 'Lão Nhân', Arcturus: 'Đại Giác', 'Rigil Kentaurus': 'Nam Môn Nhị', Vega: 'Chức Nữ', Capella: 'Ngũ Xa Nhị', Rigel: 'Sâm Túc Thất',
  Procyon: 'Nam Hà Tam', Achernar: 'Thủy Ủy Nhất', Betelgeuse: 'Sâm Túc Tứ', Altair: 'Ngưu Lang', Aldebaran: 'Tất Túc Ngũ', Spica: 'Giác Túc Nhất', Antares: 'Tâm Túc Nhị',
  Pollux: 'Bắc Hà Tam', Fomalhaut: 'Bắc Lạc Sư Môn', Deneb: 'Thiên Tân Tứ', Regulus: 'Hiên Viên Thập Tứ', Castor: 'Bắc Hà Nhị', Polaris: 'Bắc Cực', Dubhe: 'Thiên Xu', Alkaid: 'Dao Quang', Bellatrix: 'Sâm Túc Ngũ',
};
