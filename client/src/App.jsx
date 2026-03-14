import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import AppShell from './components/layout/AppShell';
import UploadPage from './pages/UploadPage';
import AncestorInfoPage from './pages/AncestorInfoPage';
import CandidatesPage from './pages/CandidatesPage';
import GeneratingPage from './pages/GeneratingPage';
import StoryPage from './pages/StoryPage';
import GalleryPage from './pages/GalleryPage';
import AccountGatePage from './pages/AccountGatePage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell>
          <Routes>
            <Route path="/"           element={<UploadPage />} />
            <Route path="/ancestor"   element={<AncestorInfoPage />} />
            <Route path="/candidates" element={<CandidatesPage />} />
            <Route path="/generating" element={<GeneratingPage />} />
            <Route path="/story"      element={<StoryPage />} />
            <Route path="/gallery"    element={<GalleryPage />} />
            <Route path="/account"    element={<AccountGatePage />} />
          </Routes>
        </AppShell>
      </AppProvider>
    </BrowserRouter>
  );
}
