export type Lang = 'vi' | 'en';
const vi = {
  title: 'Gần Ánh Sáng', deck: 'Bảng điều khiển', modes: 'Chế độ', fx: 'Bật tắt từng hiệu ứng', lang: 'Switch to English',
  'sky.aria': 'Bầu trời nhìn từ tàu. Kéo để nhìn quanh, phím mũi tên cũng được.',
  intro: 'Đây là bầu trời thật, với 25.791 ngôi sao đúng chỗ của chúng. Khi bạn bay gần tốc độ ánh sáng, nó sẽ không còn giống bầu trời nữa.',
  'intro.trip': 'Bay tới Betelgeuse', 'intro.free': 'Tự cầm lái',
  v: 'tốc độ ánh sáng', ruler: 'Con tàu 100 m chỉ còn dài {n} khi nhìn từ Trái Đất', 'ruler.0': 'Đang đứng yên',
  'mode.trip': 'Hành trình', 'mode.free': 'Tự lái', where: 'Hướng tới', 'look.back': 'Nhìn về sau', 'look.front': 'Nhìn về trước',
  'fx.0': 'Quang sai', 'fx.1': 'Đổi màu', 'fx.2': 'Độ sáng', 'fx.lines': 'Chòm sao',
  'clock.ship': 'Trên tàu', 'clock.earth': 'Trái Đất', 'clock.far': 'Đã đi',
  play: 'Bay tiếp', pause: 'Tạm dừng', 'slide.trip': 'Chặng đường', 'slide.free': 'Tốc độ',
  y: '{n} năm', d: '{n} ngày', ly: '{n} năm ánh sáng', sun: 'Mặt Trời', m: '{n} m', cm: '{n} cm', mm: '{n} mm',
  'p.proxima': 'Proxima Centauri', 'p.sirius': 'Sirius (Thiên Lang)', 'p.teegarden': 'Sao Teegarden', 'p.trappist': 'TRAPPIST-1', 'p.antares': 'Antares', 'p.betelgeuse': 'Betelgeuse', 'p.orion': 'Tinh vân Lạp Hộ',
  's.start': 'Tàu tăng tốc đều 1 g, nên sàn tàu kéo bạn xuống y như mặt đất ở nhà.',
  's.gather': 'Các chòm sao đang dồn về phía trước. Bạn lao vào ánh sáng của chúng, giống như chạy trong mưa thì mưa tạt vào mặt.',
  's.blue': 'Phía trước ngả xanh, phía sau ngả đỏ rồi tắt hẳn. Ánh sáng ở sau lưng vẫn đuổi theo, chỉ là quá đỏ để mắt bạn thấy.',
  's.black': 'Gần như cả bầu trời đã nằm trong đốm sáng trước mặt. Mọi hướng khác tối đen, dù quanh bạn vẫn đầy sao.',
  's.cmb': 'Chấm sáng chính giữa không phải là sao. Đó là ánh sáng cổ nhất vũ trụ, bình thường lạnh 2,7 K, giờ nóng {T} K vì bạn lao vào nó quá nhanh.',
  's.flip': 'Đúng nửa đường. Tàu quay đuôi lại và bắt đầu hãm, cũng 1 g.',
  's.slow': 'Bầu trời đang mở ra trở lại.',
  's.free': 'Kéo thanh trượt để tăng tốc. Tắt từng hiệu ứng để xem nó góp phần gì.',
  'end.h': 'Bạn già thêm {a}.', 'end.p': 'Trái Đất đã qua {b}. Từ {p}, Mặt Trời chỉ còn là một ngôi sao cấp {m}{see}. Muốn kể cho ai ở nhà nghe, tin nhắn của bạn cần thêm {l} để về tới.',
  'end.no': ', quá mờ để mắt thường thấy được', 'end.yes': ', vẫn vừa đủ để mắt thường thấy',
  'end.home': 'Quay lại nhìn Mặt Trời', 'end.again': 'Đi nơi khác', fail: 'Trình duyệt này chưa bật được WebGL 2 nên không vẽ được bầu trời. Bạn thử bản mới của Chrome, Edge, Firefox hoặc Safari nhé.',
};
const en: Record<keyof typeof vi, string> = {
  title: 'Near Light', deck: 'Controls', modes: 'Mode', fx: 'Switch each effect on or off', lang: 'Chuyển sang tiếng Việt',
  'sky.aria': 'The sky from the ship. Drag to look around, or use the arrow keys.',
  intro: 'This is the real sky, with 25,791 stars where they belong. Fly close to the speed of light and it stops looking like a sky.',
  'intro.trip': 'Fly to Betelgeuse', 'intro.free': 'Take the controls',
  v: 'the speed of light', ruler: 'Seen from Earth, a 100 m ship is only {n} long', 'ruler.0': 'Standing still',
  'mode.trip': 'Journey', 'mode.free': 'Free flight', where: 'Heading for', 'look.back': 'Look back', 'look.front': 'Look ahead',
  'fx.0': 'Aberration', 'fx.1': 'Colour', 'fx.2': 'Brightness', 'fx.lines': 'Constellations',
  'clock.ship': 'On board', 'clock.earth': 'On Earth', 'clock.far': 'Travelled',
  play: 'Fly on', pause: 'Pause', 'slide.trip': 'Journey', 'slide.free': 'Speed',
  y: '{n} years', d: '{n} days', ly: '{n} light years', sun: 'The Sun', m: '{n} m', cm: '{n} cm', mm: '{n} mm',
  'p.proxima': 'Proxima Centauri', 'p.sirius': 'Sirius', 'p.teegarden': 'Teegarden’s Star', 'p.trappist': 'TRAPPIST-1', 'p.antares': 'Antares', 'p.betelgeuse': 'Betelgeuse', 'p.orion': 'The Orion Nebula',
  's.start': 'The ship speeds up at a steady 1 g, so the floor holds you down just as the ground does at home.',
  's.gather': 'The constellations are crowding ahead. You are running into their light, the way rain hits your face when you run.',
  's.blue': 'Ahead turns blue. Behind turns red, then goes out. That light is still chasing you, only too red for your eyes.',
  's.black': 'Almost the whole sky now sits in the patch of light in front. Every other direction is black, though there are stars all around you.',
  's.cmb': 'The dot in the very middle is not a star. It is the oldest light in the universe, normally 2.7 K cold, now {T} K hot because you are hitting it so fast.',
  's.flip': 'Exactly half way. The ship turns its tail and starts to brake, at 1 g again.',
  's.slow': 'The sky is opening up again.',
  's.free': 'Drag the slider to speed up. Switch the effects off one at a time to see what each one does.',
  'end.h': 'You are {a} older.', 'end.p': '{b} have gone by on Earth. From {p}, the Sun is a star of magnitude {m}{see}. If you want to tell someone at home, your message needs another {l} to get there.',
  'end.no': ', too faint for the naked eye', 'end.yes': ', just bright enough for the naked eye',
  'end.home': 'Look back at the Sun', 'end.again': 'Go somewhere else', fail: 'WebGL 2 is not available in this browser, so the sky cannot be drawn. Please try a recent Chrome, Edge, Firefox or Safari.',
};
export type Key = keyof typeof vi;
let lang: Lang = 'en';
try { const l = localStorage.getItem('lang'); if (l === 'vi') lang = l; } catch { /* storage can be blocked */ }
export const current = () => lang;
/** the big title, in its two colours */
export const heading = () => (lang === 'vi' ? ['Gần', 'Ánh Sáng'] : ['Near', 'Light']);
export function setLang(l: Lang) { lang = l; try { localStorage.setItem('lang', l); } catch { /* fine */ } }
export const t = (k: Key, vars: Record<string, string> = {}) => (lang === 'vi' ? vi : en)[k].replace(/\{(\w+)\}/g, (_, n: string) => vars[n] ?? '');
export const num = (v: number, digits = 0) => v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** three significant figures or so, never in scientific notation */
export const sig = (v: number) => num(v, v >= 100 ? 0 : v >= 10 ? 1 : 2);
/** 0.999957 as 99.9957 %, with as many nines as it takes */
export function percent(shortfall: number) {
  const digits = Math.min(12, Math.max(1, Math.ceil(-Math.log10(shortfall * 100)) + 1)), k = 10 ** digits;
  return num(Math.floor((100 - shortfall * 100) * k) / k, digits) + '%';
}
export function paint() {
  document.documentElement.lang = lang;
  document.title = t('title');
  { const [a, b] = heading(), h = document.querySelectorAll('#title span'); h[0].textContent = a; h[1].textContent = b; }
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t as Key); });
  document.querySelectorAll<HTMLElement>('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta as Key)));
}
