import { useCallback, useRef, useState } from 'react';

interface SwipeState {
  offsetX: number;
  offsetY: number;
  isDragging: boolean;
}

interface UseSwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
}

export function useSwipe({ onSwipeLeft, onSwipeRight, threshold = 80 }: UseSwipeOptions) {
  const start = useRef({ x: 0, y: 0 });
  const [state, setState] = useState<SwipeState>({ offsetX: 0, offsetY: 0, isDragging: false });

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    start.current = { x: touch.clientX, y: touch.clientY };
    setState({ offsetX: 0, offsetY: 0, isDragging: true });
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!state.isDragging) return;
    const touch = e.touches[0];
    setState({
      offsetX: touch.clientX - start.current.x,
      offsetY: touch.clientY - start.current.y,
      isDragging: true,
    });
  }, [state.isDragging]);

  const onTouchEnd = useCallback(() => {
    const { offsetX } = state;
    if (offsetX > threshold) onSwipeRight?.();
    else if (offsetX < -threshold) onSwipeLeft?.();

    setState({ offsetX: 0, offsetY: 0, isDragging: false });
  }, [state, threshold, onSwipeLeft, onSwipeRight]);

  const rotation = state.offsetX * 0.04;
  const opacity = Math.max(0.5, 1 - Math.abs(state.offsetX) / 300);

  return {
    swipeProps: { onTouchStart, onTouchMove, onTouchEnd },
    style: {
      transform: `translateX(${state.offsetX}px) rotate(${rotation}deg)`,
      opacity,
      transition: state.isDragging ? 'none' : 'transform 0.3s ease, opacity 0.3s ease',
    },
    offsetX: state.offsetX,
    isDragging: state.isDragging,
  };
}
