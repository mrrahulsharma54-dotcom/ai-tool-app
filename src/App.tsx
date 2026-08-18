import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';

// Pages
import { HomePage } from './pages/Home';
import { ExplorePage } from './pages/Explore';
import { ToolViewPage } from './pages/ToolView';
import { FavoritesPage } from './pages/Favorites';
import { HistoryPage } from './pages/History';
import { ProfilePage } from './pages/Profile';
import { AuthPage } from './pages/Auth';

// Admin Pages
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminToolsList } from './pages/admin/ToolsList';
import { AdminToolEdit } from './pages/admin/ToolEdit';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
          <Route path="/admin/tools" element={<AdminLayout><AdminToolsList /></AdminLayout>} />
          <Route path="/admin/tools/new" element={<AdminLayout><AdminToolEdit /></AdminLayout>} />
          <Route path="/admin/tools/edit/:id" element={<AdminLayout><AdminToolEdit /></AdminLayout>} />
          
          {/* User Routes */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/tools" element={<Layout><ExplorePage /></Layout>} />
          <Route path="/tool/:slug" element={<Layout><ToolViewPage /></Layout>} />
          <Route path="/favorites" element={<Layout><FavoritesPage /></Layout>} />
          <Route path="/history" element={<Layout><HistoryPage /></Layout>} />
          <Route path="/profile" element={<Layout><ProfilePage /></Layout>} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
