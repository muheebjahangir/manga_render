import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { LandingPage } from './pages/LandingPage';
import { useStudioStore } from './store/useStudioStore';

export default function App() {
  const activeView = useStudioStore((s) => s.activeView);

  if (activeView === 'dashboard') {
    return <DashboardPage />;
  }

  if (activeView === 'editor') {
    return <EditorPage />;
  }

  return <LandingPage />;
}
