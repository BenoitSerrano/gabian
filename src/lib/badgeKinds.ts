import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import TranslateIcon from '@mui/icons-material/Translate';
import { badgeKindType } from '../types';

type badgeIconType = typeof MenuBookIcon;

/** Types de badge, dans l'ordre d'affichage, avec leur titre et leur icône. */
const BADGE_KINDS: Array<{ kind: badgeKindType; title: string; Icon: badgeIconType }> = [
    { kind: 'learned_words', title: 'Mots appris', Icon: MenuBookIcon },
    { kind: 'streak_days', title: 'Jours de suite', Icon: LocalFireDepartmentIcon },
    { kind: 'languages', title: 'Langues', Icon: TranslateIcon },
];

function getBadgeIcon(kind: badgeKindType) {
    return BADGE_KINDS.find((badgeKind) => badgeKind.kind === kind)?.Icon ?? MenuBookIcon;
}

export { BADGE_KINDS, getBadgeIcon };
export type { badgeIconType };
