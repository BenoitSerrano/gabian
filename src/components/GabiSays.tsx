import { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { SKY, SKY_PALE } from '../theme';
import { Gabi, gabiExpressionType } from './Gabi';

/** Gabi et sa bulle : la bulle porte le message, Gabi est décoratif. */
function GabiSays(props: { expression?: gabiExpressionType; size?: number; children: ReactNode }) {
    const size = props.size ?? 96;
    return (
        <Stack direction="row" spacing={3} alignItems="center">
            <Gabi
                decorative
                expression={props.expression}
                width={size}
                height={size}
                style={{ flexShrink: 0 }}
            />
            <Box
                sx={{
                    position: 'relative',
                    flexGrow: 1,
                    px: 4,
                    py: 3,
                    borderRadius: 4,
                    border: `2px solid ${SKY}`,
                    backgroundColor: SKY_PALE,
                    // Pointe de la bulle, tournée vers Gabi.
                    '&::before, &::after': {
                        content: '""',
                        position: 'absolute',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        borderStyle: 'solid',
                        borderColor: 'transparent',
                    },
                    '&::before': {
                        left: -12,
                        borderWidth: '10px 12px 10px 0',
                        borderRightColor: SKY,
                    },
                    '&::after': {
                        left: -9,
                        borderWidth: '8px 10px 8px 0',
                        borderRightColor: SKY_PALE,
                    },
                }}
            >
                <Typography fontWeight={700}>{props.children}</Typography>
            </Box>
        </Stack>
    );
}

export { GabiSays };
