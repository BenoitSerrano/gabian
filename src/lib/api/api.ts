import {
    answerResultType,
    badgesType,
    dailyPointsType,
    dailySessionType,
    directionType,
    genderType,
    languageType,
    markWordAsKnownResultType,
    reportFilterType,
    reportGroupKeyType,
    reportGroupType,
    tagSummaryType,
    userType,
} from '../../types';
import { performApiCall } from './utils';

const api = {
    createUser,
    login,
    getMe,
    getTags,
    getDailySession,
    submitAnswer,
    markWordAsKnown,
    getBadges,
    getDailyPoints,
    reportAnswer,
    getAdminReports,
    decideReports,
};

async function createUser(params: {
    email: string;
    password: string;
    username: string;
    language: languageType;
}) {
    return performApiCall<{ token: string }>('users', 'POST', params);
}

async function login(params: { email: string; password: string }) {
    return performApiCall<{ token: string }>('login', 'POST', params);
}

async function getMe() {
    return performApiCall<userType>('me', 'GET');
}

async function getTags() {
    return performApiCall<tagSummaryType[]>('tags', 'GET');
}

/** Session du jour, sur tout le vocabulaire ou sur un tag. */
async function getDailySession(tagId?: string) {
    const query = tagId ? `?tagId=${encodeURIComponent(tagId)}` : '';
    return performApiCall<dailySessionType>(`session${query}`, 'GET');
}

async function submitAnswer(params: {
    wordId: string;
    direction: directionType;
    answer: string;
    tagId?: string;
}) {
    return performApiCall<answerResultType>('answers', 'POST', params);
}

async function markWordAsKnown(params: { wordId: string; tagId?: string }) {
    return performApiCall<markWordAsKnownResultType>(
        `words/${encodeURIComponent(params.wordId)}/known`,
        'POST',
        params.tagId ? { tagId: params.tagId } : {},
    );
}

/** Badges de l'utilisateur : obtenus et à obtenir, avec la progression. */
async function getBadges() {
    return performApiCall<badgesType>('badges', 'GET');
}

/** Points gagnés chaque jour sur les 30 derniers jours, du plus ancien à aujourd'hui. */
async function getDailyPoints() {
    return performApiCall<dailyPointsType[]>('points', 'GET');
}

/** Signale une mauvaise réponse qui aurait dû être acceptée (genre obligatoire pour un nom). */
async function reportAnswer(params: {
    wordId: string;
    direction: directionType;
    answer: string;
    gender: genderType | null;
    comment: string;
}) {
    return performApiCall<{ isReported: boolean }>('answer-reports', 'POST', params);
}

/** Admin : signalements regroupés, en attente ou traités. */
async function getAdminReports(filter: reportFilterType) {
    return performApiCall<reportGroupType[]>(`admin/reports?status=${filter}`, 'GET');
}

/** Admin : refuser, accepter telle quelle, ou accepter en modifiant terme et genre. */
async function decideReports(
    params: reportGroupKeyType &
        (
            | { decision: 'refuse' }
            | { decision: 'accept'; acceptedTerm?: string; acceptedGender?: genderType | null }
        ),
) {
    return performApiCall<{ status: 'accepted' | 'refused' }>(
        'admin/reports/decision',
        'POST',
        params,
    );
}

export { api };
