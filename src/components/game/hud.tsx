/**
 * HUD do jogo: alianças e pontos, barra de distância, vidas e o indicador do poder do buquê.
 */
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { GameColors, gameImage } from '@/constants/game-theme';
import type { HudData } from '@/game/engine';

import { PixelText, RpgWindow, UiIcon } from './rpg';

export function Hud({ hud, label, scale }: { hud: HudData; label: string; scale: number }) {
    if (!hud.visible) return null;
    const fs = Math.max(8, Math.round(13 * scale));
    const icon = Math.round(fs * 1.5);
    return (
        <View pointerEvents="none" style={[styles.row, { top: 10 * scale, left: 12 * scale, right: 12 * scale }]}>
            <RpgWindow>
                <View style={styles.badge}>
                    <UiIcon name="anel" size={icon} />
                    <PixelText size={fs}>{hud.rings}</PixelText>
                    <PixelText size={fs} color={GameColors.gold}> ★ </PixelText>
                    <PixelText size={fs}>{String(hud.score).padStart(6, '0')}</PixelText>
                </View>
                {hud.power > 0 && (
                    <View style={styles.power}>
                        <View style={styles.powerTitle}>
                            <Image source={gameImage('ui/buque')} style={{ width: fs, height: fs }} contentFit="contain" />
                            <PixelText size={Math.max(7, fs - 5)}> PODER DO BUQUÊ</PixelText>
                        </View>
                        <View style={styles.barBg}>
                            <View style={[styles.powerFill, { width: `${hud.power * 100}%` }]} />
                        </View>
                    </View>
                )}
            </RpgWindow>

            <RpgWindow style={styles.middle}>
                <View style={styles.progressBox}>
                    <PixelText size={Math.max(6, fs - 6)} color={GameColors.gold} style={styles.center}>{label}</PixelText>
                    <View style={[styles.barBg, { height: Math.max(8, 12 * scale) }]}>
                        <View style={[styles.loveFill, { width: `${hud.progress}%` }]} />
                    </View>
                </View>
            </RpgWindow>

            <RpgWindow>
                <View style={styles.badge}>
                    <UiIcon name="coracao" size={icon} />
                    <PixelText size={fs}>{hud.lives}</PixelText>
                </View>
            </RpgWindow>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        position: 'absolute',
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between'
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4
    },
    middle: {
        flex: 1,
        maxWidth: 300,
        marginHorizontal: 12
    },
    progressBox: {
        paddingHorizontal: 10,
        paddingVertical: 4
    },
    center: {
        textAlign: 'center'
    },
    barBg: {
        height: 8,
        backgroundColor: GameColors.winOutline,
        borderWidth: 2,
        borderColor: GameColors.winBorderShade,
        overflow: 'hidden'
    },
    loveFill: {
        height: '100%',
        backgroundColor: '#ff4d7d'
    },
    power: {
        paddingHorizontal: 10,
        paddingBottom: 6
    },
    powerTitle: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    powerFill: {
        height: '100%',
        backgroundColor: GameColors.pink
    }
});
