import { LINE_F, LINE_V, SKY_F, SKY_V, SPOT_V, STAR_F, STAR_V } from './shaders';
import type { V3 } from './vec';

export interface Star { x: number; y: number; z: number; M: number; T: number }
export interface Frame {
  ship: V3; go: V3; rapidity: number; fx: [number, number, number];
  cam: { right: V3; up: V3; ahead: V3 }; fov: number; lines: number; exposure: number;
  spot: { T: number; magnitude: number };
}

/** The packed catalogue: 16 bytes a star, brightest first. See tools/build-stars.mjs. */
export function unpack(buf: ArrayBuffer): Star[] {
  const v = new DataView(buf);
  return Array.from({ length: buf.byteLength / 16 }, (_, i) => ({
    x: v.getFloat32(i * 16, true), y: v.getFloat32(i * 16 + 4, true), z: v.getFloat32(i * 16 + 8, true),
    M: v.getInt16(i * 16 + 12, true) / 100, T: v.getUint16(i * 16 + 14, true),
  }));
}

// equatorial J2000 -> galactic, column by column for WebGL
const GAL = new Float32Array([-0.0548756, 0.4941094, -0.8676661, -0.8734371, -0.4448296, -0.1980764, -0.4838350, 0.7469822, 0.4559838]);
const STEPS = 20;

export class Sky {
  private gl: WebGL2RenderingContext;
  private progs: Record<'sky' | 'line' | 'star' | 'spot', { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }>;
  private vaoStar: WebGLVertexArrayObject; private vaoLine: WebGLVertexArrayObject; private vaoNone: WebGLVertexArrayObject;
  private nStar: number; private nLine: number;
  private maxPoint: number;
  w = 1; h = 1; px = 1;

  constructor(private canvas: HTMLCanvasElement, stars: Star[], pairs: number[]) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.maxPoint = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1];
    const build = (v: string, f: string) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      }
      gl.linkProgram(p);
      const seen = new Map<string, WebGLUniformLocation | null>();
      return { p, u: (n: string) => { if (!seen.has(n)) seen.set(n, gl.getUniformLocation(p, n)); return seen.get(n)!; } };
    };
    this.progs = { sky: build(SKY_V, SKY_F), line: build(LINE_V, LINE_F), star: build(STAR_V, STAR_F), spot: build(SPOT_V, STAR_F) };

    const buffer = (data: Float32Array<ArrayBuffer>) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); };
    const layout = (sizes: number[]) => {
      const stride = sizes.reduce((a, b) => a + b) * 4;
      let at = 0;
      sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, at); at += n * 4; });
    };
    this.vaoNone = gl.createVertexArray();
    this.vaoStar = gl.createVertexArray(); gl.bindVertexArray(this.vaoStar);
    buffer(new Float32Array(stars.flatMap((s) => [s.x, s.y, s.z, s.M, s.T]))); layout([3, 1, 1]);
    this.nStar = stars.length;

    // lines are cut into short pieces, because the ship bends straight ones into curves
    const L: number[] = [];
    for (let i = 0; i < pairs.length; i += 2) {
      const a = stars[pairs[i]], b = stars[pairs[i + 1]];
      for (let k = 0; k < STEPS; k++) for (const t of [k / STEPS, (k + 1) / STEPS]) L.push(a.x, a.y, a.z, b.x, b.y, b.z, t);
    }
    this.vaoLine = gl.createVertexArray(); gl.bindVertexArray(this.vaoLine);
    buffer(new Float32Array(L)); layout([3, 3, 1]);
    this.nLine = L.length / 7;
    gl.bindVertexArray(null);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);       // screen: light adds up without a hard edge
  }

  resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (w === this.w && h === this.h && d === this.px) return;
    this.w = w; this.h = h; this.px = d;
    this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d);
  }

  draw(f: Frame) {
    const { gl, progs } = this, W = this.canvas.width, H = this.canvas.height, tan = Math.tan(f.fov / 2), { right: r, up: u, ahead: a } = f.cam;
    // perspective * view, with the depth left flat: the sky has none
    const sx = H / W / tan, sy = 1 / tan;
    const view = new Float32Array([r[0] * sx, u[0] * sy, 0, a[0], r[1] * sx, u[1] * sy, 0, a[1], r[2] * sx, u[2] * sy, 0, a[2], 0, 0, 0, 0]);
    gl.viewport(0, 0, W, H);
    const use = (k: keyof typeof progs) => {
      const q = progs[k];
      gl.useProgram(q.p);
      gl.uniform3fv(q.u('uShip'), f.ship); gl.uniform3fv(q.u('uGo'), f.go); gl.uniform1f(q.u('uRap'), f.rapidity); gl.uniform3fv(q.u('uFx'), f.fx);
      gl.uniformMatrix4fv(q.u('uView'), false, view);
      gl.uniform1f(q.u('uExp'), f.exposure); gl.uniform1f(q.u('uPx'), this.px); gl.uniform1f(q.u('uMax'), Math.min(260, this.maxPoint / this.px));
      return q;
    };
    gl.disable(gl.BLEND);
    const s = use('sky');
    gl.uniform2f(s.u('uRes'), W, H); gl.uniform1f(s.u('uTan'), tan); gl.uniform1f(s.u('uMilk'), 0.62);
    gl.uniformMatrix3fv(s.u('uCam'), false, new Float32Array([...r, ...u, ...a])); gl.uniformMatrix3fv(s.u('uGal'), false, GAL);
    gl.bindVertexArray(this.vaoNone); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    if (f.lines > 0.01) { const l = use('line'); gl.uniform1f(l.u('uAlpha'), f.lines); gl.bindVertexArray(this.vaoLine); gl.drawArrays(gl.LINES, 0, this.nLine); }
    use('star'); gl.bindVertexArray(this.vaoStar); gl.drawArrays(gl.POINTS, 0, this.nStar);
    if (f.spot.magnitude < 14 && f.fx[1] && f.fx[2]) {
      const q = use('spot');
      gl.uniform1f(q.u('uMag'), f.spot.magnitude); gl.uniform1f(q.u('uTemp'), f.spot.T);
      gl.bindVertexArray(this.vaoNone); gl.drawArrays(gl.POINTS, 0, 1);
    }
  }
}
