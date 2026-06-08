/* eslint-disable @typescript-eslint/no-require-imports */
// Shim for @mediapipe/face_detection to support Next.js/Turbopack compilation.
// Redirects requests to the original file while ensuring named exports exist for the bundler.

let FaceDetectionClass = null;

if (typeof window !== 'undefined') {
  try {
    // Bypasses the alias to load the original UMD/CommonJS module file directly
    require('../../node_modules/@mediapipe/face_detection/face_detection.js');
    FaceDetectionClass = window.FaceDetection;
  } catch (err) {
    console.error('Failed to load @mediapipe/face_detection in shim:', err);
  }
}

export { FaceDetectionClass as FaceDetection };
export default FaceDetectionClass;
