import {BrowserRouter} from 'react-router-dom';
import {AuthProvider} from './hooks/useAuth';
import {ThemeProvider} from './hooks/useTheme';
import {ToastProvider} from './hooks/useToast';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
