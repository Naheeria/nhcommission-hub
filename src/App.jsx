import { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import Tabs from './components/Tabs';
import GuideView from './components/GuideView';
import SamplesView from './components/SamplesView';
import SlotView from './components/SlotView';
import ReviewsView from './components/ReviewsView';
import SiteSettings from './components/SiteSettings';
import { useAuthContext } from './context/AuthContext';

export default function App() {
  const [currentTab, setCurrentTab] = useState('guide');
  const [currentSampleId, setCurrentSampleId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { isAdmin } = useAuthContext();

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.dataset.theme = savedTheme;
  }, []);

  // Admin mode body class
  useEffect(() => {
    if (isAdmin) {
      document.body.classList.add('admin-mode');
    } else {
      document.body.classList.remove('admin-mode');
    }
  }, [isAdmin]);

  // Hash-based routing
  useEffect(() => {
    const handleHash = () => {
      const hash = location.hash.replace('#', '').split('/');
      const tab = hash[0] || 'guide';
      if (['guide', 'samples', 'slots', 'reviews'].includes(tab)) {
        setCurrentTab(tab);
        if (tab === 'samples' && hash[1]) {
          setCurrentSampleId(hash[1]);
        } else {
          setCurrentSampleId(null);
        }
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const switchTab = (tab) => {
    setCurrentTab(tab);
    setCurrentSampleId(null);
    location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateSample = (id) => {
    setCurrentSampleId(id);
    if (id) {
      location.hash = `samples/${id}`;
    } else {
      location.hash = 'samples';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="shell">
      <TopBar onOpenSettings={() => setSettingsOpen(true)} />
      <Tabs currentTab={currentTab} onSwitch={switchTab} />

      {currentTab === 'guide' && <GuideView />}
      {currentTab === 'samples' && (
        <SamplesView currentSampleId={currentSampleId} onNavigate={navigateSample} />
      )}
      {currentTab === 'slots' && <SlotView />}
      {currentTab === 'reviews' && <ReviewsView />}

      <div className="footnote">이 페이지는 검색엔진에 노출되지 않습니다.</div>

      {isAdmin && (
        <SiteSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  );
}
