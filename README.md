# Gyroscope Rotation Tracker

A React application that tracks device rotation using the gyroscope/device orientation API.

## Features

- Real-time rotation angle tracking
- Beautiful UI built with Tailwind CSS
- Support for iOS and Android devices
- Permission handling for iOS devices
- Displays raw orientation data (Alpha, Beta, Gamma)

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## How It Works

1. Click "Start Tracking" to begin monitoring device rotation
2. On iOS devices, you'll be prompted to grant permission for device orientation
3. The app captures your initial device orientation
4. As you rotate your device, the rotation angle is displayed in real-time
5. The angle shows how much you've rotated from the initial position

## Device Compatibility

- **iOS**: Requires permission grant (iOS 13+)
- **Android**: Works automatically on most modern devices
- **Desktop**: Limited support (may not work on all browsers)

## Notes

- The app uses the Device Orientation API to access gyroscope data
- Rotation is calculated based on the Z-axis (alpha) rotation
- The angle is normalized to show values between -180° and 180°

