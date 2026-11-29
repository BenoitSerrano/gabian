import { useState } from 'react';
import { CircularProgress, Stack, Tab, Tabs, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import { Layout } from '../../components/Layout';
import { api } from '../../lib/api';
import { QUERY_KEYS } from '../../lib/queryKeys';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { reportFilterType } from '../../types';
import { ReportGroupCard } from './ReportGroupCard';

/** Panel admin : signalements de réponses refusées à tort, en attente ou traités. */
function Admin() {
    const [filter, setFilter] = useState<reportFilterType>('pending');
    const meQuery = useQuery({ queryKey: QUERY_KEYS.me, queryFn: api.getMe });
    const reportsQuery = useQuery({
        queryKey: QUERY_KEYS.adminReportsFor(filter),
        queryFn: () => api.getAdminReports(filter),
        enabled: meQuery.data?.isAdmin === true,
    });

    if (meQuery.data && !meQuery.data.isAdmin) {
        return <Navigate to={ROUTE_PATHS.HOME} replace />;
    }

    return (
        <Layout>
            <Stack spacing={6}>
                <Typography variant="h1">Signalements</Typography>
                <Tabs
                    value={filter}
                    onChange={(_event, value: reportFilterType) => setFilter(value)}
                    aria-label="Filtrer les signalements"
                >
                    <Tab value="pending" label="En attente" />
                    <Tab value="processed" label="Traités" />
                </Tabs>
                {meQuery.isPending || reportsQuery.isPending ? (
                    <Stack alignItems="center">
                        <CircularProgress />
                    </Stack>
                ) : meQuery.isError || reportsQuery.isError ? (
                    <Typography color="error">Impossible de charger les signalements.</Typography>
                ) : reportsQuery.data.length === 0 ? (
                    <Typography color="text.secondary">
                        {filter === 'pending'
                            ? 'Aucun signalement en attente.'
                            : 'Aucun signalement traité.'}
                    </Typography>
                ) : (
                    reportsQuery.data.map((group) => (
                        <ReportGroupCard
                            key={[
                                group.key.wordId,
                                group.key.direction,
                                group.key.normalizedTerm,
                                group.key.gender ?? '',
                            ].join('|')}
                            group={group}
                        />
                    ))
                )}
            </Stack>
        </Layout>
    );
}

export { Admin };
