import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/projects"
        element={
          <PrivateRoute>
            <Layout>
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-secondary-900 mb-2">Proyectos</h2>
                <p className="text-secondary-600">Gestión de proyectos en desarrollo...</p>
              </div>
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/estimates"
        element={
          <PrivateRoute>
            <Layout>
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-secondary-900 mb-2">Estimaciones</h2>
                <p className="text-secondary-600">Sistema de estimaciones en desarrollo...</p>
              </div>
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <PrivateRoute>
            <Layout>
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-secondary-900 mb-2">Documentos</h2>
                <p className="text-secondary-600">Gestión documental en desarrollo...</p>
              </div>
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/collaboration"
        element={
          <PrivateRoute>
            <Layout>
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-secondary-900 mb-2">Colaboración</h2>
                <p className="text-secondary-600">Sistema de colaboración en desarrollo...</p>
              </div>
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <Layout>
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-secondary-900 mb-2">Configuración</h2>
                <p className="text-secondary-600">Configuración en desarrollo...</p>
              </div>
            </Layout>
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
