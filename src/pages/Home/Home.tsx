import { Button, Card, CircularProgress, LinearProgress, Stack, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { GabiSays } from '../../components/GabiSays';
import { Layout } from '../../components/Layout';
import { TagCard, TagGrid } from '../../components/TagCard';
import { api } from '../../lib/api';
import { QUERY_KEYS } from '../../lib/queryKeys';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { TAG_SEARCH_PARAM } from '../Review';

function Home() {
    const navigate = useNavigate();
    const meQuery = useQuery({ queryKey: QUERY_KEYS.me, queryFn: api.getMe });
    const sessionQuery = useQuery({
        queryKey: QUERY_KEYS.dailySessionFor(),
        queryFn: () => api.getDailySession(),
    });
    const tagsQuery = useQuery({ queryKey: QUERY_KEYS.tags, queryFn: api.getTags });

    if (sessionQuery.isPending) {
        return (
            <Layout>
                <Stack alignItems="center">
                    <CircularProgress />
                </Stack>
            </Layout>
        );
    }
    if (sessionQuery.isError) {
        return (
            <Layout>
                <Typography color="error">Impossible de charger la session du jour.</Typography>
            </Layout>
        );
    }

    const { reviewCards, newWords, stats } = sessionQuery.data;
    const todayItemCount = reviewCards.length + newWords.length;
    const hasWorkToday = todayItemCount > 0;
    const progress = stats.totalWordCount
        ? (100 * stats.startedWordCount) / stats.totalWordCount
        : 0;

    return (
        <Layout>
            <Stack spacing={6}>
                <Typography variant="h1">
                    {meQuery.data ? `Hallo ${meQuery.data.username} !` : 'Hallo !'}
                </Typography>
                <GabiSays expression={hasWorkToday ? 'neutral' : 'happy'}>
                    {getGabiMessage(todayItemCount, stats.streakDays)}
                </GabiSays>

                <Card sx={{ p: 6 }}>
                    <Stack spacing={4}>
                        <Typography variant="h2">Aujourd’hui</Typography>
                        <Stack direction="row" spacing={8}>
                            <SmallCounter
                                value={stats.learnedTodayWordCount}
                                label="appris aujourd’hui"
                            />
                            <SmallCounter
                                value={stats.dueTomorrowWordCount}
                                label="à réviser demain"
                            />
                            <SmallCounter value={stats.todayPoints} label="points aujourd’hui" />
                        </Stack>
                        {hasWorkToday ? (
                            <Button
                                variant="contained"
                                size="large"
                                startIcon={<PlayArrowIcon />}
                                onClick={() => navigate(ROUTE_PATHS.REVIEW)}
                            >
                                Commencer
                            </Button>
                        ) : null}
                    </Stack>
                </Card>

                <Card sx={{ p: 6 }}>
                    <Stack spacing={4}>
                        <div>
                            <Typography variant="h2">Réviser un thème</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Les nouveaux mots viennent du thème choisi, des plus faciles aux
                                plus difficiles.
                            </Typography>
                        </div>
                        {tagsQuery.isPending ? (
                            <CircularProgress size={24} />
                        ) : tagsQuery.isError ? (
                            <Typography color="error">Impossible de charger les thèmes.</Typography>
                        ) : (
                            <TagGrid>
                                {tagsQuery.data.map((tag) => (
                                    <TagCard
                                        key={tag.id}
                                        tag={tag}
                                        onClick={() =>
                                            navigate(
                                                `${ROUTE_PATHS.REVIEW}?${TAG_SEARCH_PARAM}=${encodeURIComponent(tag.id)}`,
                                            )
                                        }
                                    />
                                ))}
                            </TagGrid>
                        )}
                    </Stack>
                </Card>

                <Card sx={{ p: 6 }}>
                    <Stack spacing={2}>
                        <Typography variant="h3">Progression</Typography>
                        <LinearProgress variant="determinate" value={progress} />
                        <Typography variant="body2" color="text.secondary">
                            {stats.startedWordCount} / {stats.totalWordCount} mots découverts
                        </Typography>
                    </Stack>
                </Card>
            </Stack>
        </Layout>
    );
}

/** Message de Gabi : tout est fait, sinon la série en cours, sinon le travail du jour. */
function getGabiMessage(todayItemCount: number, streakDays: number) {
    if (todayItemCount === 0) {
        return 'Tout est révisé, reviens demain !';
    }
    const workLeft = `${todayItemCount} mot${todayItemCount > 1 ? 's' : ''} t’attend${todayItemCount > 1 ? 'ent' : ''} aujourd’hui !`;
    if (streakDays >= 2) {
        return `${streakDays} jours de suite, bravo ! ${workLeft}`;
    }
    return workLeft;
}

function SmallCounter(props: { value: number; label: string }) {
    return (
        <div>
            <Typography variant="h3" component="p">
                {props.value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
                {props.label}
            </Typography>
        </div>
    );
}

export { Home };
