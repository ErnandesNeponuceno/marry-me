/**
 * MARRY ME - Ponte entre o desenho do jogo (API do <canvas> 2D do navegador) e o React Native Skia.
 *
 * O jogo web desenha com ctx.fillRect, ctx.drawImage, gradientes, textos etc. Esta classe oferece
 * esse mesmo subconjunto de funções por cima de um SkCanvas, para o código de desenho ser portado
 * quase sem mudanças. createCanvas() faz o papel de document.createElement('canvas'), com uma
 * superfície de pixels em memória (usada para sprites, brilhos e imagens reduzidas em cache).
 */
import { BlendMode, FilterMode, MipmapMode, PaintStyle, Skia, StrokeJoin, TileMode } from '@shopify/react-native-skia';

// ---------- cores (cache: a mesma string vira sempre o mesmo SkColor) ----------
const COLORS = new Map();

function color(str) {
    let c = COLORS.get(str);
    if (!c) {
        c = Skia.Color(str);
        COLORS.set(str, c);
    }
    return c;
}

// ---------- fonte (Press Start 2P, carregada uma vez em loadTypeface) ----------
let TYPEFACE = null;
const FONTS = new Map();

export function setTypeface(tf) {
    TYPEFACE = tf;
    FONTS.clear();
}

function fontFor(size) {
    let f = FONTS.get(size);
    if (!f) {
        f = TYPEFACE ? Skia.Font(TYPEFACE, size) : Skia.Font(undefined, size);
        FONTS.set(size, f);
    }
    return f;
}

function parseFontSize(font) {
    const m = /(\d+(?:\.\d+)?)px/.exec(font || '');
    return m ? Math.round(parseFloat(m[1])) : 10;
}

const BLEND = { 'source-over': BlendMode.SrcOver, 'source-atop': BlendMode.SrcATop, multiply: BlendMode.Multiply };

// retângulo reaproveitado (o Skia lê os campos na hora; não guarda o objeto)
const R = { x: 0, y: 0, width: 0, height: 0 };
const R2 = { x: 0, y: 0, width: 0, height: 0 };

function setR(r, x, y, w, h) {
    r.x = x; r.y = y; r.width = w; r.height = h;
    return r;
}

// ---------- gradientes ----------
class Gradient {
    constructor(kind, args) {
        this.kind = kind;
        this.args = args;
        this.stops = [];
        this.shader = null;
    }

    addColorStop(pos, col) {
        this.stops.push([pos, col]);
        this.shader = null;
    }

    toShader() {
        if (this.shader) return this.shader;
        const cols = this.stops.map(s => color(s[1]));
        const pos = this.stops.map(s => s[0]);
        const a = this.args;
        if (this.kind === 'radial') {
            this.shader = Skia.Shader.MakeTwoPointConicalGradient(
                { x: a[0], y: a[1] }, a[2], { x: a[3], y: a[4] }, a[5], cols, pos, TileMode.Clamp);
        } else {
            this.shader = Skia.Shader.MakeLinearGradient({ x: a[0], y: a[1] }, { x: a[2], y: a[3] }, cols, pos, TileMode.Clamp);
        }
        return this.shader;
    }
}

// Imagem desenhável: SkImage de uma imagem carregada ou de um canvas em memória
function skImageOf(src) {
    if (!src) return null;
    if (src.isOffscreen) return src.snapshot();
    return src.sk || null;
}

export class Ctx2D {
    /**
     * @param {import('@shopify/react-native-skia').SkCanvas} canvas
     * @param {() => void} [onDraw] avisado a cada desenho (o canvas em memória refaz a imagem depois)
     */
    constructor(canvas, onDraw) {
        this.canvas = canvas;
        this.onDraw = onDraw || null;
        this.paint = Skia.Paint();
        this.paint.setAntiAlias(false);
        this.stack = [];
        this.globalAlpha = 1;
        this.fillStyle = '#000000';
        this.strokeStyle = '#000000';
        this.lineWidth = 1;
        this.lineJoin = 'miter';
        this.font = '10px sans-serif';
        this.textAlign = 'left';
        this.textBaseline = 'alphabetic';
        this.globalCompositeOperation = 'source-over';
        this.imageSmoothingEnabled = true;
        this.imageSmoothingQuality = 'low';
        this.path = null;
    }

    setCanvas(canvas) { this.canvas = canvas; }

    // ---------- estado ----------
    save() {
        this.stack.push([this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth, this.lineJoin,
            this.font, this.textAlign, this.textBaseline, this.globalCompositeOperation, this.imageSmoothingEnabled]);
        this.canvas.save();
    }

    restore() {
        const s = this.stack.pop();
        if (s) {
            [this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth, this.lineJoin,
                this.font, this.textAlign, this.textBaseline, this.globalCompositeOperation, this.imageSmoothingEnabled] = s;
        }
        this.canvas.restore();
    }

    translate(x, y) { this.canvas.translate(x, y); }

    scale(x, y) { this.canvas.scale(x, y); }

    rotate(rad) { this.canvas.rotate(rad * 180 / Math.PI, 0, 0); }

    setTransform() { /* cada quadro começa num desenho novo: nada a desfazer */ }

    clearRect() { /* o céu cobre a tela inteira a cada quadro */ }

