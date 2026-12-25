// The few calls engine.ts makes to vgpu, over WebGL2: phones and browsers without WebGPU get the
// same sky from the same engine. Only the shaders are written twice (see shaders.ts).

type Tex = { tex: WebGLTexture };
type Value = number | Value[] | Tex | { [key: string]: Value };
interface Target {
	size: [number, number];
	colors: Tex[];
	fbo: WebGLFramebuffer | null;
	destroy(): void;
}
interface Uniform {
	at: WebGLUniformLocation;
	type: number;
}

const VERTEX = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.5, 1.0);
}`;

/** A program and the values its uniforms will have at the next draw */
class Pass {
	private program: WebGLProgram;
	private uniforms?: Map<string, Uniform>;
	private values = new Map<string, number[] | Tex>();

	constructor(
		private gl: WebGL2RenderingContext,
		vertex: string,
		fragment: string,
		private additive = false
	) {
		const program = (this.program = gl.createProgram()!);
		for (const [type, source] of [
			[gl.VERTEX_SHADER, vertex],
			[gl.FRAGMENT_SHADER, fragment]
		] as const) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.linkProgram(program);
	}

	/** Same nested objects as vgpu: { cam: { pos } } fills the uniform `cam.pos` */
	set(values: { [key: string]: Value }, path = '') {
		for (const [key, value] of Object.entries(values)) {
			if (typeof value === 'object' && !Array.isArray(value) && !('tex' in value))
				this.set(value, `${path}${key}.`);
			else
				this.values.set(
					path + key,
					Array.isArray(value)
						? (value.flat() as number[])
						: typeof value === 'number'
							? [value]
							: (value as Tex)
				);
		}
	}

	private find() {
		const { gl, program } = this;
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			const logs = gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s));
			throw new Error(`Sky shader: ${gl.getProgramInfoLog(program)} ${logs?.join(' ')}`);
		}
		const found = new Map<string, Uniform>();
		for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
			const { name, type } = gl.getActiveUniform(program, i)!;
			found.set(name.replace('[0]', ''), { at: gl.getUniformLocation(program, name)!, type });
		}
		return found;
	}

	draw(count: number, instances: number) {
		const { gl } = this;
		this.uniforms ??= this.find();
		gl.useProgram(this.program);
		let unit = 0;
		for (const [name, { at, type }] of this.uniforms) {
			const v = this.values.get(name);
			if (v === undefined) continue;
			if ('tex' in v) {
				gl.activeTexture(gl.TEXTURE0 + unit);
				gl.bindTexture(gl.TEXTURE_2D, v.tex);
				gl.uniform1i(at, unit++);
			} else if (type === gl.FLOAT) gl.uniform1fv(at, v);
			else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
			else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
			else gl.uniform4fv(at, v);
		}
		if (this.additive) gl.enable(gl.BLEND);
		else gl.disable(gl.BLEND);
		gl.drawArraysInstanced(gl.TRIANGLES, 0, count, instances);
	}

	get done() {
		const parallel = this.gl.getExtension('KHR_parallel_shader_compile');
		return (
			!parallel ||
			this.gl.getProgramParameter(this.program, parallel.COMPLETION_STATUS_KHR) === true
		);
	}
}

type G = { gl: WebGL2RenderingContext; passes: Pass[]; dispose(): void };

export function init(canvas: HTMLCanvasElement): G {
	const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
	if (!gl) throw new Error('No WebGL2');
	if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
		throw new Error('No half float targets');
	gl.bindVertexArray(gl.createVertexArray());
	gl.blendFunc(gl.ONE, gl.ONE);
	return {
		gl,
		passes: [],
		dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext()
	};
}

/** Resolves when the browser has compiled every shader, without holding the page meanwhile */
export async function compiled(g: G) {
	while (!g.passes.every((p) => p.done)) await new Promise((r) => setTimeout(r, 30));
}

export function surface(_g: G, canvas: HTMLCanvasElement, { dpr }: { dpr: number | number[] }) {
	const [min, max] = Array.isArray(dpr) ? dpr : [dpr, dpr];
	return {
		fbo: null,
		get size(): [number, number] {
			const k = Math.min(Math.max(devicePixelRatio, min!), max!);
			const w = Math.max(1, Math.round(canvas.clientWidth * k));
			const h = Math.max(1, Math.round(canvas.clientHeight * k));
			if (canvas.width !== w) canvas.width = w;
			if (canvas.height !== h) canvas.height = h;
			return [w, h];
		}
	};
}

export const sampler = () => 0;

export function draw(
	g: G,
	o: { shader: { vertex: string; fragment: string }; vertices: number; instances: number }
) {
	const pass = new Pass(g.gl, o.shader.vertex, o.shader.fragment, true);
	g.passes.push(pass);
	return Object.assign(pass, { vertices: o.vertices });
}

export function effect(g: G, fragment: string) {
	const pass = new Pass(g.gl, VERTEX, fragment);
	g.passes.push(pass);
	return Object.assign(pass, { vertices: 3 });
}

function texture(gl: WebGL2RenderingContext) {
	const tex = gl.createTexture()!;
	gl.bindTexture(gl.TEXTURE_2D, tex);
	for (const [key, value] of [
		[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
		[gl.TEXTURE_MAG_FILTER, gl.LINEAR],
		[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
		[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
	])
		gl.texParameteri(gl.TEXTURE_2D, key!, value!);
	return tex;
}

export function target({ gl }: G, { size }: { size: [number, number] }): Target {
	const tex = texture(gl);
	gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, ...size);
	const fbo = gl.createFramebuffer();
	gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
	return {
		size,
		colors: [{ tex }],
		fbo,
		destroy() {
			gl.deleteFramebuffer(fbo);
			gl.deleteTexture(tex);
		}
	};
}

type Drawable = Pass & { vertices: number };
type PassOptions = { target: { size: [number, number]; fbo: WebGLFramebuffer | null } };
type Painter = { draw(d: Drawable, o?: { instances: number }): void };

export function frame(
	{ gl }: G,
	render: (f: { pass(o: PassOptions, paint: (p: Painter) => void): void }) => void
) {
	// Every call would silently do nothing
	if (gl.isContextLost()) throw new Error('WebGL context lost');
	render({
		pass({ target: { size, fbo } }, paint) {
			gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
			gl.viewport(0, 0, ...size);
			gl.clearColor(0, 0, 0, 1);
			gl.clear(gl.COLOR_BUFFER_BIT);
			paint({ draw: (d, o) => d.draw(d.vertices, o?.instances ?? 1) });
		}
	});
}

/**
 * The black hole as one frame of hole/hole.ts, saved as a grey picture: its light (square root of
 * a quarter of it) above, how much it hides below. Tracing it here would be too much for a phone.
 */
export async function createHole(_gl: unknown, { gl }: G) {
	const image = new Image();
	image.src = '/assets/black-hole.webp';
	await image.decode();
	const tex = texture(gl);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
	return { picture: { colors: [{ tex }] }, draw() {} };
}
