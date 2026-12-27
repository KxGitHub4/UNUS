import { useWindowDimensions, Platform } from 'react-native';
import { useSafeAreaInsets, EdgeInsets } from 'react-native-safe-area-context';

export interface ResponsiveInfo {
  width: number;
  height: number;
  aspectRatio: number;
  isLandscape: boolean;
  isSmallScreen: boolean; // 屏幕高度较小 (如老款 iPhone / 16:9 手机)
  isTallScreen: boolean;  // 屏幕较长 (20:9 / 21:9 异形屏)
  insets: EdgeInsets;
  tabBarHeight: number;
  contentPaddingBottom: number;
  fontSizeScale: number;
}

export const useResponsive = (): ResponsiveInfo => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const aspectRatio = height / (width || 1);
  const isLandscape = width > height;
  const isSmallScreen = height < 700;
  const isTallScreen = aspectRatio > 2.05;

  // 根据底部导航栏手势区与屏幕比例计算自适应 TabBar 高度
  const baseTabBarHeight = isSmallScreen ? 50 : 56;
  const tabBarHeight = baseTabBarHeight + (insets.bottom > 0 ? insets.bottom : Platform.OS === 'ios' ? 20 : 8);

  // 字体缩放比例 (小屏幕适当缩减，防止换行折断)
  const fontSizeScale = width < 360 ? 0.9 : width > 420 ? 1.05 : 1.0;

  return {
    width,
    height,
    aspectRatio,
    isLandscape,
    isSmallScreen,
    isTallScreen,
    insets,
    tabBarHeight,
    contentPaddingBottom: tabBarHeight + 12,
    fontSizeScale,
  };
};
