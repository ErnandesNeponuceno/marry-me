/**
 * MARRY ME - Lista das fases do app. Cada fase fica em um arquivo (levels/faseN.js) só com dados.
 *
 * Para criar uma fase nova: copie uma fase existente, mude os dados e registre aqui.
 * O app pode ter mais fases que o jogo web; a ordem das chaves é a ordem de jogo.
 */
import FASE1 from './fase1';
import FASE2 from './fase2';
import FASE3 from './fase3';
import FASE4 from './fase4';
import FASE5 from './fase5';

export const LEVELS = {
    1: FASE1,
    2: FASE2,
    3: FASE3,
    4: FASE4,
    5: FASE5
};

export function hasPhase(n) {
    return !!LEVELS[n];
}

export function phaseNumbers() {
    return Object.keys(LEVELS).map(Number).sort((a, b) => a - b);
}
