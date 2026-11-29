import confetti from 'canvas-confetti';
import { keyframes } from '@emotion/react';
import { DEEP_BLUE, SKY } from '../theme';

const CONFETTI_COLORS = [SKY, '#f6c453', '#ffffff', DEEP_BLUE];

/** Pluie de confettis aux couleurs de Gabian. Rien si le système demande moins d'animations. */
function fireConfetti() {
    const defaults = {
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
        ticks: 220,
        zIndex: 2000,
    };
    confetti({ ...defaults, particleCount: 90, spread: 70, origin: { x: 0.5, y: 0.6 } });
    confetti({ ...defaults, particleCount: 40, angle: 60, spread: 55, origin: { x: 0, y: 0.7 } });
    confetti({ ...defaults, particleCount: 40, angle: 120, spread: 55, origin: { x: 1, y: 0.7 } });
}

const bounce = keyframes`
    0%, 100% { transform: translateY(0); }
    35% { transform: translateY(-10px); }
    65% { transform: translateY(2px); }
`;

const shake = keyframes`
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-8px); }
    40% { transform: translateX(7px); }
    60% { transform: translateX(-5px); }
    80% { transform: translateX(3px); }
`;

const pop = keyframes`
    0% { transform: scale(0.6); opacity: 0; }
    70% { transform: scale(1.08); opacity: 1; }
    100% { transform: scale(1); }
`;

/** Styles d'animation (sx) qui s'effacent si le système demande moins d'animations. */
function animation(name: ReturnType<typeof keyframes>, duration: string) {
    return {
        animation: `${name} ${duration} ease`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
    };
}

export { fireConfetti, bounce, shake, pop, animation };
