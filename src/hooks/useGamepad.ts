import { useState, useEffect, useRef } from 'react';
import { GAME_CONFIG } from '../game/config';

export interface GamepadState {
  connected: boolean;
  axes: {
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
  };
  buttons: {
    rt: number;
    lt: number;
    a: boolean;
    b: boolean;
    x: boolean;
    y: boolean;
    lb: boolean;
    rb: boolean;
    start: boolean;
    view: boolean;
  };
}

const DEFAULT_AXES = { leftX: 0, leftY: 0, rightX: 0, rightY: 0 };
const DEFAULT_BUTTONS = {
  rt: 0,
  lt: 0,
  a: false,
  b: false,
  x: false,
  y: false,
  lb: false,
  rb: false,
  start: false,
  view: false,
};

const applyDeadzone = (value: number | undefined, deadzone = GAME_CONFIG.gamepad.deadzone) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.abs(value) < deadzone ? 0 : value;
};

export const useGamepad = () => {
  const gamepadIndexRef = useRef<number | null>(null);
  const [gamepadState, setGamepadState] = useState<GamepadState>({
    connected: typeof navigator !== 'undefined' &&
      typeof navigator.getGamepads === 'function' &&
      Array.from(navigator.getGamepads()).some((gamepad) => gamepad !== null),
    axes: { ...DEFAULT_AXES },
    buttons: { ...DEFAULT_BUTTONS },
  });

  useEffect(() => {
    const handleGamepadConnected = (e: GamepadEvent) => {
      gamepadIndexRef.current = e.gamepad.index;
      setGamepadState((s) => ({ ...s, connected: true }));
    };

    const handleGamepadDisconnected = (e: GamepadEvent) => {
      if (e.gamepad.index === gamepadIndexRef.current) {
        gamepadIndexRef.current = null;
        setGamepadState({
          connected: false,
          axes: { ...DEFAULT_AXES },
          buttons: { ...DEFAULT_BUTTONS },
        });
      }
    };

    window.addEventListener("gamepadconnected", handleGamepadConnected);
    window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);

    const gamepads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i]) {
        gamepadIndexRef.current = gamepads[i]!.index;
        break;
      }
    }

    return () => {
      window.removeEventListener("gamepadconnected", handleGamepadConnected);
      window.removeEventListener("gamepaddisconnected", handleGamepadDisconnected);
    };
  }, []);

  return { gamepadState, gamepadIndexRef };
};

export const getGamepadInput = (index: number | null) => {
  if (index === null || typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  const gamepads = navigator.getGamepads();
  const gamepad = gamepads?.[index];

  if (!gamepad) return null;

  const axes = gamepad.axes ?? [];
  const buttons = gamepad.buttons ?? [];

  return {
    leftX: applyDeadzone(axes[0]),
    leftY: applyDeadzone(axes[1]),
    rightX: applyDeadzone(axes[2]),
    rightY: applyDeadzone(axes[3]),
    a: Boolean(buttons[0]?.pressed),
    b: Boolean(buttons[1]?.pressed),
    x: Boolean(buttons[2]?.pressed),
    y: Boolean(buttons[3]?.pressed),
    lb: Boolean(buttons[4]?.pressed),
    rb: Boolean(buttons[5]?.pressed),
    lt: typeof buttons[6]?.value === 'number' && Number.isFinite(buttons[6].value) ? buttons[6].value : 0,
    rt: typeof buttons[7]?.value === 'number' && Number.isFinite(buttons[7].value) ? buttons[7].value : 0,
    view: Boolean(buttons[8]?.pressed),
    start: Boolean(buttons[9]?.pressed),
    dpadUp: Boolean(buttons[12]?.pressed),
    dpadDown: Boolean(buttons[13]?.pressed),
    dpadLeft: Boolean(buttons[14]?.pressed),
    dpadRight: Boolean(buttons[15]?.pressed),
  };
};
