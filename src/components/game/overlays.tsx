/**
 * Telas por cima do jogo: capa de carregamento, derrota e vitória (com o extrato de pontos).
 */
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { GameColors, gameImage } from '@/constants/game-theme';

import { GameButton, PixelText, RpgWindow, UiIcon } from './rpg';

export function LoadingCover({ text, progress }: { text: string; progress: number }) {
    return (
        <View style={[StyleSheet.absoluteFill, styles.cover]}>
            <Image source={gameImage('capa')} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={styles.coverBottom}>
                <View style={styles.coverLabel}>
                    <PixelText size={11}>{text}</PixelText>
                </View>
                <View style={styles.loadingBar}>
                    <View style={[styles.loadingFill, { width: `${Math.round(progress * 100)}%` }]} />
                </View>
            </View>
        </View>
    );
}

export type OverlayAction = { label: string; onPress: () => void; kind?: 'primary' | 'secondary' };

export function GameOverScreen({ title, message, actions }: { title: string; message: string; actions: OverlayAction[] }) {
    return (
        <View style={styles.dim}>
            <RpgWindow style={styles.panel}>
                <View style={styles.panelBody}>
                    <UiIcon name="coracao-partido" size={48} />
                    <PixelText size={18} color={GameColors.gold} style={styles.title}>{title}</PixelText>
                    <PixelText size={10} style={styles.text}>{message}</PixelText>
                    <View style={styles.actions}>
                        {actions.map(a => <GameButton key={a.label} label={a.label} onPress={a.onPress} kind={a.kind} size={11} />)}
                    </View>
                </View>
            </RpgWindow>
        </View>
    );
}

const money = (n: number) => n.toLocaleString('pt-BR');

export function WinScreen({ title, icons, text, rings, bonus, total, actions }: {
    title: string; icons: string[]; text: string; rings: number; bonus: number; total: number; actions: OverlayAction[];
}) {
    return (
        <View style={styles.dim}>
            <RpgWindow style={styles.panel}>
                <View style={styles.panelBody}>
                    <View style={styles.icons}>
                        {icons.map((n, i) => <UiIcon key={n + i} name={n} size={40} />)}
                    </View>
                    <PixelText size={18} color={GameColors.gold} style={styles.title}>{title}</PixelText>
                    <PixelText size={10} style={styles.text}>{text}</PixelText>
                    <View style={styles.statement}>
                        <StatementRow label="Alianças" value={money(rings)} />
                        <StatementRow label="Bônus de vida" value={money(bonus)} />
                        <View style={styles.stmtLine} />
                        <StatementRow label="Total" value={money(total)} total />
                    </View>
                    <View style={styles.actions}>
                        {actions.map(a => <GameButton key={a.label} label={a.label} onPress={a.onPress} kind={a.kind} size={11} />)}
                    </View>
                </View>
            </RpgWindow>
        </View>
    );
}

function StatementRow({ label, value, total }: { label: string; value: string; total?: boolean }) {
    const color = total ? GameColors.gold : '#e6eaff';
    const size = total ? 11 : 10;
    return (
        <View style={styles.stmtRow}>
            <PixelText size={size} color={color}>{label}</PixelText>
            <View style={[styles.dots, total && styles.dotsTotal]} />
            <PixelText size={size} color={color}>{value}</PixelText>
        </View>
    );
}

const styles = StyleSheet.create({
    cover: {
        backgroundColor: '#e58aa7',
        justifyContent: 'flex-end',
        alignItems: 'center',
        zIndex: 30
    },
    coverBottom: {
        alignItems: 'center',
        marginBottom: '4%'
    },
    coverLabel: {
        backgroundColor: 'rgba(12, 20, 88, 0.8)',
        borderWidth: 3,
        borderColor: GameColors.winBorder,
        paddingHorizontal: 14,
        paddingVertical: 6,
        marginBottom: 10
    },
    loadingBar: {
        width: 260,
        height: 14,
        backgroundColor: GameColors.winOutline,
        borderWidth: 2,
        borderColor: GameColors.winBorderShade
    },
    loadingFill: {
        height: '100%',
        backgroundColor: '#ff4d7d'
    },
    dim: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(5, 6, 28, 0.35)',
        zIndex: 20
    },
    panel: {
        maxWidth: 620,
        width: '82%',
        maxHeight: '92%'
    },
    panelBody: {
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 14
    },
    icons: {
        flexDirection: 'row',
        gap: 4,
        marginBottom: 6
    },
    title: {
        textAlign: 'center',
        marginVertical: 6
    },
    text: {
        textAlign: 'center',
        marginBottom: 10
    },
    statement: {
        width: '80%',
        maxWidth: 420,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginBottom: 12,
        backgroundColor: 'rgba(16, 26, 120, 0.35)',
        borderWidth: 3,
        borderColor: '#4a5ad6',
        borderRadius: 4
    },
    stmtRow: {
        flexDirection: 'row',
        alignItems: 'flex-end'
    },
    dots: {
        flex: 1,
        minWidth: 12,
        marginHorizontal: 6,
        marginBottom: 8,
        borderBottomWidth: 3,
        borderStyle: 'dotted',
        borderColor: '#6c7ce0'
    },
    dotsTotal: {
        borderColor: '#b89a3a'
    },
    stmtLine: {
        borderTopWidth: 3,
        borderColor: '#4a5ad6',
        marginVertical: 4
    },
    actions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 12
    }
});
