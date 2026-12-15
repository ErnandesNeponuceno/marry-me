/**
 * Lista o tamanho (em pixels) e o peso de cada imagem de assets/game, lendo o cabeçalho do PNG/JPEG.
 * Uso: node scripts/image-sizes.js [pasta]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'assets', 'game'));

function size(file) {
    const b = fs.readFileSync(file);
    if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    // JPEG: procura o marcador SOF
    let i = 2;
    while (i < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        i += 2 + b.readUInt16BE(i + 2);
    }
    return { w: 0, h: 0 };
}

const rows = [];
let total = 0;
function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) return walk(f);
        if (!/\.(png|jpe?g)$/i.test(e.name)) return;
        const s = size(f);
        const kb = fs.statSync(f).size / 1024;
        total += kb;
        rows.push(`${path.relative(ROOT, f).split(path.sep).join('/')}\t${s.w}x${s.h}\t${Math.round(kb)} KB`);
    });
}
walk(ROOT);
console.log(rows.sort().join('\n'));
console.log(`TOTAL: ${rows.length} imagens, ${(total / 1024).toFixed(1)} MB`);
