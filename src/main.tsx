import { StrictMode } from 'react';
// Polices servies par l'app (pas d'appel à Google Fonts) : Baloo 2 pour les titres, Nunito pour le texte.
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { theme } from './theme';
import { AlertProvider } from './lib/alert';
import { Router } from './routes/Router';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <QueryClientProvider client={queryClient}>
                <AlertProvider>
                    <BrowserRouter>
                        <Router />
                    </BrowserRouter>
                </AlertProvider>
            </QueryClientProvider>
        </ThemeProvider>
    </StrictMode>,
);
