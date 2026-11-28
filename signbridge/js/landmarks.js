// MediaPipe 21-point hand landmark topology (pairs of connected node indices)
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],        // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],        // Index finger
  [5, 9], [9, 10], [10, 11], [11, 12],   // Middle finger
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring finger
  [13, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [0, 17]                                // Palm base
];

// Base normalized coordinates (0..1) for 21 hand landmarks
export const BASE_HAND_LANDMARKS = [
  { x: 0.56, y: 0.78 }, // 0: Wrist
  { x: 0.45, y: 0.69 }, // 1: Thumb CMC
  { x: 0.37, y: 0.58 }, // 2: Thumb MCP
  { x: 0.31, y: 0.48 }, // 3: Thumb IP
  { x: 0.26, y: 0.40 }, // 4: Thumb Tip
  { x: 0.46, y: 0.48 }, // 5: Index MCP
  { x: 0.43, y: 0.34 }, // 6: Index PIP
  { x: 0.41, y: 0.24 }, // 7: Index DIP
  { x: 0.40, y: 0.16 }, // 8: Index Tip
  { x: 0.53, y: 0.47 }, // 9: Middle MCP
  { x: 0.52, y: 0.31 }, // 10: Middle PIP
  { x: 0.52, y: 0.20 }, // 11: Middle DIP
  { x: 0.52, y: 0.12 }, // 12: Middle Tip
  { x: 0.60, y: 0.49 }, // 13: Ring MCP
  { x: 0.61, y: 0.34 }, // 14: Ring PIP
  { x: 0.62, y: 0.24 }, // 15: Ring DIP
  { x: 0.63, y: 0.16 }, // 16: Ring Tip
  { x: 0.67, y: 0.54 }, // 17: Pinky MCP
  { x: 0.70, y: 0.42 }, // 18: Pinky PIP
  { x: 0.72, y: 0.33 }, // 19: Pinky DIP
  { x: 0.74, y: 0.26 }  // 20: Pinky Tip
];