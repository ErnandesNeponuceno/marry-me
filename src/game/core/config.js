/**
 * MARRY ME - Constantes do jogo (tamanhos, física, linha do chão, comprimento das fases).
 * Os valores são os mesmos do jogo web, para as fases se comportarem igual.
 */

export const OUTLINE = '#1a0f1f';

// Área do jogo em pixels lógicos. A altura é sempre 540 (como no jogo web); a largura acompanha o
// formato da tela do celular (mínimo 960), para o jogo ocupar a tela inteira sem faixas pretas.
// Os módulos que importam SCREEN_W/width enxergam o valor novo depois de setViewWidth().
export const BASE_W = 960;

export let SCREEN_W = BASE_W;

export const SCREEN_H = 540;

export let width = SCREEN_W;

export const height = SCREEN_H;

export function setViewWidth(w) {
    SCREEN_W = Math.max(BASE_W, Math.round(w));
    width = SCREEN_W;
}

// Altura da linha do chão (o terreno visível tem 540 - GROUND_LINE px)
export const GROUND_LINE = 476;

export const LEVEL_W = 8640; // comprimento da fase em pixels (o cenário usa o mesmo valor)

export const DROP = GROUND_LINE - 460; // quanto o mundo desceu em relação ao desenho original

export const GRAVITY = 0.65;

export const LEVEL_LENGTH = LEVEL_W;

export const GROUND_Y = GROUND_LINE;

export const CASTLE_X = LEVEL_LENGTH + 40;   // centro da porta do castelo

export const MAX_LIVES = 5;

export const POWER_DURATION = 600; // 10 segundos de Poder do Buquê

export const FREEZE_DURATION = 300; // 5 segundos: a câmera da fase 3 congela os vilões

export const BOTTLE_GRAVITY = 0.16; // garrafas do convidado: arco raso, bem mais leve que a gravidade do jogo
