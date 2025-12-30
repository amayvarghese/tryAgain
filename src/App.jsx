import { useState, useEffect, useRef } from 'react'

function App() {
  const [isTracking, setIsTracking] = useState(false)
  const [alpha, setAlpha] = useState(0) // Z-axis rotation (compass direction)
  const [beta, setBeta] = useState(0)   // X-axis rotation (front-back tilt)
  const [gamma, setGamma] = useState(0) // Y-axis rotation (left-right tilt)
  const [initialAlpha, setInitialAlpha] = useState(0)
  const [initialBeta, setInitialBeta] = useState(0)
  const [initialGamma, setInitialGamma] = useState(0)
  const [rotationAngle, setRotationAngle] = useState(0)
  const [hasPermission, setHasPermission] = useState(false)
  const [error, setError] = useState(null)

  const handleOrientation = (event) => {
    if (!isTracking) return

    const { alpha: a, beta: b, gamma: g } = event

    setAlpha(a !== null ? a : 0)
    setBeta(b !== null ? b : 0)
    setGamma(g !== null ? g : 0)

    // Calculate rotation angle from initial position
    if (initialAlpha !== null && initialBeta !== null && initialGamma !== null) {
      // Calculate the difference in alpha (Z-axis rotation)
      let angleDiff = a - initialAlpha
      
      // Normalize to -180 to 180 range
      if (angleDiff > 180) angleDiff -= 360
      if (angleDiff < -180) angleDiff += 360
      
      setRotationAngle(angleDiff)
    }
  }

  const requestPermission = async () => {
    try {
      // Request permission for device orientation (iOS 13+)
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const permission = await DeviceOrientationEvent.requestPermission()
        if (permission === 'granted') {
          setHasPermission(true)
          setError(null)
          return true
        } else {
          setError('Permission denied. Please allow device orientation access.')
          return false
        }
      } else {
        // For non-iOS devices, permission is usually granted automatically
        setHasPermission(true)
        return true
      }
    } catch (err) {
      setError('Error requesting permission: ' + err.message)
      return false
    }
  }

  const handleStart = async () => {
    if (!hasPermission) {
      const granted = await requestPermission()
      if (!granted) return
    }

    // Capture initial orientation
    if (window.DeviceOrientationEvent) {
      const handler = (event) => {
        setInitialAlpha(event.alpha)
        setInitialBeta(event.beta)
        setInitialGamma(event.gamma)
        window.removeEventListener('deviceorientation', handler)
      }
      window.addEventListener('deviceorientation', handler, { once: true })
    }

    setIsTracking(true)
    setError(null)
  }

  const handleStop = () => {
    setIsTracking(false)
    setRotationAngle(0)
  }

  useEffect(() => {
    if (isTracking && hasPermission) {
      window.addEventListener('deviceorientation', handleOrientation)
      return () => {
        window.removeEventListener('deviceorientation', handleOrientation)
      }
    }
  }, [isTracking, hasPermission, initialAlpha, initialBeta, initialGamma])

  // Check if device orientation is supported
  useEffect(() => {
    if (!window.DeviceOrientationEvent) {
      setError('Device orientation is not supported on this device.')
    } else if (typeof DeviceOrientationEvent.requestPermission !== 'function') {
      // Non-iOS devices - permission granted automatically
      setHasPermission(true)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Gyroscope Tracker
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Track your device rotation in real-time
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {/* Rotation Angle Display */}
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-8 text-center shadow-lg">
            <p className="text-white text-sm font-medium mb-2">Rotation Angle</p>
            <div className="text-6xl font-bold text-white mb-2">
              {rotationAngle.toFixed(1)}°
            </div>
            <p className="text-indigo-100 text-xs">
              {rotationAngle > 0 ? 'Rotated Right' : rotationAngle < 0 ? 'Rotated Left' : 'No Rotation'}
            </p>
          </div>

          {/* Raw Orientation Data */}
          {isTracking && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 mb-1">Alpha (Z)</p>
                <p className="text-lg font-semibold text-gray-800">
                  {alpha.toFixed(1)}°
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 mb-1">Beta (X)</p>
                <p className="text-lg font-semibold text-gray-800">
                  {beta.toFixed(1)}°
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 mb-1">Gamma (Y)</p>
                <p className="text-lg font-semibold text-gray-800">
                  {gamma.toFixed(1)}°
                </p>
              </div>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex gap-4">
            {!isTracking ? (
              <button
                onClick={handleStart}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                Start Tracking
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                Stop Tracking
              </button>
            )}
          </div>

          {/* Status Indicator */}
          <div className="flex items-center justify-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
              }`}
            ></div>
            <span className="text-sm text-gray-600">
              {isTracking ? 'Tracking Active' : 'Not Tracking'}
            </span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            {typeof DeviceOrientationEvent.requestPermission === 'function'
              ? 'On iOS, you may need to grant permission when prompted.'
              : 'Rotate your device to see the angle change in real-time.'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default App

