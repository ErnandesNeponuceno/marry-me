/**
 * Botões de toque: andar para a esquerda e direita (canto esquerdo), beijo e pulo (canto direito).
 *
 * Uma camada só recebe todos os dedos e decide qual botão cada um aperta. Assim dá para correr e
 * pular ao mesmo tempo (vários dedos na tela), o que botões separados do React Native não permitem.
 */
import { Image } from 'expo-image';
import { useRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gameImage } from '@/constants/game-theme';
import type { GameKey } from '@/game/engine';

type Button = { key: GameKey; image: string; x: number; y: number; size: number };

export function TouchControls({ onKey, onTap, width, height }: {
    onKey: (key: GameKey, down: boolean) => void; onTap?: () => void; width: number; height: number;
}) {
    const insets = useSafeAreaInsets();
    const size = Math.round(Math.min(86, Math.max(62, height * 0.187)));
    const gap = Math.round(size * 0.22);
    const bottom = height - insets.bottom - size - 12;
    const left = insets.left + 14;
    const right = width - insets.right - 14 - size;
    const buttons: Button[] = [
        { key: 'left', image: 'esquerda', x: left, y: bottom, size },
        { key: 'right', image: 'direita', x: left + size + gap, y: bottom, size },
        { key: 'shoot', image: 'poder', x: right - size - gap, y: bottom, size },
        { key: 'up', image: 'cima', x: right, y: bottom, size }
    ];
    const pressed = useRef<Record<string, boolean>>({});

    // Qual botão está sob o dedo (com uma margem para facilitar acertar no celular)
    const hit = (px: number, py: number): GameKey | null => {
        const m = gap * 0.6;
        for (const b of buttons) {
            if (px >= b.x - m && px <= b.x + b.size + m && py >= b.y - m * 2 && py <= b.y + b.size + m) return b.key;
        }
        return null;
    };

    const sync = (e: GestureResponderEvent, ended: boolean) => {
        const changed = new Set(ended ? e.nativeEvent.changedTouches.map(t => t.identifier) : []);
        const now: Record<string, boolean> = {};
        e.nativeEvent.touches.forEach(t => {
            if (changed.has(t.identifier)) return;
            const k = hit(t.locationX, t.locationY);
            if (k) now[k] = true;
        });
        (['left', 'right', 'up', 'shoot'] as GameKey[]).forEach(k => {
            if (!!now[k] !== !!pressed.current[k]) onKey(k, !!now[k]);
        });
        pressed.current = now;
    };

    return (
        <View
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onTouchStart={e => {
                if (onTap && !hit(e.nativeEvent.locationX, e.nativeEvent.locationY)) onTap();
                sync(e, false);
            }}
            onTouchMove={e => sync(e, false)}
            onTouchEnd={e => sync(e, true)}
            onTouchCancel={e => sync(e, true)}>
            {buttons.map(b => (
                <View key={b.key} pointerEvents="none" style={[styles.button, { left: b.x, top: b.y, width: b.size, height: b.size }]}>
                    <Image source={gameImage('controles/' + b.image)} style={StyleSheet.absoluteFill} contentFit="contain" />
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    button: {
        position: 'absolute',
        opacity: 0.8   // 80% transparente
    }
});
