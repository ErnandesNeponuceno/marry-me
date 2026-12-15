/**
 * Sons do jogo com expo-audio. Cada som tem 2 players, para o mesmo efeito poder se repetir
 * (por exemplo, duas alianças seguidas) sem cortar o anterior.
 * Os arquivos são gerados por `npm run make-sounds` (scripts/make-sounds.js).
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { setSoundBackend } from '@/game/core/audio';

const FILES = {
    jump: require('../../assets/sounds/jump.wav'),
    ring: require('../../assets/sounds/ring.wav'),
    heart: require('../../assets/sounds/heart.wav'),
    hit: require('../../assets/sounds/hit.wav'),
    stomp: require('../../assets/sounds/stomp.wav'),
    fire: require('../../assets/sounds/fire.wav'),
    charge: require('../../assets/sounds/charge.wav'),
    shutter: require('../../assets/sounds/shutter.wav'),
    throw: require('../../assets/sounds/throw.wav'),
    glass: require('../../assets/sounds/glass.wav'),
    bouquet: require('../../assets/sounds/bouquet.wav'),
    life: require('../../assets/sounds/life.wav'),
    firework: require('../../assets/sounds/firework.wav'),
    proposal: require('../../assets/sounds/proposal.wav'),
    win: require('../../assets/sounds/win.wav')
} as const;

type SoundName = keyof typeof FILES;

const pools: Partial<Record<SoundName, { players: AudioPlayer[]; next: number }>> = {};

function poolFor(name: SoundName) {
    let pool = pools[name];
    if (!pool) {
        pool = { players: [createAudioPlayer(FILES[name]), createAudioPlayer(FILES[name])], next: 0 };
        pools[name] = pool;
    }
    return pool;
}

function play(type: string) {
    if (!(type in FILES)) return;
    try {
        const pool = poolFor(type as SoundName);
        const player = pool.players[pool.next];
        pool.next = (pool.next + 1) % pool.players.length;
        player.seekTo(0);
        player.play();
    } catch {
        // um som que falha não deve parar o jogo
    }
}

let installed = false;

/** Liga os sons ao jogo (chamar uma vez ao abrir a tela do jogo). */
export function installSounds() {
    if (installed) return;
    installed = true;
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
    setSoundBackend(play);
    // cria os players agora, para o primeiro toque de cada som não atrasar
    (Object.keys(FILES) as SoundName[]).forEach(poolFor);
}