    // ---------- pincel ----------
    preparePaint(style, stroke) {
        const p = this.paint;
        p.setStyle(stroke ? PaintStyle.Stroke : PaintStyle.Fill);
        p.setBlendMode(BLEND[this.globalCompositeOperation] ?? BlendMode.SrcOver);
        if (style instanceof Gradient) {
            p.setShader(style.toShader());
            p.setColor(color('#000000'));
            p.setAlphaf(this.globalAlpha);
        } else {
            p.setShader(null);
            const c = color(style);
            p.setColor(c);
            p.setAlphaf(c[3] * this.globalAlpha);
        }
        if (stroke) {
            p.setStrokeWidth(this.lineWidth);
            p.setStrokeJoin(this.lineJoin === 'round' ? StrokeJoin.Round : StrokeJoin.Miter);
        }
        return p;
    }

    fillRect(x, y, w, h) {
        if (w <= 0 || h <= 0) return;
        this.canvas.drawRect(setR(R, x, y, w, h), this.preparePaint(this.fillStyle, false));
        if (this.onDraw) this.onDraw();
    }

    createRadialGradient(x0, y0, r0, x1, y1, r1) { return new Gradient('radial', [x0, y0, r0, x1, y1, r1]); }

    createLinearGradient(x0, y0, x1, y1) { return new Gradient('linear', [x0, y0, x1, y1]); }

    // ---------- caminhos (usados em poucos desenhos) ----------
    beginPath() { this.path = Skia.PathBuilder.Make(); }

    moveTo(x, y) { if (this.path) this.path.moveTo(x, y); }

    lineTo(x, y) { if (this.path) this.path.lineTo(x, y); }

    closePath() { if (this.path) this.path.close(); }

    fill() {
        if (!this.path) return;
        this.canvas.drawPath(this.path.build(), this.preparePaint(this.fillStyle, false));
        if (this.onDraw) this.onDraw();
    }

    stroke() {
        if (!this.path) return;
        this.canvas.drawPath(this.path.build(), this.preparePaint(this.strokeStyle, true));
        if (this.onDraw) this.onDraw();
    }

    // ---------- imagens ----------
    drawImage(src, a, b, c, d, e, f, g, h) {
        const img = skImageOf(src);
        if (!img) return;
        const p = this.paint;
        p.setShader(null);
        p.setStyle(PaintStyle.Fill);
        p.setBlendMode(BLEND[this.globalCompositeOperation] ?? BlendMode.SrcOver);
        p.setColor(color('#000000'));
        p.setAlphaf(this.globalAlpha);
        const fm = this.imageSmoothingEnabled ? FilterMode.Linear : FilterMode.Nearest;
        const iw = img.width(), ih = img.height();
        if (c === undefined) {
            // drawImage(img, x, y)
            this.canvas.drawImageRectOptions(img, setR(R, 0, 0, iw, ih), setR(R2, a, b, iw, ih), fm, MipmapMode.None, p);
        } else if (e === undefined) {
            // drawImage(img, x, y, w, h)
            this.canvas.drawImageRectOptions(img, setR(R, 0, 0, iw, ih), setR(R2, a, b, c, d), fm, MipmapMode.None, p);
        } else {
            // drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
            this.canvas.drawImageRectOptions(img, setR(R, a, b, c, d), setR(R2, e, f, g, h), fm, MipmapMode.None, p);
        }
        if (this.onDraw) this.onDraw();
    }

    // ---------- texto ----------
    measureText(text) {
        return { width: fontFor(parseFontSize(this.font)).getTextWidth(String(text)) };
    }

    textOrigin(font, text, x, y) {
        let tx = x;
        if (this.textAlign === 'center' || this.textAlign === 'right') {
            const w = font.getTextWidth(text);
            tx = this.textAlign === 'center' ? x - w / 2 : x - w;
        }
        const m = font.getMetrics();
        let ty = y;
        if (this.textBaseline === 'middle') ty = y - (m.ascent + m.descent) / 2;
        else if (this.textBaseline === 'top') ty = y - m.ascent;
        else if (this.textBaseline === 'bottom') ty = y - m.descent;
        return [tx, ty];
    }

    fillText(text, x, y) {
        text = String(text);
        if (!text) return;
        const font = fontFor(parseFontSize(this.font));
        const [tx, ty] = this.textOrigin(font, text, x, y);
        this.canvas.drawText(text, tx, ty, this.preparePaint(this.fillStyle, false), font);
        if (this.onDraw) this.onDraw();
    }

    strokeText(text, x, y) {
        text = String(text);
        if (!text) return;
        const font = fontFor(parseFontSize(this.font));
        const [tx, ty] = this.textOrigin(font, text, x, y);
        this.canvas.drawText(text, tx, ty, this.preparePaint(this.strokeStyle, true), font);
        if (this.onDraw) this.onDraw();
    }
}

/**
 * Canvas em memória (o equivalente a document.createElement('canvas')). Defina width e height e
 * depois use getContext('2d'). Ao ser desenhado em outro canvas, vira uma imagem (guardada até
 * o próximo desenho nele).
 */
export class OffscreenCanvas {
    constructor(w, h) {
        this.isOffscreen = true;
        this.width = w || 0;
        this.height = h || 0;
        this.surface = null;
        this.ctx = null;
        this.image = null;
        this.pad = 0;
    }

    getContext() {
        if (!this.ctx) {
            this.surface = Skia.Surface.Make(Math.max(1, Math.round(this.width)), Math.max(1, Math.round(this.height)));
            this.ctx = new Ctx2D(this.surface.getCanvas(), () => { this.image = null; });
        }
        return this.ctx;
    }

    snapshot() {
        if (!this.surface) return null;
        if (!this.image) this.image = this.surface.makeImageSnapshot();
        return this.image;
    }
}

export function createCanvas(w, h) {
    return new OffscreenCanvas(w, h);
}
