module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
        verbose: false,
      },
    ],
    'nativewind/babel',
    'react-native-reanimated/plugin',
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': './src',
          '@modules': './src/modules',
          '@core': './src/core',
          '@shared': './src/shared',
          '@assets': './src/assets',
          '@hooks': './src/core/hooks',
          '@stores': './src/core/stores',
          '@services': './src/core/services',
          '@utils': './src/core/utils',
          '@app-types': './src/core/types',
          '@navigation': './src/core/navigation',
          '@components': './src/shared/components',
          '@config': './src/core/config',
        },
      },
    ],
  ],
};
