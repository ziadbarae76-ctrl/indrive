import { ExpoConfig, ConfigContext } from "expo/config";

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY ?? "";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Rydex Driver",
  slug: "rydex-driver",
  version: "0.1.0",
  orientation: "portrait",
  scheme: "rydex-driver",
  userInterfaceStyle: "automatic",
  newArchEnabled: false,
  assetBundlePatterns: ["**/*"],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.rydex.driver",
    config: {
      googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    },
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "يحتاج التطبيق إلى الموقع لعرض موقعك على الخريطة",
      NSLocationAlwaysAndWhenInUseUsageDescription:
        "يحتاج التطبيق إلى الموقع لنقل موقعك للراكب خلال الرحلة",
      NSCameraUsageDescription:
        "يحتاج التطبيق إلى الكاميرا لتحميل وثائق التوثيق",
      NSPhotoLibraryUsageDescription:
        "يحتاج التطبيق إلى الصور لتحميل وثائق التوثيق",
    },
  },
  android: {
    package: "com.rydex.driver",
    config: {
      googleMaps: {
        apiKey: GOOGLE_MAPS_API_KEY,
      },
    },
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "ACCESS_BACKGROUND_LOCATION",
      "CAMERA",
      "READ_EXTERNAL_STORAGE",
      "WRITE_EXTERNAL_STORAGE",
      "VIBRATE",
      "RECEIVE_BOOT_COMPLETED",
    ],
  },
  plugins: [
    "expo-router",
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission:
          "يحتاج التطبيق إلى الموقع لنقل موقعك للراكب",
        isAndroidBackgroundLocationEnabled: true,
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission:
          "يحتاج التطبيق إلى الصور لتحميل الوثائق",
        cameraPermission:
          "يحتاج التطبيق إلى الكاميرا لتحميل الوثائق",
      },
    ],
    "expo-notifications",
  ],
});
