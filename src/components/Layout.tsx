import { ReactNode } from 'react';
import { AppBar, Box, Button, Container, Toolbar, Typography, styled } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonIcon from '@mui/icons-material/Person';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { QUERY_KEYS } from '../lib/queryKeys';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../lib/storage';
import { SKY } from '../theme';
import { Gabi } from './Gabi';
import { ROUTE_PATHS } from '../routes/routePaths';

function Layout(props: { children: ReactNode }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const meQuery = useQuery({ queryKey: QUERY_KEYS.me, queryFn: api.getMe });

    return (
        <>
            {/* Barre blanche, liseré bleu ciel : le bleu foncé garde les textes lisibles. */}
            <AppBar
                position="sticky"
                elevation={0}
                color="inherit"
                sx={{ backgroundColor: '#ffffff', borderBottom: `3px solid ${SKY}` }}
            >
                <Toolbar>
                    <Brand to={ROUTE_PATHS.HOME}>
                        <Gabi decorative width={40} height={40} />
                        <Typography variant="h2" component="span" color="primary">
                            Gabian
                        </Typography>
                    </Brand>
                    {meQuery.data?.isAdmin && (
                        <HeaderButton
                            label="Admin"
                            icon={<AdminPanelSettingsIcon />}
                            to={ROUTE_PATHS.ADMIN}
                        />
                    )}
                    <HeaderButton label="Profil" icon={<PersonIcon />} to={ROUTE_PATHS.PROFILE} />
                    <HeaderButton label="Déconnexion" icon={<LogoutIcon />} onClick={logout} />
                </Toolbar>
            </AppBar>
            <Main maxWidth="sm">{props.children}</Main>
        </>
    );

    function logout() {
        storage.jwtHandler.remove();
        queryClient.clear();
        navigate(ROUTE_PATHS.SIGN_IN);
    }
}

/** Bouton de la barre : icône seule sur petit écran (libellé gardé pour les lecteurs d'écran). */
function HeaderButton(props: {
    label: string;
    icon: ReactNode;
    to?: string;
    onClick?: () => void;
}) {
    const linkProps = props.to ? { component: Link, to: props.to } : { onClick: props.onClick };
    return (
        <Button
            color="primary"
            aria-label={props.label}
            {...linkProps}
            sx={{
                minWidth: 0,
                px: { xs: 2, sm: 5 },
                '& .MuiButton-startIcon': { mr: { xs: 0, sm: 2 }, ml: { xs: 0, sm: -1 } },
            }}
            startIcon={props.icon}
        >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                {props.label}
            </Box>
        </Button>
    );
}

const Brand = styled(Link)({
    color: 'inherit',
    textDecoration: 'none',
    flexGrow: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
});
const Main = styled(Container)(({ theme }) => ({
    paddingTop: theme.spacing(8),
    paddingBottom: theme.spacing(8),
}));

export { Layout };
