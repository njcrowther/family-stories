import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import AppShell from './components/layout/AppShell';
import HomePage from './pages/HomePage';
import SelectionPage from './pages/SelectionPage';
import DiscoveryPage from './pages/DiscoveryPage';
import GeneratingPage from './pages/GeneratingPage';
import StoryPage from './pages/StoryPage';
import GalleryPage from './pages/GalleryPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/select" element={<SelectionPage />} />
            <Route path="/discover" element={<DiscoveryPage />} />
            <Route path="/generating" element={<GeneratingPage />} />
            <Route path="/story" element={<StoryPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
          </Routes>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}
