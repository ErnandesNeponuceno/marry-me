/**
 * Cores e fonte da interface do jogo (as mesmas variáveis do CSS do jogo web).
 */
import { IMAGE_MANIFEST } from '@/game/assets/manifest';

export const PIXEL_FONT = 'PressStart2P_400Regular';

export const GameColors = {
    winTop: '#2a3cc0',
    winBot: '#0c1458',
    winBorder: '#f2eedd',
    winBorderShade: '#8f8fc4',
    winInner: '#5b6ce8',
    winOutline: '#05061c',
    pink: '#ff6f91',
    pinkDark: '#c9184a',
    gold: '#ffd166',
    textLight: '#f8f4e6',
    textDim: '#b9c1ff',
    background: '#120c1c'
};

/** Imagem do jogo para a interface (chave = caminho em img/ sem a extensão). */
export function gameImage(key: string): number {
    return IMAGE_MANIFEST[key];
}
