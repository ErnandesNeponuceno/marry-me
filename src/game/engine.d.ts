import type { SkCanvas } from '@shopify/react-native-skia';

export type CoupleId = 'hetero' | 'gay' | 'lesbian';

export type GameKey = 'left' | 'right' | 'up' | 'shoot';

export interface Carry {
    score: number;
    rings: number;
    lives: number;
}

export interface HudData {
    rings: number;
    score: number;
    lives: number;
    /** distância percorrida, de 0 a 100 */
    progress: number;
    /** poder do buquê restante, de 0 a 1 (0 = sem poder) */
    power: number;
    visible: boolean;
}

export type EndResult =
    | { won: true; phase: number; rings: number; bonus: number; score: number; lives: number }
    | { won: false; phase: number; message: string };

export type GameListener = ((type: 'hud', data: HudData) => void) & ((type: 'end', data: EndResult) => void);

export const GAME_H: number;

/** Ajusta a área do jogo à tela (em pontos): devolve a escala e a largura lógica (altura lógica = 540). */
export function fitToScreen(screenW: number, screenH: number): { scale: number; viewW: number };

export function loadGame(onProgress?: (p: number) => void): Promise<void>;
export function preparePhase(phase: number, onProgress?: (p: number) => void): Promise<void>;
export function startPhase(phase: number, couple: CoupleId, carry?: Carry): void;
export function stopGame(): void;
export function step(): void;
export function render(canvas: SkCanvas): void;
export function setKey(name: GameKey, down: boolean): void;
export function skip(): void;
export function getGameState(): 'START' | 'PLAYING' | 'PROPOSAL' | 'WIN' | 'GAMEOVER';
export function setListener(fn: ((type: string, data: unknown) => void) | null): void;
