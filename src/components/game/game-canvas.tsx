/**
 * Tela do jogo desenhada com React Native Skia.
 *
 * A cada quadro da tela, o jogo avança em passos fixos de 1/60 s (como no jogo web, mesmo em
 * celulares de 90 ou 120 Hz) e o desenho é gravado numa SkPicture, que o Skia mostra na tela.
 */
import { Canvas, Group, Picture, Skia, type SkPicture } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';

import { GAME_H, render, step } from '@/game/engine';

const STEP_MS = 1000 / 60;

function recordFrame(viewW: number): SkPicture {
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording({ x: 0, y: 0, width: viewW, height: GAME_H });
    render(canvas);
    return recorder.finishRecordingAsPicture();
}

/** viewW = largura lógica do jogo (altura lógica 540); scale = pontos da tela por pixel lógico */
export function GameCanvas({ scale, viewW, running }: { scale: number; viewW: number; running: boolean }) {
    const picture = useSharedValue<SkPicture>(recordFrame(viewW));

    useEffect(() => {
        if (!running) return;
        let raf = 0;
        let last = 0;
        let acc = 0;
        const loop = (now: number) => {
            if (last === 0) last = now;
            acc += Math.min(100, now - last);   // depois de uma pausa longa, não tenta recuperar tudo
            last = now;
            let steps = 0;
            while (acc >= STEP_MS && steps < 4) {
                step();
                acc -= STEP_MS;
                steps++;
            }
            if (steps > 0) picture.value = recordFrame(viewW);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [running, picture, viewW]);

    return (
        <Canvas style={{ width: viewW * scale, height: GAME_H * scale }}>
            <Group transform={[{ scale }]}>
                <Picture picture={picture} />
            </Group>
        </Canvas>
    );
}
