import { ReactNode } from 'react';
import { AppBar, Button, Container, Toolbar, Typography, styled } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../lib/storage';
import { SKY } from '../theme';
import { Gabi } from './Gabi';
import { ROUTE_PATHS } from '../routes/routePaths';

function Layout(props: { children: ReactNode }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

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
                    <Button
                        color="primary"
                        component={Link}
                        to={ROUTE_PATHS.PROFILE}
                        startIcon={<PersonIcon />}
                    >
                        Profil
                    </Button>
                    <Button color="primary" startIcon={<LogoutIcon />} onClick={logout}>
                        Déconnexion
                    </Button>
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
