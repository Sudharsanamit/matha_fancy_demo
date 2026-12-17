/**
 * The smallest useful WebGL2 layer: one full-canvas quad and one fragment shader.
 * Both 3D moments on the site run on this, so no 3D library is shipped.
 */
const VERTEX = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

type Value = number | readonly number[];

export class GlQuad {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private locations = new Map<string, WebGLUniformLocation | null>();
  private textures: WebGLTexture[] = [];

  private constructor(private canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, fragment: string) {
    this.gl = gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader failed");
      return shader;
    };
    this.program = gl.createProgram()!;
    gl.attachShader(this.program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(this.program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program) ?? "link failed");
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(this.program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  }

  /** Returns null when WebGL2 is missing or the shader fails: callers keep their still image. */
  static create(canvas: HTMLCanvasElement, fragment: string, alpha = false) {
    const gl = canvas.getContext("webgl2", { alpha, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) return null;
    try {
      return new GlQuad(canvas, gl, fragment);
    } catch (error) {
      console.warn("WebGL layer disabled:", error);
      return null;
    }
  }

  texture(name: string, image: ImageBitmap) {
    const { gl } = this;
    const unit = this.textures.length;
    const texture = gl.createTexture()!;
    this.textures.push(texture);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.at(name), unit);
  }

  private at(name: string) {
    if (!this.locations.has(name)) this.locations.set(name, this.gl.getUniformLocation(this.program, name));
    return this.locations.get(name)!;
  }

  resize(maxRatio: number) {
    const ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
    const width = Math.round(this.canvas.clientWidth * ratio), height = Math.round(this.canvas.clientHeight * ratio);
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  draw(uniforms: Record<string, Value>) {
    const { gl } = this;
    for (const [name, value] of Object.entries(uniforms)) {
      if (typeof value === "number") gl.uniform1f(this.at(name), value);
      else if (value.length === 2) gl.uniform2f(this.at(name), value[0], value[1]);
      else gl.uniform3f(this.at(name), value[0], value[1], value[2]);
    }
    gl.uniform2f(this.at("uRes"), this.canvas.width, this.canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    this.textures.forEach((t) => this.gl.deleteTexture(t));
    this.gl.deleteProgram(this.program);
  }
}

export async function loadBitmap(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return createImageBitmap(await response.blob());
}
