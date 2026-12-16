import { Outlet } from '@tanstack/react-router';
import { ThemeProvider } from '@/components/theme-provider';
import { ApiMockProvider } from '@/mocks/api-mock-provider';

export const RootLayout = () => (
  <ThemeProvider>
    <ApiMockProvider>
      <Outlet />
    </ApiMockProvider>
  </ThemeProvider>
);
