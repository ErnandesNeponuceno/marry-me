/**
 * MARRY ME - Casais e os ícones de cabeça de cada um (imagens em img/ui).
 */

export const COUPLES = [
    { id: 'hetero', label: 'Hétero' },
    { id: 'gay', label: 'Gay' },
    { id: 'lesbian', label: 'Lésbico' }
];

// Cabeças do casal escolhido: [quem faz o pedido, quem recebe]
export function coupleHeads(couple) {
    if (couple === 'gay') return ['cabeca-noivo', 'cabeca-noivo-2'];
    if (couple === 'lesbian') return ['cabeca-noiva', 'cabeca-noiva-2'];
    return ['cabeca-noivo', 'cabeca-noiva-2'];
}
