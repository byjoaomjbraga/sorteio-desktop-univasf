import { useState, useCallback, useMemo, useEffect, useRef } from 'react';

export interface DrawnItem {
  number: number;
  order: number;
}

export interface SorteioState {
  max: number;
  drawnNumbers: DrawnItem[];
  currentNumber: number | null;
  isSpinning: boolean;
  isFinished: boolean;
}

export interface UseSorteioReturn {
  state: SorteioState;
  remainingNumbers: number[];
  setMax: (value: number) => void;
  startDraw: () => void;
  resetDraw: () => void;
  totalNumbers: number;
  canDraw: boolean;
}

function secureRandom(): number {
  if (typeof globalThis.crypto?.getRandomValues !== 'function') {
    return Math.random();
  }

  const values = new Uint32Array(1);
  globalThis.crypto.getRandomValues(values);
  return values[0] / 0x100000000;
}

export function shuffleNumbers(numbers: number[], random = secureRandom): number[] {
  const shuffled = [...numbers];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }

  return shuffled;
}

export function useSorteio(): UseSorteioReturn {
  const min = 2;
  const [max, setMax] = useState(48);
  const [drawnNumbers, setDrawnNumbers] = useState<DrawnItem[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isSpinningRef = useRef(false);
  const numbersToDrawRef = useRef<number[]>([]);

  const allNumbers = useMemo(() => {
    if (min > max) return [];
    const numbers: number[] = [];
    for (let i = min; i <= max; i++) {
      numbers.push(i);
    }
    return numbers;
  }, [min, max]);

  const drawnNumbersSet = useMemo(() => new Set(drawnNumbers.map((item) => item.number)), [drawnNumbers]);

  const remainingNumbers = useMemo(() => {
    return allNumbers.filter((n) => !drawnNumbersSet.has(n));
  }, [allNumbers, drawnNumbersSet]);

  const totalNumbers = allNumbers.length;
  const canDraw = remainingNumbers.length > 0 && !isSpinning && min <= max;

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
      }
      isSpinningRef.current = false;
    };
  }, []);

  const updateMax = useCallback((value: number) => {
    if (drawnNumbers.length > 0 || isSpinningRef.current) return;
    if (!Number.isInteger(value) || value < min || value > 10000) return;
    setMax(value);
  }, [drawnNumbers.length, min]);

  const startDraw = useCallback(() => {
    if (remainingNumbers.length === 0 || min > max || isSpinningRef.current) return;

    if (spinIntervalRef.current) {
      clearInterval(spinIntervalRef.current);
    }

    numbersToDrawRef.current = shuffleNumbers(remainingNumbers);
    isSpinningRef.current = true;
    setIsSpinning(true);
    setCurrentNumber(null);

    let animationIndex = 0;
    const total = numbersToDrawRef.current.length;
    const animationSteps = 20;

    spinIntervalRef.current = setInterval(() => {
      setCurrentNumber(numbersToDrawRef.current[animationIndex % total]);
      animationIndex++;

      if (animationIndex >= animationSteps) {
        if (spinIntervalRef.current) {
          clearInterval(spinIntervalRef.current);
          spinIntervalRef.current = null;
        }
        
        const result: DrawnItem[] = numbersToDrawRef.current.map((num, i) => ({
          number: num,
          order: i + 1,
        }));
        
        setDrawnNumbers(result);
        setCurrentNumber(numbersToDrawRef.current[numbersToDrawRef.current.length - 1]);
        setIsSpinning(false);
        isSpinningRef.current = false;
        numbersToDrawRef.current = [];
      }
    }, 80);
  }, [remainingNumbers, min, max]);

  const resetDraw = useCallback(() => {
    if (spinIntervalRef.current) {
      clearInterval(spinIntervalRef.current);
      spinIntervalRef.current = null;
    }
    setDrawnNumbers([]);
    setCurrentNumber(null);
    setIsSpinning(false);
    isSpinningRef.current = false;
    numbersToDrawRef.current = [];
  }, []);

  return {
    state: {
      max,
      drawnNumbers,
      currentNumber,
      isSpinning,
      isFinished: remainingNumbers.length === 0 && min <= max,
    },
    remainingNumbers,
    setMax: updateMax,
    startDraw,
    resetDraw,
    totalNumbers,
    canDraw,
  };
}
