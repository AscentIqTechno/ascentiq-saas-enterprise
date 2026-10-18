import { Outlet } from 'react-router-dom';
import Navbar from '../components/public/Navbar.jsx';
import Footer from '../components/public/Footer.jsx';
import AnnouncementBanner from '../components/public/AnnouncementBanner.jsx';
import { usePublicConfig } from '../hooks/usePublicConfig.js';

export default function PublicLayout() {
  const { content, announcement, loading } = usePublicConfig();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AnnouncementBanner announcement={announcement} />
      <Navbar brand={content?.brand} />
      <main className="flex-1">
        {loading ? (
          <div className="py-40 flex items-center justify-center">
            <div className="spinner" />
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer footer={content?.footer} brand={content?.brand} />
    </div>
  );
}
