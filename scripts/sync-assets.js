/**
 * Gera src/game/assets/manifest.ts com todas as imagens de assets/game
 * (o Metro só empacota imagens com require() de caminho fixo, então a lista é gerada aqui).
 *
 * As imagens do app ficam em assets/game e são organizadas lá mesmo (pastas ceu, controles,
 * personagens...). Rode este script sempre que adicionar, mover ou renomear imagens:
 *     npm run sync-assets
 * A chave de cada imagem é o caminho dentro de assets/game sem a extensão, por exemplo
 * 'ceu/nuvem' ou 'controles/esquerda'.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'assets', 'game');
const MANIFEST = path.join(__dirname, '..', 'src', 'game', 'assets', 'manifest.ts');

const found = [];
function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(ent => {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (/\.(png|jpe?g)$/i.test(ent.name)) found.push(path.relative(ROOT, full).split(path.sep).join('/'));
    });
}

if (!fs.existsSync(ROOT)) {
    console.error('Pasta de imagens não encontrada: ' + ROOT);
    process.exit(1);
}
walk(ROOT);
found.sort();

const lines = found.map(rel => `    '${rel.replace(/\.(png|jpe?g)$/i, '')}': require('../../../assets/game/${rel}'),`);
const out = `// Gerado por scripts/sync-assets.js. Não edite à mão: rode \`npm run sync-assets\`.
// Chave = caminho dentro de assets/game sem a extensão.
export const IMAGE_MANIFEST: Record<string, number> = {
${lines.join('\n')}
};
`;
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, out);
console.log(found.length + ' imagens no manifesto (src/game/assets/manifest.ts)');
