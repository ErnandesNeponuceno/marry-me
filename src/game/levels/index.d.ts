export interface LevelWin {
    title: (couple: string) => string;
    /** nomes das imagens de img/ui mostradas na tela de vitória */
    icons: (couple: string) => string[];
    text: string;
}

export interface Level {
    name: string;
    win: LevelWin;
    loveLabel?: string;
    [key: string]: unknown;
}

export const LEVELS: Record<number, Level>;
export function hasPhase(n: number): boolean;
export function phaseNumbers(): number[];
