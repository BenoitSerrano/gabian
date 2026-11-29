import { FormEvent, useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Chip,
    LinearProgress,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { BadgeDialog } from '../../components/BadgeDialog';
import { Gabi } from '../../components/Gabi';
import { ReportAnswerDialog } from '../../components/ReportAnswerDialog';
import { api, useApiCall } from '../../lib/api';
import { animation, bounce, fireConfetti, shake } from '../../lib/celebrate';
import { formatNextReview } from '../../lib/formatNextReview';
import { QUERY_KEYS } from '../../lib/queryKeys';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { useAlert } from '../../lib/alert';
import {
    answerResultType,
    dailySessionType,
    directionType,
    markWordAsKnownResultType,
    levelType,
    newBadgeType,
} from '../../types';
import { getCardLabels, getCardLanguages } from '../../lib/languages';
import { buildInitialQueue, queueItemType, replaceKnownNewWord } from './buildInitialQueue';

function ReviewSession(props: { session: dailySessionType }) {
    const [queue, setQueue] = useState<queueItemType[]>(() => buildInitialQueue(props.session));
    const [initialLength] = useState(queue.length);
    const [doneCount, setDoneCount] = useState(0);
    const [answer, setAnswer] = useState('');
    const [result, setResult] = useState<answerResultType | undefined>();
    // Signalement de la mauvaise réponse en cours (« ma réponse est correcte »).
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isReported, setIsReported] = useState(false);
    // Nouveaux mots déjà intégrés à la session, pour n'ajouter que les vrais remplaçants.
    const [sessionNewWordIds, setSessionNewWordIds] = useState(
        () => new Set(props.session.newWords.map((word) => word.id)),
    );
    // Badges gagnés pendant la session, fêtés un par un.
    const [pendingBadges, setPendingBadges] = useState<newBadgeType[]>([]);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { displayAlert } = useAlert();

    const markWordAsKnownApiCall = useApiCall({
        apiCall: api.markWordAsKnown,
        onSuccess: (data, params) => {
            handleWordMarkedAsKnown(params.wordId, data);
            celebrateBadges(data.newBadges);
        },
    });

    const submitAnswerApiCall = useApiCall({
        apiCall: api.submitAnswer,
        onSuccess: (data) => {
            setResult(data);
            setIsReported(data.isAlreadyReported);
            celebrateBadges(data.newBadges);
        },
    });

    const current = queue[0];
    const hasWorkedThisSession = doneCount > 0;
    const isFinished = !current;

    // Confettis en fin de session, seulement si on vient de travailler (pas sur un écran vide).
    useEffect(() => {
        if (isFinished && hasWorkedThisSession) {
            fireConfetti();
        }
    }, [isFinished, hasWorkedThisSession]);

    const badgeDialog = (
        <BadgeDialog
            badge={pendingBadges[0]}
            onClose={() => setPendingBadges((badges) => badges.slice(1))}
        />
    );

    if (!current) {
        const tagLabel = props.session.tag?.label;
        return (
            <Card sx={{ p: 8, textAlign: 'center' }}>
                <Stack spacing={4} alignItems="center">
                    <Gabi decorative expression="happy" width={140} height={140} />
                    <Typography variant="h1">
                        {hasWorkedThisSession ? 'Fertig !' : 'Alles erledigt !'}
                    </Typography>
                    <Typography>
                        {hasWorkedThisSession
                            ? tagLabel
                                ? `C’est terminé pour « ${tagLabel} » aujourd’hui, bravo !`
                                : 'C’est terminé pour aujourd’hui, bravo ! À demain !'
                            : tagLabel
                              ? `Rien à réviser pour « ${tagLabel} » aujourd’hui. Reviens demain !`
                              : 'Rien à réviser aujourd’hui. Reviens demain !'}
                    </Typography>
                    <Button variant="contained" onClick={() => navigate(ROUTE_PATHS.HOME)}>
                        Retour à l’accueil
                    </Button>
                </Stack>
                {badgeDialog}
            </Card>
        );
    }

    // La file peut s'allonger (mots ratés) : la progression se base sur les éléments terminés.
    const progress = (100 * doneCount) / Math.max(initialLength, doneCount + queue.length);

    return (
        <Stack spacing={4}>
            {props.session.tag && (
                <Typography variant="h2" sx={{ '&::first-letter': { textTransform: 'uppercase' } }}>
                    {props.session.tag.label}
                </Typography>
            )}
            <LinearProgress variant="determinate" value={progress} />
            <Typography variant="body2" color="text.secondary" align="right">
                {queue.length} restant{queue.length > 1 ? 's' : ''}
            </Typography>

            {/* Petit saut sur une bonne réponse, secousse sur une mauvaise. */}
            <Card
                sx={{
                    p: 8,
                    ...(result &&
                        (result.isCorrect
                            ? animation(bounce, '450ms')
                            : animation(shake, '450ms'))),
                }}
            >
                {current.kind === 'discover' ? (
                    <Stack spacing={6} alignItems="center" textAlign="center">
                        <Stack direction="row" spacing={2}>
                            <Chip label="Nouveau mot" color="secondary" />
                            <LevelChip level={current.word.level} />
                        </Stack>
                        <Typography
                            variant="h1"
                            component="p"
                            lang={props.session.languages.learned}
                        >
                            {current.word.term}
                        </Typography>
                        <Typography variant="h2" component="p" color="text.secondary">
                            {current.word.translations.join(' · ')}
                        </Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} width="100%">
                            <Button
                                fullWidth
                                variant="outlined"
                                size="large"
                                loading={markWordAsKnownApiCall.isLoading}
                                onClick={() =>
                                    markWordAsKnownApiCall.perform({
                                        wordId: current.word.id,
                                        tagId: props.session.tag?.id,
                                    })
                                }
                            >
                                Je connais déjà ce mot
                            </Button>
                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                autoFocus
                                disabled={markWordAsKnownApiCall.isLoading}
                                onClick={goToNext}
                            >
                                C’est noté
                            </Button>
                        </Stack>
                    </Stack>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <Stack spacing={6} alignItems="center" textAlign="center">
                            <Stack direction="row" spacing={2}>
                                {current.isNew && <Chip label="Nouveau mot" color="secondary" />}
                                <Chip
                                    variant="outlined"
                                    label={
                                        getCardLabels(
                                            current.card.direction,
                                            props.session.languages,
                                        ).chip
                                    }
                                />
                                <LevelChip level={current.card.level} />
                            </Stack>
                            <Typography
                                variant="h1"
                                component="p"
                                lang={
                                    getCardLanguages(
                                        current.card.direction,
                                        props.session.languages,
                                    ).prompt
                                }
                            >
                                {current.card.prompt}
                            </Typography>
                            <TextField
                                key={`${current.card.wordId}-${current.card.direction}-${doneCount}`}
                                fullWidth
                                autoFocus
                                autoComplete="off"
                                label={
                                    getCardLabels(current.card.direction, props.session.languages)
                                        .inputLabel
                                }
                                helperText={
                                    current.card.nature === 'noun'
                                        ? getCardLabels(
                                              current.card.direction,
                                              props.session.languages,
                                          ).nounHelperText
                                        : undefined
                                }
                                value={answer}
                                disabled={!!result}
                                onChange={(e) => setAnswer(e.target.value)}
                                slotProps={{
                                    htmlInput: { autoCapitalize: 'none', spellCheck: false },
                                }}
                            />
                            {result ? (
                                <>
                                    <AnswerFeedback
                                        result={result}
                                        direction={current.card.direction}
                                    />
                                    {!result.isCorrect && (
                                        <Button
                                            size="small"
                                            color="inherit"
                                            startIcon={
                                                isReported ? undefined : <FlagOutlinedIcon />
                                            }
                                            disabled={isReported}
                                            onClick={() => setIsReportDialogOpen(true)}
                                            sx={{ color: 'text.secondary' }}
                                        >
                                            {isReported
                                                ? 'Signalé ✓'
                                                : 'Signaler : ma réponse est correcte'}
                                        </Button>
                                    )}
                                    <Button
                                        variant="contained"
                                        size="large"
                                        autoFocus
                                        onClick={goToNext}
                                    >
                                        Continuer
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    loading={submitAnswerApiCall.isLoading}
                                    disabled={!answer.trim()}
                                >
                                    Valider
                                </Button>
                            )}
                        </Stack>
                    </form>
                )}
            </Card>
            {badgeDialog}
            {isReportDialogOpen && current.kind === 'quiz' && (
                <ReportAnswerDialog
                    open
                    onClose={() => setIsReportDialogOpen(false)}
                    onReported={() => {
                        setIsReported(true);
                        setIsReportDialogOpen(false);
                    }}
                    wordId={current.card.wordId}
                    direction={current.card.direction}
                    answer={answer}
                    answerLanguage={
                        getCardLanguages(current.card.direction, props.session.languages).answer
                    }
                    nature={current.card.nature}
                />
            )}
        </Stack>
    );

    function celebrateBadges(newBadges: newBadgeType[]) {
        if (newBadges.length === 0) {
            return;
        }
        setPendingBadges((badges) => [...badges, ...newBadges]);
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.badges });
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (current?.kind !== 'quiz' || result || !answer.trim()) {
            return;
        }
        submitAnswerApiCall.perform({
            wordId: current.card.wordId,
            direction: current.card.direction,
            answer,
            tagId: props.session.tag?.id,
        });
    }

    function handleWordMarkedAsKnown(wordId: string, data: markWordAsKnownResultType) {
        const replacementWords = data.newWords.filter((word) => !sessionNewWordIds.has(word.id));
        const nextQueue = replaceKnownNewWord(queue, wordId, replacementWords);
        setSessionNewWordIds(
            (ids) => new Set([...ids, ...replacementWords.map((word) => word.id)]),
        );
        // Un mot déjà connu n'est pas un mot travaillé : la progression ne bouge pas.
        setQueue(nextQueue);
        displayAlert({
            variant: 'success',
            text: `Mot mis de côté, prochaine révision dans ${data.intervalDays} jours`,
        });
        if (nextQueue.length === 0) {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dailySession });
        }
    }

    function goToNext() {
        const [head, ...rest] = queue;
        // Mauvaise réponse : le mot revient en fin de session.
        const shouldRetry = head.kind === 'quiz' && result && !result.isCorrect;
        const nextQueue = shouldRetry ? [...rest, head] : rest;
        setQueue(nextQueue);
        if (!shouldRetry) {
            setDoneCount((count) => count + 1);
        }
        setAnswer('');
        setResult(undefined);
        setIsReported(false);
        if (nextQueue.length === 0) {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dailySession });
        }
    }
}

