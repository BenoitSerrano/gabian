import { genderType, languageType } from '../types';

/** Genres d'un nom selon la langue (pas de neutre en français), avec leur article. */
const GENDER_OPTIONS: Record<languageType, Array<{ gender: genderType; label: string }>> = {
    fr: [
        { gender: 'masculine', label: 'Masculin (le)' },
        { gender: 'feminine', label: 'Féminin (la)' },
    ],
    de: [
        { gender: 'masculine', label: 'Masculin (der)' },
        { gender: 'feminine', label: 'Féminin (die)' },
        { gender: 'neuter', label: 'Neutre (das)' },
    ],
};

const GENDER_LABELS: Record<genderType, string> = {
    masculine: 'masculin',
    feminine: 'féminin',
    neuter: 'neutre',
};

// Article en tête de réponse → genre (« l' » ne permet pas de deviner).
const ARTICLE_GENDERS: Record<languageType, Array<[RegExp, genderType]>> = {
    fr: [
        [/^le\s+/i, 'masculine'],
        [/^la\s+/i, 'feminine'],
    ],
    de: [
        [/^der\s+/i, 'masculine'],
        [/^die\s+/i, 'feminine'],
        [/^das\s+/i, 'neuter'],
    ],
};

/** Genre deviné à partir de l'article tapé, pour pré-remplir le signalement. */
function guessGender(language: languageType, answer: string): genderType | null {
    const trimmed = answer.trim();
    return ARTICLE_GENDERS[language].find(([pattern]) => pattern.test(trimmed))?.[1] ?? null;
}

export { GENDER_OPTIONS, GENDER_LABELS, guessGender };
