/**
 * Peças de interface no estilo das janelas RPG 16-bit do jogo web: janela, texto pixelado e botão.
 */
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { GameColors, PIXEL_FONT, gameImage } from '@/constants/game-theme';

export function PixelText({ children, style, size = 12, color = GameColors.textLight, shadow = true }: {
    children: ReactNode;
    style?: StyleProp<TextStyle>;
    size?: number;
    color?: string;
    shadow?: boolean;
}) {
    return (
        <Text
            style={[
                { fontFamily: PIXEL_FONT, fontSize: size, color, lineHeight: Math.round(size * 1.6) },
                shadow && styles.shadow,
                style
            ]}>
            {children}
        </Text>
    );
}

export function RpgWindow({ children, style, translucent }: { children: ReactNode; style?: StyleProp<ViewStyle>; translucent?: boolean }) {
    return (
        <View style={[styles.outline, style]}>
            <View style={[styles.window, translucent && styles.translucent]}>
                <View style={styles.inner}>{children}</View>
            </View>
        </View>
    );
}

/** Ícone pequeno de interface (img/ui). */
export function UiIcon({ name, size }: { name: string; size: number }) {
    return <Image source={gameImage('ui/' + name)} style={{ width: size, height: size }} contentFit="contain" />;
}

type ButtonKind = 'primary' | 'secondary' | 'play';

export function GameButton({ label, onPress, kind = 'primary', size = 12 }: { label: string; onPress: () => void; kind?: ButtonKind; size?: number }) {
    const bg = kind === 'play' ? '#ffc233' : kind === 'secondary' ? '#33334e' : '#2a3cc0';
    const inner = kind === 'play' ? '#fff3b8' : kind === 'secondary' ? '#5a5a7a' : GameColors.winInner;
    const color = kind === 'play' ? '#3a2000' : GameColors.textLight;
    return (
        <Pressable onPress={onPress} hitSlop={6}>
            {({ pressed }) => (
                <View style={[styles.btnShadow, pressed && styles.btnPressed]}>
                    <View style={[styles.btnBorder, { backgroundColor: bg }]}>
                        <View style={[styles.btnInner, { borderColor: inner }]}>
                            <PixelText size={size} color={color} shadow={kind !== 'play'} style={styles.btnLabel}>{label}</PixelText>
                        </View>
                    </View>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    shadow: {
        textShadowColor: GameColors.winOutline,
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 0
    },
    outline: {
        borderWidth: 3,
        borderColor: GameColors.winOutline,
        borderRadius: 9
    },
    window: {
        borderWidth: 3,
        borderColor: GameColors.winBorder,
        borderRadius: 6,
        backgroundColor: GameColors.winBot,
        overflow: 'hidden'
    },
    translucent: {
        backgroundColor: 'rgba(12, 20, 88, 0.62)'
    },
    inner: {
        borderWidth: 2,
        borderColor: GameColors.winInner,
        borderRadius: 3
    },
    btnShadow: {
        borderWidth: 3,
        borderColor: GameColors.winOutline,
        borderRadius: 9,
        borderBottomWidth: 7,
        backgroundColor: GameColors.winOutline
    },
    btnPressed: {
        borderBottomWidth: 3,
        marginTop: 4
    },
    btnBorder: {
        borderWidth: 3,
        borderColor: GameColors.winBorder,
        borderRadius: 6
    },
    btnInner: {
        borderWidth: 2,
        borderRadius: 3,
        paddingVertical: 10,
        paddingHorizontal: 22,
        alignItems: 'center'
    },
    btnLabel: {
        letterSpacing: 1
    }
});
