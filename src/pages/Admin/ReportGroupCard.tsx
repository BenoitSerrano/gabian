import { useState } from 'react';
import { Box, Button, Card, Chip, Divider, Stack, Typography } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { api, useApiCall } from '../../lib/api';
import { useAlert } from '../../lib/alert';
import { GENDER_LABELS } from '../../lib/genders';
import { LANGUAGES } from '../../lib/languages';
import { QUERY_KEYS } from '../../lib/queryKeys';
import { SKY_PALE } from '../../theme';
import { reportGroupType, reportStatusType } from '../../types';
import { AcceptWithChangesDialog } from './AcceptWithChangesDialog';

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });

const STATUS_CHIPS: Record<
    reportStatusType,
    { label: string; color: 'default' | 'success' | 'error' }
> = {
    pending: { label: 'En attente', color: 'default' },
    accepted: { label: 'Accepté', color: 'success' },
    refused: { label: 'Refusé', color: 'error' },
};

/** Un groupe de signalements (même réponse) et les décisions possibles. */
function ReportGroupCard(props: { group: reportGroupType }) {
    const { group } = props;
    const { word } = group;
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const queryClient = useQueryClient();
    const { displayAlert } = useAlert();

    const decideApiCall = useApiCall({
        apiCall: api.decideReports,
        onSuccess: (data) => {
            setIsEditDialogOpen(false);
            displayAlert({
                variant: 'success',
                text: data.status === 'accepted' ? 'Réponse acceptée' : 'Signalement refusé',
            });
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminReports });
        },
    });

    // forward : on lisait la langue apprise et on répondait dans la langue de l'utilisateur.
    const [promptLanguage, answerLanguage] =
        group.key.direction === 'forward'
            ? [word.languageTarget, word.languageOrigin]
            : [word.languageOrigin, word.languageTarget];
    const canAccept = group.status !== 'accepted';
    const status = STATUS_CHIPS[group.status];

    return (
        <Card sx={{ p: 6 }}>
            <Stack spacing={4}>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                    <Chip
                        variant="outlined"
                        label={`${LANGUAGES[promptLanguage].name} → ${LANGUAGES[answerLanguage].name}`}
                    />
                    <Chip
                        variant="outlined"
                        label={`${group.reportCount} signalement${group.reportCount > 1 ? 's' : ''}`}
                    />
                    {group.status !== 'pending' && (
                        <Chip color={status.color} label={status.label} />
                    )}
                </Stack>

                <div>
                    <Typography variant="body2" color="text.secondary">
                        Réponse proposée
                        {group.key.gender ? ` (${GENDER_LABELS[group.key.gender]})` : ''}
                    </Typography>
                    <Typography variant="h2" component="p" lang={group.answerLanguage}>
                        {group.formattedAnswer}
                    </Typography>
                </div>

                <Box sx={{ backgroundColor: SKY_PALE, borderRadius: 1, p: 4 }}>
                    <Typography>
                        <strong lang={word.languageTarget}>{word.term}</strong>
                        {word.termVariants.length > 0 && (
                            <span lang={word.languageTarget}>
                                {' '}
                                · {word.termVariants.join(' · ')}
                            </span>
                        )}
                    </Typography>
                    <Typography color="text.secondary" lang={word.languageOrigin}>
                        {word.translations.join(' · ')}
                    </Typography>
                </Box>

                <Stack spacing={2} component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                    {group.reports.map((report) => (
                        <li key={report.id}>
                            <Typography variant="body2">
                                <strong>{report.username}</strong> ·{' '}
                                {DATE_FORMAT.format(new Date(report.createdAt))} · a tapé «{' '}
                                <span lang={group.answerLanguage}>{report.answer}</span> »
                            </Typography>
                            {report.comment && (
                                <Typography variant="body2" color="text.secondary">
                                    « {report.comment} »
                                </Typography>
                            )}
                        </li>
                    ))}
                </Stack>

                <Typography variant="caption" color="text.secondary">
                    Premier signalement le {DATE_FORMAT.format(new Date(group.firstReportedAt))}
                    {group.reportCount > 1 &&
                        `, dernier le ${DATE_FORMAT.format(new Date(group.lastReportedAt))}`}
                    {group.decidedAt &&
                        ` · décision le ${DATE_FORMAT.format(new Date(group.decidedAt))}`}
                </Typography>

                {group.accepted && (
                    <Typography color="success.main" fontWeight={700}>
                        Ajouté : {group.accepted.term}
                        {group.accepted.gender ? ` (${GENDER_LABELS[group.accepted.gender]})` : ''}
                    </Typography>
                )}

                {canAccept && (
                    <>
                        <Divider />
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            {group.status === 'pending' && (
                                <Button
                                    variant="outlined"
                                    color="error"
                                    disabled={decideApiCall.isLoading}
                                    onClick={() =>
                                        decideApiCall.perform({ ...group.key, decision: 'refuse' })
                                    }
                                >
                                    Refuser
                                </Button>
                            )}
                            <Button
                                variant="outlined"
                                disabled={decideApiCall.isLoading}
                                onClick={() => setIsEditDialogOpen(true)}
                            >
                                Accepter en modifiant
                            </Button>
                            <Button
                                variant="contained"
                                loading={decideApiCall.isLoading && !isEditDialogOpen}
                                onClick={() =>
                                    decideApiCall.perform({ ...group.key, decision: 'accept' })
                                }
                            >
                                Accepter telle quelle
                            </Button>
                        </Stack>
                    </>
                )}
            </Stack>
            {isEditDialogOpen && (
                <AcceptWithChangesDialog
                    group={group}
                    isLoading={decideApiCall.isLoading}
                    onClose={() => setIsEditDialogOpen(false)}
                    onSubmit={(accepted) =>
                        decideApiCall.perform({
                            ...group.key,
                            decision: 'accept',
                            acceptedTerm: accepted.term,
                            acceptedGender: accepted.gender,
                        })
                    }
                />
            )}
        </Card>
    );
}

export { ReportGroupCard };
