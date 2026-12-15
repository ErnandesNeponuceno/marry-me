/**
 * MARRY ME - Carregamento das imagens e da fonte para o Skia.
 *
 * img(chave) devolve sempre o mesmo objeto, no formato que o código do jogo web espera
 * (complete, naturalWidth, naturalHeight), mais o SkImage em .sk. A chave é o caminho dentro de
 * img/ sem a extensão, por exemplo 'personagens/noivo/noivo-frame-1'.
 */
import { Skia } from '@shopify/react-native-skia';
import { Image as RNImage } from 'react-native';

import { setTypeface } from '../skia/canvas2d';
import { IMAGE_MANIFEST } from './manifest';

const IMAGES = {};

export function img(key) {
    let im = IMAGES[key];
    if (!im) {
        im = { key, sk: null, complete: false, naturalWidth: 0, naturalHeight: 0 };
        IMAGES[key] = im;
    }
    return im;
}

function assetUri(mod) {
    return RNImage.resolveAssetSource(mod).uri;
}

async function loadOne(im) {
    const mod = IMAGE_MANIFEST[im.key];
    try {
        if (mod !== undefined) {
            const data = await Skia.Data.fromURI(assetUri(mod));
            const sk = Skia.Image.MakeImageFromEncoded(data);
            if (sk) {
                im.sk = sk;
                im.naturalWidth = sk.width();
                im.naturalHeight = sk.height();
            }
        }
    } catch {
        // imagem com problema: o jogo continua (o desenho daquela peça é pulado)
    }
    im.complete = true;
}

// Carrega todas as imagens do manifesto (4 por vez). onProgress recebe de 0 a 1.
export async function loadAllImages(onProgress) {
    const list = Object.keys(IMAGE_MANIFEST).map(img).filter(im => !im.complete);
    let done = 0;
    let next = 0;
    const worker = async () => {
        while (next < list.length) {
            const im = list[next++];
            await loadOne(im);
            done++;
            if (onProgress) onProgress(done / list.length);
        }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
}

// Imagens que o jogo pede mas que não existem em assets/game (nome errado ou arquivo movido)
export function missingImages() {
    return Object.keys(IMAGES).filter(k => IMAGE_MANIFEST[k] === undefined);
}

let fontLoaded = false;

// Fonte pixelada do jogo (a mesma do jogo web), para os textos desenhados no canvas
export async function loadGameFont() {
    if (fontLoaded) return;
    try {
        const data = await Skia.Data.fromURI(assetUri(require('@expo-google-fonts/press-start-2p/400Regular/PressStart2P_400Regular.ttf')));
        const tf = Skia.Typeface.MakeFreeTypeFaceFromData(data);
        if (tf) setTypeface(tf);
    } catch {
        // sem a fonte, o Skia usa a padrão do sistema
    }
    fontLoaded = true;
}
