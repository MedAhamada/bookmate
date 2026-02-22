import {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  HEADER_MAX_HEIGHT,
  HEADER_MIN_HEIGHT,
} from '@/components/book/BookDetailHeader';

export function useBookDetailAnimations() {
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    height: interpolate(
      scrollY.value,
      [0, HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT],
      [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
      Extrapolation.CLAMP,
    ),
  }));

  const coverAnimatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: interpolate(
        scrollY.value,
        [0, HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT - 50],
        [1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          scale: interpolate(
            scrollY.value,
            [-100, 0],
            [1.2, 1],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [
        HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT - 50,
        HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT,
      ],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return {
    scrollY,
    scrollHandler,
    headerAnimatedStyle,
    coverAnimatedStyle,
    titleAnimatedStyle,
  };
}
