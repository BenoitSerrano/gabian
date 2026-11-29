import { useEffect } from 'react';
import { Box, Button, Dialog, DialogContent, Stack, Typography } from '@mui/material';
import { animation, fireConfetti, pop } from '../lib/celebrate';
import { getBadgeIcon } from '../lib/badgeKinds';
import { SKY_SOFT } from '../theme';
import { newBadgeType } from '../types';
import { Gabi } from './Gabi';

/** Fête un badge tout juste obtenu : Gabi content, le badge et des confettis. */
function BadgeDialog(props: { badge: newBadgeType | undefined; onClose: () => void }) {
    const { badge } = props;

    useEffect(() => {
        if (badge) {
            fireConfetti();
        }
    }, [badge]);

    if (!badge) {
        return null;
    }
    const Icon = getBadgeIcon(badge.kind);

    return (
        <Dialog
            open
            onClose={props.onClose}
            aria-labelledby="badge-dialog-title"
            maxWidth="xs"
            fullWidth
        >
            <DialogContent sx={{ p: 8 }}>
                <Stack spacing={4} alignItems="center" textAlign="center">
                    <Gabi decorative expression="happy" width={120} height={120} />
                    <Typography variant="body2" color="text.secondary" fontWeight={700}>
                        Nouveau badge !
                    </Typography>
                    <Box
                        sx={{
                            width: 88,
                            height: 88,
                            borderRadius: '50%',
                            backgroundColor: SKY_SOFT,
                            border: '4px solid',
                            borderColor: 'secondary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            ...animation(pop, '500ms'),
                        }}
                    >
                        <Icon sx={{ fontSize: 48 }} color="primary" aria-hidden />
                    </Box>
                    <Typography id="badge-dialog-title" variant="h1" component="h2">
                        {badge.label}
                    </Typography>
                    <Typography color="text.secondary">{badge.description}</Typography>
                    <Button variant="contained" size="large" autoFocus onClick={props.onClose}>
                        Super !
                    </Button>
                </Stack>
            </DialogContent>
        </Dialog>
    );
}

export { BadgeDialog };
