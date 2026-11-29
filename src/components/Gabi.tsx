import { SVGProps } from 'react';

/**
 * Gabi, le goéland mascotte de Gabian (« gabian » = goéland en provençal).
 * - neutral : accueil, connexion, écrans calmes
 * - happy : bonne réponse, fin de session, nouveau badge, tout est révisé
 * - cheer : mauvaise réponse, pour encourager
 */
type gabiExpressionType = 'neutral' | 'happy' | 'cheer';

const INK = '#17303f';
const WING = '#b9c7d1';
const WING_TIP = '#33424e';
const BEAK = '#f6c453';
const BEAK_SPOT = '#e5533d';
const LEGS = '#f19a8f';
const CHEEK = '#f7a8b8';

const LABELS: Record<gabiExpressionType, string> = {
    neutral: 'Gabi le goéland',
    happy: 'Gabi le goéland, tout content',
    cheer: 'Gabi le goéland, qui t’encourage',
};

function Gabi(
    props: { expression?: gabiExpressionType; decorative?: boolean } & SVGProps<SVGSVGElement>,
) {
    const { expression = 'neutral', decorative = false, ...svgProps } = props;
    const accessibility = decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': LABELS[expression] };
    const outline = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };

    return (
        <svg viewBox="0 0 200 200" {...accessibility} {...svgProps}>
            <ellipse cx="100" cy="184" rx="46" ry="7" fill={INK} opacity={0.12} />
            <g stroke={LEGS} strokeWidth="6" strokeLinecap="round" fill="none">
                <path d="M86 158 L84 178 M76 180 L92 178" />
                <path d="M114 158 L116 178 M108 178 L124 180" />
            </g>
            <ellipse cx="100" cy="118" rx="54" ry="52" fill="#ffffff" {...outline} />
            {/* Joues derrière les ailes. */}
            <ellipse cx="68" cy="116" rx="8" ry="5" fill={CHEEK} opacity={0.7} />
            <ellipse cx="132" cy="116" rx="8" ry="5" fill={CHEEK} opacity={0.7} />
            {expression === 'happy' ? <RaisedWing side="left" /> : <FoldedWing side="left" />}
            {expression === 'neutral' ? <FoldedWing side="right" /> : <RaisedWing side="right" />}
            <path
                d="M92 68 Q96 54 101 66 Q106 54 109 68"
                fill="none"
                stroke={INK}
                strokeWidth="4"
                strokeLinecap="round"
            />
            <Eyes expression={expression} />
            {expression === 'happy' ? (
                <>
                    <path d="M92 118 Q100 134 108 118 Z" fill={BEAK_SPOT} {...outline} />
                    <path
                        d="M86 108 Q100 102 114 108 Q108 118 100 120 Q92 118 86 108 Z"
                        fill={BEAK}
                        {...outline}
                    />
                    <path
                        d="M34 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z"
                        fill={BEAK}
                        stroke={INK}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M164 30 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z"
                        fill="#38a6d8"
                        stroke={INK}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                    />
                </>
            ) : (
                <>
                    <path
                        d="M88 110 Q100 104 112 110 Q108 124 100 130 Q92 124 88 110 Z"
                        fill={BEAK}
                        {...outline}
                    />
                    <circle cx="100" cy="123" r="3" fill={BEAK_SPOT} />
                </>
            )}
            {expression === 'cheer' && (
                <path
                    d="M168 40 C168 32 178 30 180 38 C182 30 192 32 192 40 C192 48 180 54 180 58 C180 54 168 48 168 40 Z"
                    fill={BEAK_SPOT}
                    stroke={INK}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    );
}

function FoldedWing(props: { side: 'left' | 'right' }) {
    const mirror = props.side === 'right' ? 'translate(200 0) scale(-1 1)' : undefined;
    return (
        <g transform={mirror}>
            <path
                d="M50 108 Q38 142 72 160 Q90 150 86 122 Q72 106 50 108 Z"
                fill={WING}
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path d="M56 146 Q62 156 72 160 Q66 150 64 142 Z" fill={WING_TIP} />
        </g>
    );
}

function RaisedWing(props: { side: 'left' | 'right' }) {
    const transform =
        props.side === 'right'
            ? 'translate(200 0) scale(-1 1) translate(-10 8)'
            : 'translate(-10 8)';
    return (
        <g transform={transform}>
            <path
                d="M56 110 Q26 96 24 62 Q46 70 74 102 Q66 112 56 110 Z"
                fill={WING}
                stroke={INK}
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path d="M24 62 Q26 76 32 86 Q34 74 36 68 Z" fill={WING_TIP} />
        </g>
    );
}

function Eyes(props: { expression: gabiExpressionType }) {
    if (props.expression === 'happy') {
        return (
            <g fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round">
                <path d="M71 101 Q80 88 89 101" />
                <path d="M111 101 Q120 88 129 101" />
            </g>
        );
    }
    const isCheer = props.expression === 'cheer';
    return (
        <>
            <ellipse
                cx="80"
                cy={isCheer ? 99 : 98}
                rx={isCheer ? 7 : 8}
                ry={isCheer ? 9 : 10}
                fill={INK}
            />
            <ellipse
                cx="120"
                cy={isCheer ? 99 : 98}
                rx={isCheer ? 7 : 8}
                ry={isCheer ? 9 : 10}
                fill={INK}
            />
            <circle
                cx={isCheer ? 82 : 83}
                cy={isCheer ? 95 : 94}
                r={isCheer ? 2.6 : 3}
                fill="#ffffff"
            />
            <circle
                cx={isCheer ? 122 : 123}
                cy={isCheer ? 95 : 94}
                r={isCheer ? 2.6 : 3}
                fill="#ffffff"
            />
            {isCheer && (
                <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
                    <path d="M70 84 Q78 80 87 84" />
                    <path d="M113 84 Q122 80 130 84" />
                </g>
            )}
        </>
    );
}

export { Gabi };
export type { gabiExpressionType };
