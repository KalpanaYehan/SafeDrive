# SafeDrive Alert

A simple Android app that detects accidents using smartphone sensors and alerts emergency contacts.

## Features

- **Sensor Monitoring**: Uses accelerometer to detect sudden movements
- **Accident Detection**: Automatically detects accidents based on acceleration threshold
- **Emergency Alerts**: Shows alert dialog when accident is detected
- **Real-time Data**: Displays current sensor readings

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npx expo start
```

### 3. Test on Device
1. Install **Expo Go** app on your Android phone
2. Scan the QR code from the terminal
3. The app will open on your phone

## How to Test

1. **Start Monitoring** - Tap the "Start Monitoring" button
2. **Shake Phone** - Gently shake your phone to test sensor detection
3. **Check Data** - Watch the sensor data update in real-time
4. **Test Accident Detection** - Shake phone harder to trigger accident detection

## Configuration

- **Threshold**: Currently set to 15.0 m/s²
- **Update Interval**: 50ms for real-time detection
- **Sensors**: Accelerometer and Gyroscope

## Next Steps

- Add GPS location services
- Implement 10-second countdown
- Add phone dialer integration
- Create notification system
- Add emergency contacts management

## Troubleshooting

- **Sensors not working**: Make sure you're testing on a physical device, not emulator
- **App crashes**: Check that all dependencies are installed correctly
- **No data**: Ensure permissions are granted in app.json
