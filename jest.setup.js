/* global jest */

const { Buffer: mockBuffer } = require('buffer');

jest.mock('react-native-mmkv', () => {
  const values = new Map();

  return {
    createMMKV: () => ({
      getString: (key) => values.get(key),
      set: (key, value) => values.set(key, value),
      remove: (key) => values.delete(key),
    }),
  };
});

jest.mock('react-native-quick-crypto', () => ({
  Buffer: mockBuffer,
  randomBytes: (() => {
    let byte = 0;
    return (length) => mockBuffer.alloc(length, ++byte);
  })(),
  pbkdf2: (password, salt, _iterations, length, _digest, callback) => {
    const { createHash } = require('node:crypto');
    const derivedKey = createHash('sha256')
      .update(`${password}:${salt}`)
      .digest()
      .subarray(0, length);
    callback(null, derivedKey);
  },
  timingSafeEqual: (left, right) => left.equals(right),
}));

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
  launchImageLibrary: jest.fn(),
}));

jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/mock-documents',
  copyFile: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: 'Camera',
  useCameraDevice: () => ({ id: 'back-camera' }),
  useCameraPermission: () => ({
    hasPermission: true,
    canRequestPermission: false,
    requestPermission: jest.fn(() => Promise.resolve(true)),
  }),
  usePhotoOutput: () => ({
    capturePhotoToFile: jest.fn(() => Promise.resolve({ filePath: '/mock-camera/photo.jpg' })),
  }),
}));

jest.mock('react-native-vision-camera-barcode-scanner', () => ({
  CodeScanner: 'CodeScanner',
}));

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-navigation/native', () => {
  return {
    NavigationContainer: ({ children }) => children,
    useIsFocused: () => true,
  };
});

jest.mock('@react-navigation/native-stack', () => {
  const React = require('react');
  const navigation = { navigate: jest.fn() };
  const Screen = ({ component: Component, children }) => {
    if (Component !== undefined) {
      return React.createElement(Component, { navigation });
    }
    return typeof children === 'function'
      ? children({ navigation })
      : children ?? null;
  };
  return {
    createNativeStackNavigator: () => ({
      Navigator: ({ children }) => React.createElement(React.Fragment, null, children),
      Screen,
    }),
  };
});

jest.mock('@react-navigation/bottom-tabs', () => {
  const React = require('react');
  const Screen = ({ children }) =>
    typeof children === 'function' ? children({ navigation: {} }) : children ?? null;
  return {
    createBottomTabNavigator: () => ({
      Navigator: ({ children }) => React.createElement(React.Fragment, null, children),
      Screen,
    }),
  };
});
