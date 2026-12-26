import React from 'react';
import { ConfigProvider } from 'antd';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CosmicBackground } from './components/layout/CosmicBackground';
import { CustomCursor } from './components/layout/CustomCursor';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { getAntdTheme } from './theme/antdTheme';

const ThemedAppShell: React.FC = () => {
  const { theme } = useTheme();

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <AuthProvider>
        <CustomCursor />
        <CosmicBackground />
        <div className="relative z-10 min-h-screen bg-transparent">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </div>
      </AuthProvider>
    </ConfigProvider>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ThemedAppShell />
    </ThemeProvider>
  );
};

export default App;
