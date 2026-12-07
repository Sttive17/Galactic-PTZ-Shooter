import { lazy, Suspense } from 'react';
import { GameHUD } from './components/HUD/GameHUD';
import { useDeviceProfile } from './hooks/useDeviceProfile';

const GameEngine = lazy(() =>
  import('./components/Scene3D/GameEngine').then((m) => ({ default: m.GameEngine }))
);

function App() {
  const deviceProfile = useDeviceProfile();

  return (
    <div
      data-input-mode={deviceProfile.inputMode}
      data-screen-layout={deviceProfile.screenLayout}
      data-screen-orientation={deviceProfile.orientation}
      className="relative h-screen w-full overflow-hidden bg-black text-white [height:100dvh]"
    >
      <Suspense fallback={null}>
        <GameEngine />
      </Suspense>
      <GameHUD touchControlsEnabled={deviceProfile.inputMode === 'touch'} />
    </div>
  );
}

export default App;
