/**
 * NativeWind v4 CSS Interop
 *
 * In NativeWind v4, 'styled' is no longer exported.
 * Use className directly on components or use cssInterop for third-party components.
 */
import { cssInterop } from 'nativewind';
import {
  SafeAreaView,
  KeyboardAvoidingView,
  FlatList,
  SectionList,
  ScrollView,
} from 'react-native';
import Svg from 'react-native-svg';

// Enable className support for components that need it
cssInterop(SafeAreaView, { className: 'style' });
cssInterop(KeyboardAvoidingView, { className: 'style' });
cssInterop(FlatList, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});
cssInterop(SectionList, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});
cssInterop(ScrollView, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});

// For SVG if needed
try {
  cssInterop(Svg, { className: 'style' });
} catch (e) {
  // Svg might not be available
}

export { cssInterop };
