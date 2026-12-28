import { lazy, Suspense, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../game/gameState';

const SettingsPanel = lazy(() =>
  import('./SettingsPanel').then((m) => ({ default: m.SettingsPanel }))
);

export const PauseMenu = () => {
  const isPaused = useGameStore((state) => state.isPaused);
  const togglePause = useGameStore((state) => state.togglePause);
  const resetGame = useGameStore((state) => state.resetGame);
  const setSettingsOpen = useGameStore((state) => state.setSettingsOpen);

  useEffect(() => {
    if (useGameStore.getState().isSettingsOpen !== isPaused) {
      setSettingsOpen(isPaused);
    }
    return () => {
      if (useGameStore.getState().isSettingsOpen) {
        setSettingsOpen(false);
      }
    };
  }, [isPaused, setSettingsOpen]);

  return (
    <AnimatePresence>
      {isPaused && (
        <motion.div
          key="pause-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-[#040b16]/88 backdrop-blur-md pointer-events-auto p-3 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="w-full max-w-xl"
          >
            <Suspense fallback={null}>
              <SettingsPanel
                showResumeButton={true}
                isOpen={isPaused}
                onClose={() => {
                  setSettingsOpen(false);
                  if (useGameStore.getState().isPaused) {
                    togglePause();
                  }
                }}
                onAbort={() => {
                  setSettingsOpen(false);
                  resetGame('MENU');
                }}
              />
            </Suspense>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
