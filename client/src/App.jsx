import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import { USER_TYPES } from './utils/constants';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Authenticated Pages
import HomeFeedPage from './pages/feed/HomeFeedPage';
import SinglePostPage from './pages/feed/SinglePostPage';
import ProfilePage from './pages/profile/ProfilePage';
import EditProfilePage from './pages/profile/EditProfilePage';
import ExplorePage from './pages/explore/ExplorePage';
import ConnectionsPage from './pages/connections/ConnectionsPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import CastingListPage from './pages/casting/CastingListPage';
import CastingDetailsPage from './pages/casting/CastingDetailsPage';
import CreateEditCastingPage from './pages/casting/CreateEditCastingPage';
import ManageCastingsPage from './pages/casting/ManageCastingsPage';
import MyApplicationsPage from './pages/casting/MyApplicationsPage';

// Composed Widgets
import ConnectionButton from './components/connections/ConnectionButton';
import SuggestedUsersCard from './components/connections/SuggestedUsersCard';
import UserPostsList from './components/posts/UserPostsList';

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      {/* Authenticated pages */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            path="/feed"
            element={<HomeFeedPage SuggestedUsersWidget={SuggestedUsersCard} />}
          />
          <Route path="/posts/:id" element={<SinglePostPage />} />

          <Route
            path="/profile"
            element={
              <ProfilePage
                ConnectionButtonComponent={ConnectionButton}
                UserPostsComponent={UserPostsList}
              />
            }
          />
          <Route path="/profile/edit" element={<EditProfilePage />} />
          <Route
            path="/profile/:idOrUsername"
            element={
              <ProfilePage
                ConnectionButtonComponent={ConnectionButton}
                UserPostsComponent={UserPostsList}
              />
            }
          />

          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />

          <Route path="/casting" element={<CastingListPage />} />
          <Route path="/casting/:id" element={<CastingDetailsPage />} />

          {/* Production Team Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={[USER_TYPES.PRODUCTION_TEAM]} />}>
            <Route path="/casting/create" element={<CreateEditCastingPage />} />
            <Route path="/casting/edit/:id" element={<CreateEditCastingPage />} />
            <Route path="/casting/manage" element={<ManageCastingsPage />} />
          </Route>

          {/* Actor / Actress & Model Only Routes */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={[USER_TYPES.ACTOR_ACTRESS, USER_TYPES.MODEL]}
              />
            }
          >
            <Route path="/casting/my-applications" element={<MyApplicationsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