const LEVEL_LABELS: Record<levelType, string> = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé' };

function LevelChip(props: { level: levelType }) {
    return <Chip variant="outlined" label={LEVEL_LABELS[props.level]} />;
}

function AnswerFeedback(props: { result: answerResultType; direction: directionType }) {
    const { result } = props;
    const expectedAnswers = <strong>{result.expectedAnswers.join(' · ')}</strong>;
    const gabiIcon = (
        <Gabi decorative expression={result.isCorrect ? 'happy' : 'cheer'} width={52} height={52} />
    );
    const alertSx = { width: '100%', alignItems: 'center', textAlign: 'left' };
    if (result.isCorrect) {
        return (
            <Alert icon={gabiIcon} severity="success" sx={alertSx}>
                {/* En allemand, on rappelle la forme complète (avec l'article). */}
                Richtig !{props.direction === 'reverse' && <> {expectedAnswers}.</>}{' '}
                {formatNextReview(result.intervalDays)}.
                {result.points > 0 && <strong> +{result.points} points</strong>}
            </Alert>
        );
    }
    return (
        <Alert icon={gabiIcon} severity="error" sx={alertSx}>
            Pas grave ! La bonne réponse était : {expectedAnswers}. Ce mot reviendra plus tard dans
            la session.
        </Alert>
    );
}

export { ReviewSession };
