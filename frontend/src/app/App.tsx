import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AlertProvider } from '../context/AlertContext';
import { StoreProvider } from '../context/StoreContext';
import { AppRoutes } from './routes';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AlertProvider>
        <StoreProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </StoreProvider>
      </AlertProvider>
    </MotionConfig>
  );
}
