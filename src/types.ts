type userType = {
    id: string;
    username: string;
    email: string;
    language: languageType;
    /** Accès au panel admin (signalements). */
    isAdmin: boolean;
};

/** Langues de l'application (ISO 639-1). */
type languageType = 'fr' | 'de';

/** forward : langue apprise → langue de l'utilisateur ; reverse : l'inverse. */
type directionType = 'forward' | 'reverse';

type genderType = 'masculine' | 'feminine' | 'neuter';

type natureType = 'noun' | 'verb' | 'adjective' | 'adverb' | 'expression';
/** Niveau de difficulté : 1 (débutant) à 3 (avancé). */
type levelType = 1 | 2 | 3;

/** Informations communes aux cartes et aux nouveaux mots. */
type wordInfoType = { nature: natureType; level: levelType; tags: string[] };

/**
 * Une carte à réviser : `prompt` est ce qu'on montre, la réponse est dans l'autre langue.
 * Pour un nom (`nature === 'noun'`), la réponse doit contenir l'article.
 */
type reviewCardType = wordInfoType & {
    wordId: string;
    direction: directionType;
    prompt: string;
};

/** Termes déjà formatés par l'API, avec leur article pour les noms ("der Hund", "le chien"). */
type newWordType = wordInfoType & { id: string; term: string; translations: string[] };

/** Tag (catégorie de vocabulaire) avec son nombre total de mots. */
type tagSummaryType = {
    id: string;
    label: string;
    icon: string | null;
    wordCount: number;
    /** Mots du tag déjà vus au moins une fois (mots déjà connus compris). */
    learnedWordCount: number;
};

type dailySessionType = {
    today: string;
    /** Tag de la session, ou null pour une session sur tout le vocabulaire. */
    tag: { id: string; label: string } | null;
    /** Langue de l'utilisateur (celle des traductions) et langue qu'il apprend. */
    languages: { user: languageType; learned: languageType };
    reviewCards: reviewCardType[];
    newWords: newWordType[];
    stats: {
        totalWordCount: number;
        startedWordCount: number;
        /** Mots découverts aujourd'hui avec « C'est noté » (hors mots déjà connus). */
        learnedTodayWordCount: number;
        /** Mots distincts dont une carte est due demain exactement (hors révisions du jour). */
        dueTomorrowWordCount: number;
        /** Points gagnés aujourd'hui, toutes sessions confondues. */
        todayPoints: number;
        /** Série en cours de jours d'activité consécutifs (finissant aujourd'hui ou hier). */
        streakDays: number;
    };
};

type badgeKindType = 'learned_words' | 'streak_days' | 'languages';

type badgeType = {
    id: string;
    kind: badgeKindType;
    threshold: number;
    label: string;
    description: string;
    /** Progression vers le palier, plafonnée au palier. */
    current: number;
    /** Date d'obtention (YYYY-MM-DD), ou null si le badge n'est pas encore obtenu. */
    earnedOn: string | null;
};

type badgesType = {
    progress: { learnedWords: number; streakDays: number; languages: number };
    badges: badgeType[];
};

/** Badge tout juste obtenu, renvoyé avec la réponse pour être fêté. */
type newBadgeType = Pick<badgeType, 'id' | 'kind' | 'threshold' | 'label' | 'description'>;

/** Points gagnés un jour donné (YYYY-MM-DD). */
type dailyPointsType = { day: string; points: number };

type answerResultType = {
    isCorrect: boolean;
    /** Points gagnés par cette réponse : 10 × niveau, +5 en sens inverse, 0 si fausse. */
    points: number;
    expectedAnswers: string[];
    intervalDays: number;
    dueDate: string;
    newBadges: newBadgeType[];
    /** Mauvaise réponse déjà signalée par l'utilisateur : le bouton affiche « Signalé ✓ ». */
    isAlreadyReported: boolean;
};

type reportStatusType = 'pending' | 'accepted' | 'refused';
type reportFilterType = 'pending' | 'processed';

/** Clé d'un groupe de signalements : même mot, même sens, même terme normalisé, même genre. */
type reportGroupKeyType = {
    wordId: string;
    direction: directionType;
    normalizedTerm: string;
    gender: genderType | null;
};

/** Groupe de signalements d'une même réponse, vu par un admin. */
type reportGroupType = {
    key: reportGroupKeyType;
    status: reportStatusType;
    /** Réponse proposée, sans article. */
    term: string;
    answerLanguage: languageType;
    /** Réponse proposée avec son article pour un nom ("le toutou"). */
    formattedAnswer: string;
    word: {
        id: string;
        languageOrigin: languageType;
        languageTarget: languageType;
        nature: natureType;
        level: levelType;
        term: string;
        termVariants: string[];
        translations: string[];
    };
    reportCount: number;
    reports: {
        id: string;
        username: string;
        answer: string;
        comment: string | null;
        createdAt: string;
    }[];
    firstReportedAt: string;
    lastReportedAt: string;
    decidedAt: string | null;
    accepted: { term: string; gender: genderType | null } | null;
};

type markWordAsKnownResultType = {
    intervalDays: number;
    newWords: newWordType[];
    newBadges: newBadgeType[];
};

export type {
    userType,
    genderType,
    reportStatusType,
    reportFilterType,
    reportGroupKeyType,
    reportGroupType,
    badgeKindType,
    badgeType,
    badgesType,
    newBadgeType,
    dailyPointsType,
    directionType,
    tagSummaryType,
    natureType,
    levelType,
    languageType,
    reviewCardType,
    newWordType,
    dailySessionType,
    answerResultType,
    markWordAsKnownResultType,
};
