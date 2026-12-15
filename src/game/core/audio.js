/**
 * MARRY ME - Sons do jogo.
 *
 * O jogo chama playSound(tipo) nos mesmos lugares do jogo web ('jump', 'ring', 'heart', 'hit',
 * 'stomp', 'fire', 'charge', 'shutter', 'throw', 'glass', 'bouquet', 'life', 'firework',
 * 'proposal', 'win'). Quem toca de verdade é o backend registrado pela interface
 * (src/game/sounds.ts, com expo-audio); fora do app (testes em Node) não toca nada.
 */

let backend = null;

export function setSoundBackend(fn) {
    backend = fn;
}

export function playSound(type) {
    if (backend) backend(type);
}
