import { lazy, Suspense } from 'react';
import { useGameStore } from '../../game/gameState';
import { useGamepad } from '../../hooks/useGamepad';
import { useGamepadMenu } from '../../hooks/useGamepadMenu';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { initAudio, playSound } from '../../game/AudioSystem';
import { Sliders, Shield, ChevronRight } from 'lucide-react';
import {
  CampaignIcon,
  StarMapIcon,
  WavesIcon,
} from './SciFiIcons';

const SettingsPanel = lazy(() =>
  import('./SettingsPanel').then((m) => ({ default: m.SettingsPanel }))
);

export const MainMenu = () => {
  const isSettingsOpen = useGameStore((state) => state.isSettingsOpen);
  const setSettingsOpen = useGameStore((state) => state.setSettingsOpen);
  const isArmoryOpen = useGameStore((state) => state.isArmoryOpen);
  const setArmoryOpen = useGameStore((state) => state.setArmoryOpen);
  const resetGame = useGameStore((state) => state.resetGame);
  const setMode = useGameStore((state) => state.setMode);
  const { gamepadState } = useGamepad();

  const start = (mode: 'CHALLENGE' | 'TRAINING') => {
    initAudio();
    resetGame(mode);
  };

  const handleMenuSelect = (index: number) => {
    if (index === 0) {
      playSound('ui');
      start('CHALLENGE');
    } else if (index === 1) {
      initAudio();
      playSound('ui');
      setMode('LEVEL_MAP');
    } else if (index === 2) {
      playSound('ui');
      start('TRAINING');
    } else if (index === 3) {
      initAudio();
      playSound('ui');
      setArmoryOpen(true);
    } else if (index === 4) {
      initAudio();
      playSound('ui');
      setSettingsOpen(true);
    }
  };

  const { selectedIndex } = useGamepadMenu({
    enabled: !isSettingsOpen && !isArmoryOpen,
    itemCount: 5,
    onSelect: handleMenuSelect,
    axis: 'vertical',
  });

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05, delayChildren: 0.05 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -16 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  };

  const menuItems = [
    {
      label: 'CAMPAÑA',
      sublabel: 'Operación Reactor Omega',
      icon: <CampaignIcon size={17} />,
      primary: true,
      onClick: () => {
        playSound('ui');
        start('CHALLENGE');
      },
    },
    {
      label: 'MAPA ESTELAR',
      sublabel: 'Selección de sectores',
      icon: <StarMapIcon size={17} />,
      primary: false,
      onClick: () => {
        initAudio();
        playSound('ui');
        setMode('LEVEL_MAP');
      },
    },
    {
      label: 'OLEADAS',
      sublabel: 'Combate táctico continuo',
      icon: <WavesIcon size={17} />,
      primary: false,
      onClick: () => {
        playSound('ui');
        start('TRAINING');
      },
    },
    {
      label: 'ARMERÍA',
      sublabel: 'Vanguard MK-IV y mejoras',
      icon: <Shield size={17} />,
      primary: false,
      onClick: () => {
        initAudio();
        playSound('ui');
        setArmoryOpen(true);
      },
    },
    {
      label: 'AJUSTES',
      sublabel: 'Sistema, audio y controles',
      icon: <Sliders size={17} />,
      primary: false,
      onClick: () => {
        initAudio();
        playSound('ui');
        setSettingsOpen(true);
      },
    },
  ];

  return (
    <div className="absolute inset-0 flex items-center select-none overflow-hidden bg-gradient-to-r from-[#040b16]/92 via-[#040b16]/52 to-transparent">
      {/* Subtle left-side tactical framing line */}
      <div className="pointer-events-none absolute inset-y-8 left-4 sm:left-8 w-px bg-gradient-to-b from-transparent via-cyan-400/35 to-transparent" />

      {/* Left Column: Title + Vertical Menu (Right half stays open for Vanguard MK-IV) */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="menu-compact-shell z-10 flex flex-col justify-center w-full max-w-md pl-8 sm:pl-14 lg:pl-20 pr-6 py-6 max-h-[100dvh]"
      >
        {/* Title Block */}
        <motion.div variants={itemVariants} className="menu-compact-header mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.32em] text-cyan-400/90 uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>SISTEMA TÁCTICO VANGUARD MK-IV</span>
          </div>

          <h1 className="menu-compact-title font-orbitron font-black tracking-[0.12em] text-4xl sm:text-5xl lg:text-6xl leading-[1.04] text-slate-100">
            GALACTIC PTZ
            <span className="block text-cyan-400 text-2xl sm:text-3xl lg:text-4xl tracking-[0.26em] mt-1 drop-shadow-[0_0_24px_rgba(34,211,238,0.35)]">
              SHOOTER
            </span>
          </h1>

          <div className="mt-3.5 h-0.5 w-16 bg-gradient-to-r from-cyan-400 to-transparent" />
        </motion.div>

        {/* Vertical Navigation */}
        <motion.nav
          variants={itemVariants}
          aria-label="Menú principal"
          className="menu-compact-nav flex flex-col gap-2.5 w-full max-w-xs sm:max-w-sm"
        >
          {menuItems.map((item, idx) => {
            const isGamepadFocused = gamepadState.connected && selectedIndex === idx;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`menu-compact-btn group relative w-full px-4 py-3 sm:py-3.5 tech-border transition-all flex items-center justify-between gap-3 cursor-pointer text-left ${
                  item.primary
                    ? 'bg-cyan-400 hover:bg-cyan-300 text-[#040b16] border border-cyan-200/80 shadow-[0_0_28px_rgba(34,211,238,0.28)]'
                    : 'bg-[#0a1628]/82 hover:bg-[#0f223d]/90 text-slate-100 border border-cyan-400/25 hover:border-cyan-400/75 backdrop-blur-md'
                } ${
                  isGamepadFocused
                    ? 'ring-2 ring-amber-400 translate-x-1.5 shadow-[0_0_24px_rgba(245,158,11,0.35)]'
                    : 'hover:translate-x-1'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 transition-transform group-hover:scale-110 ${
                      item.primary ? 'text-[#040b16]' : 'text-cyan-400'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`font-orbitron font-bold text-xs sm:text-sm tracking-[0.18em] leading-tight ${
                        item.primary ? 'text-[#040b16] font-black' : 'text-slate-100'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div
                      className={`hidden sm:block text-[10px] font-mono tracking-wider truncate mt-0.5 ${
                        item.primary ? 'text-[#040b16]/75' : 'text-slate-400'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isGamepadFocused && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#040b16] text-[10px] font-mono font-bold">
                      A
                    </span>
                  )}
                  <ChevronRight
                    size={16}
                    className={`transition-transform group-hover:translate-x-0.5 ${
                      item.primary ? 'text-[#040b16]' : 'text-cyan-400/70 group-hover:text-cyan-300'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </motion.nav>
      </motion.div>

      {/* Settings Modal Overlay */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040b16]/85 backdrop-blur-md p-3 sm:p-4">
          <div className="w-full max-w-2xl">
            <Suspense fallback={null}>
              <SettingsPanel isOpen={isSettingsOpen} onClose={() => setSettingsOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  );
};
