import { lazy, Suspense } from 'react';
import { useGameStore } from '../../game/gameState';
import { Crosshair } from './Crosshair';
import { ScoreBoard } from './ScoreBoard';
import { AmmoHUD } from './AmmoHUD';
import { ControlsPanel } from './ControlsPanel';
import { MainMenu } from './MainMenu';
import { TopBar } from './TopBar';
import { TacticalCombatOverlays } from './TacticalCombatOverlays';
import { RoundTransition } from './RoundTransition';
import { PauseMenu } from './PauseMenu';
import { PowerSelection, ActivePowersBar } from './PowerSelection';
import { BossBar } from './BossBar';
import { FpsCounter } from './FpsCounter';
import { WaveBanner } from './WaveBanner';
import { PortalCinematic } from './PortalCinematic';
import { TouchControls } from './TouchControls';
import { PTZOpticsOverlay } from './PTZOpticsOverlay';
import { AchievementToast } from './AchievementToast';
import { CinematicDirector } from './CinematicDirector';
import { LoadingOverlay } from './LoadingOverlay';
import { AnimatePresence } from 'framer-motion';

const GameOver = lazy(() => import('./GameOver').then((m) => ({ default: m.GameOver })));
const LevelMap = lazy(() => import('./LevelMap').then((m) => ({ default: m.LevelMap })));
const VictoryScreen = lazy(() => import('./VictoryScreen').then((m) => ({ default: m.VictoryScreen })));
const ArmoryModal = lazy(() => import('./ArmoryModal').then((m) => ({ default: m.ArmoryModal })));

interface GameHUDProps {
  touchControlsEnabled: boolean;
}

export const GameHUD = ({ touchControlsEnabled }: GameHUDProps) => {
  const mode = useGameStore((state) => state.mode);
  const cinematicState = useGameStore((state) => state.cinematicState);
  const isArmoryOpen = useGameStore((state) => state.isArmoryOpen);
  const setArmoryOpen = useGameStore((state) => state.setArmoryOpen);
  const showFps = useGameStore((state) => state.preferences.showFps);
  const hudEffects = useGameStore((state) => state.preferences.hudEffects);

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden text-white font-mono z-10">
      {showFps && <FpsCounter />}
      <AchievementToast />
      <CinematicDirector />
      <LoadingOverlay />

      {/* Subtle Global AAA Effects */}
      {hudEffects && (
        <>
          <div className="scanlines pointer-events-none z-50 opacity-20" />
          <div className="vignette pointer-events-none z-40 opacity-50" />
        </>
      )}

      <AnimatePresence>
        {mode === 'MENU' && (
          <div key="menu" className="pointer-events-auto absolute inset-0 z-30">
             <MainMenu />
          </div>
        )}

        {(mode === 'CHALLENGE' || mode === 'TRAINING') && (
          <div key="game" className="absolute inset-0 z-20">
            {cinematicState === 'NONE' && (
              <>
                <PTZOpticsOverlay />
                <TopBar />
                <TacticalCombatOverlays />
                <ActivePowersBar />
                <BossBar />
                <WaveBanner />
                <Crosshair />
                <ScoreBoard />
                <AmmoHUD />

                <div className="pointer-events-none hidden md:block">
                  <ControlsPanel />
                </div>
              </>
            )}

            <PowerSelection />
            <PortalCinematic />
            <RoundTransition />
            <PauseMenu />
            <TouchControls enabled={touchControlsEnabled && cinematicState === 'NONE'} />
          </div>
        )}

        {mode === 'GAMEOVER' && (
          <div key="gameover" className="pointer-events-auto absolute inset-0 z-30">
            <Suspense fallback={null}>
              <GameOver />
            </Suspense>
          </div>
        )}

        {mode === 'VICTORY' && (
          <div key="victory" className="pointer-events-auto absolute inset-0 z-30">
            <Suspense fallback={null}>
              <VictoryScreen />
            </Suspense>
          </div>
        )}

        {mode === 'LEVEL_MAP' && (
          <div key="levelmap" className="pointer-events-auto absolute inset-0 z-30">
            <Suspense fallback={null}>
              <LevelMap />
            </Suspense>
          </div>
        )}
      </AnimatePresence>

      {(mode === 'MENU' || mode === 'LEVEL_MAP') && isArmoryOpen && (
        <div className="pointer-events-auto">
          <Suspense fallback={null}>
            <ArmoryModal isOpen={isArmoryOpen} onClose={() => setArmoryOpen(false)} />
          </Suspense>
        </div>
      )}
    </div>
  );
};
