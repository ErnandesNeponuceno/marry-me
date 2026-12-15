/**
 * Tela da partida: capa de carregamento, o jogo (Skia), HUD, botões de toque e as telas de fim de fase.
 *
 * Regras de progressão (as mesmas do jogo web):
 * - perder volta ao início da fase em que o jogador estava, com 3 vidas e os pontos do começo dela;
 * - vencer soma 1.000 pontos por vida e, se houver próxima fase, leva os pontos, alianças e vidas.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { GameCanvas } from '@/components/game/game-canvas';
import { Hud } from '@/components/game/hud';
import { GameOverScreen, LoadingCover, WinScreen, type OverlayAction } from '@/components/game/overlays';
import { TouchControls } from '@/components/game/touch-controls';
import { GameColors } from '@/constants/game-theme';
import {
    GAME_H, fitToScreen,
    getGameState, loadGame, preparePhase, setKey, setListener, skip, startPhase, stopGame,
    type Carry, type CoupleId, type EndResult, type HudData
} from '@/game/engine';
import { LEVELS, hasPhase } from '@/game/levels';
import { installSounds } from '@/game/sounds';

const FRESH: Carry = { score: 0, rings: 0, lives: 3 };

const EMPTY_HUD: HudData = { rings: 0, score: 0, lives: 3, progress: 0, power: 0, visible: false };

export default function GameScreen() {
    const params = useLocalSearchParams<{ couple?: string; phase?: string }>();
    const couple = (['hetero', 'gay', 'lesbian'].includes(params.couple ?? '') ? params.couple : 'hetero') as CoupleId;
    const firstPhase = hasPhase(Number(params.phase)) ? Number(params.phase) : 1;

    // Tamanho real da área da tela (medido no próprio layout: no Android, useWindowDimensions
    // pode não contar as barras do sistema escondidas e deixava margens nos lados)
    const win = useWindowDimensions();
    const [area, setArea] = useState<{ w: number; h: number } | null>(null);
    const areaW = area ? area.w : win.width;
    const areaH = area ? area.h : win.height;
    // o jogo ocupa a tela inteira: altura lógica 540 e largura conforme o formato da tela
    const { scale, viewW } = useMemo(() => fitToScreen(areaW, areaH), [areaW, areaH]);

    const [phase, setPhase] = useState(firstPhase);
    const [loading, setLoading] = useState<{ text: string; progress: number } | null>({ text: 'Preparando o cenário...', progress: 0 });
    const [hud, setHud] = useState<HudData>(EMPTY_HUD);
    const [result, setResult] = useState<EndResult | null>(null);
    // pontos, alianças e vidas com que a fase atual começou (para repetir a fase ou seguir para a próxima)
    const carryRef = useRef<Carry>(FRESH);
    const aliveRef = useRef(true);

    // Avisos do jogo: HUD e fim da fase
    useEffect(() => {
        aliveRef.current = true;
        setListener((type, data) => {
            if (type === 'hud') setHud(data as HudData);
            if (type === 'end') setResult(data as EndResult);
        });
        return () => {
            aliveRef.current = false;
            setListener(null);
            stopGame();
        };
    }, []);

    // Prepara a fase por trás da capa e começa (a capa fica pelo menos 0,8 s, para não piscar)
    const load = useCallback(async (n: number, carry: Carry, text: string) => {
        const startedAt = Date.now();
        installSounds();
        await loadGame(p => setLoading({ text, progress: p * 0.8 }));
        await preparePhase(n, p => setLoading({ text, progress: 0.8 + p * 0.2 }));
        if (!aliveRef.current) return;   // o jogador saiu da tela durante o carregamento
        carryRef.current = carry;
        setPhase(n);
        startPhase(n, couple, carry);
        await new Promise(r => setTimeout(r, Math.max(0, 800 - (Date.now() - startedAt))));
        setLoading(null);
    }, [couple]);

    // Botões das telas de fim de fase: mostra a capa e carrega a fase
    const begin = (n: number, carry: Carry, text: string) => {
        setResult(null);
        setLoading({ text, progress: 0 });
        load(n, carry, text);
    };

    // Primeira fase: a capa já começa visível; o carregamento começa logo depois de a tela aparecer
    useEffect(() => {
        const t = setTimeout(() => load(firstPhase, FRESH, 'Preparando o cenário...'), 0);
        return () => clearTimeout(t);
    }, [load, firstPhase]);

    const level = LEVELS[phase];
    const label = `FASE ${phase} - ${level.loveLabel || 'DISTÂNCIA DO AMOR'}`;

    let overlay = null;
    if (result && !result.won) {
        const title = phase === 1 ? (couple === 'gay' ? 'ELE ESCAPOU!' : 'ELA ESCAPOU!') : `FASE ${phase} PERDIDA!`;
        const message = phase === 1 ? result.message : `${result.message} Você ganhou mais uma chance.`;
        const actions: OverlayAction[] = [
            { label: phase === 1 ? 'TENTAR NOVAMENTE' : `TENTAR A FASE ${phase}`, onPress: () => begin(phase, { ...carryRef.current, lives: 3 }, `Preparando a Fase ${phase}...`) },
            { label: 'TROCAR CASAL', onPress: () => router.back(), kind: 'secondary' }
        ];
        overlay = <GameOverScreen title={title} message={message} actions={actions} />;
    } else if (result && result.won) {
        const next = phase + 1;
        const actions: OverlayAction[] = hasPhase(next)
            ? [
                { label: `JOGAR A FASE ${next}`, onPress: () => begin(next, { score: result.score, rings: result.rings, lives: result.lives }, `Preparando a Fase ${next}...`) },
                { label: 'SAIR DO JOGO', onPress: () => router.back(), kind: 'secondary' }
            ]
            : [
                { label: 'JOGAR NOVAMENTE', onPress: () => begin(1, FRESH, 'Preparando o cenário...') },
                { label: 'TROCAR CASAL', onPress: () => router.back(), kind: 'secondary' }
            ];
        overlay = (
            <WinScreen
                title={level.win.title(couple)}
                icons={level.win.icons(couple)}
                text={level.win.text}
                rings={result.rings}
                bonus={result.bonus}
                total={result.score}
                actions={actions}
            />
        );
    }

    const playing = !loading && !result;

    return (
        <View
            style={styles.screen}
            onLayout={e => {
                const { width: w, height: h } = e.nativeEvent.layout;
                if (!area || Math.abs(area.w - w) > 0.5 || Math.abs(area.h - h) > 0.5) setArea({ w, h });
            }}>
            <StatusBar hidden />
            <View style={{ width: viewW * scale, height: GAME_H * scale }}>
                <GameCanvas scale={scale} viewW={viewW} running={!loading} />
                <Hud hud={hud} label={label} scale={scale} />
            </View>
            {playing && (
                <TouchControls
                    width={areaW}
                    height={areaH}
                    onKey={setKey}
                    onTap={() => { if (getGameState() === 'PROPOSAL') skip(); }}
                />
            )}
            {overlay}
            {loading && <LoadingCover text={loading.text} progress={loading.progress} />}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: GameColors.background,
        alignItems: 'center',
        justifyContent: 'center'
    }
});
