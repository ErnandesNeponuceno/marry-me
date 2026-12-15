/**
 * Tela inicial: a capa do jogo, a escolha do casal e o botão PLAY.
 * Em modo de desenvolvimento aparece também o menu de teste, que leva direto a uma fase.
 */
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameButton, PixelText, RpgWindow, UiIcon } from '@/components/game/rpg';
import { GameColors, gameImage } from '@/constants/game-theme';
import type { CoupleId } from '@/game/engine';
import { phaseNumbers } from '@/game/levels';
import { COUPLES, coupleHeads } from '@/game/levels/couples';

export default function StartScreen() {
    const insets = useSafeAreaInsets();
    const [couple, setCouple] = useState<CoupleId>('hetero');

    const play = (phase: number) => router.push({ pathname: '/game', params: { couple, phase: String(phase) } });

    return (
        <View style={styles.screen}>
            <StatusBar hidden />
            <Image source={gameImage('capa')} style={StyleSheet.absoluteFill} contentFit="cover" />

            <View style={[styles.bottom, { paddingBottom: insets.bottom + 10 }]}>
                <RpgWindow translucent style={styles.panelOuter}>
                    <View style={styles.panel}>
                        <PixelText size={11} color={GameColors.gold} style={styles.heading}>ESCOLHA O CASAL</PixelText>
                        <View style={styles.row}>
                            <View style={styles.cards}>
                                {COUPLES.map(c => {
                                    const selected = c.id === couple;
                                    const [a, b] = coupleHeads(c.id);
                                    return (
                                        <Pressable key={c.id} onPress={() => setCouple(c.id)}>
                                            <View style={[styles.card, selected && styles.cardSelected]}>
                                                <View style={styles.heads}>
                                                    <UiIcon name={a} size={30} />
                                                    <UiIcon name="anel" size={22} />
                                                    <UiIcon name={b} size={30} />
                                                </View>
                                                <PixelText size={8}>{c.label.toUpperCase()}</PixelText>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                            <GameButton label="PLAY" kind="play" size={16} onPress={() => play(1)} />
                        </View>

                        {__DEV__ && (
                            <View style={styles.dev}>
                                <PixelText size={7} color={GameColors.textDim}>TESTE: IR DIRETO PARA A FASE</PixelText>
                                <View style={styles.devButtons}>
                                    {phaseNumbers().map(n => (
                                        <Pressable key={n} onPress={() => play(n)} style={styles.devButton}>
                                            <PixelText size={7}>{'FASE ' + n}</PixelText>
                                        </Pressable>
                                    ))}
                                </View>
                            </View>
                        )}
                    </View>
                </RpgWindow>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: GameColors.background
    },
    bottom: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
    panelOuter: {
        width: '94%',
        maxWidth: 900
    },
    panel: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        alignItems: 'center'
    },
    heading: {
        marginBottom: 6
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 22,
        flexWrap: 'wrap'
    },
    cards: {
        flexDirection: 'row',
        gap: 10
    },
    card: {
        alignItems: 'center',
        gap: 4,
        minWidth: 112,
        paddingVertical: 6,
        paddingHorizontal: 8,
        backgroundColor: GameColors.winBot,
        borderWidth: 3,
        borderColor: GameColors.winBorder,
        borderRadius: 6
    },
    cardSelected: {
        borderColor: GameColors.gold,
        backgroundColor: '#1c2aa6',
        shadowColor: GameColors.gold,
        shadowOpacity: 0.8,
        shadowRadius: 8,
        elevation: 6
    },
    heads: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2
    },
    dev: {
        marginTop: 8,
        paddingTop: 6,
        borderTopWidth: 1,
        borderStyle: 'dashed',
        borderColor: 'rgba(255,255,255,0.35)',
        alignItems: 'center',
        alignSelf: 'stretch'
    },
    devButtons: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4
    },
    devButton: {
        paddingVertical: 5,
        paddingHorizontal: 10,
        backgroundColor: '#3c2a4d',
        borderWidth: 2,
        borderColor: GameColors.textDim,
        borderRadius: 4
    }
});
