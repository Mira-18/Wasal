const SIGN_LIBRARY = {
  greeting: {
    transcript: 'مرحباً، كيف حالك يا صديقي؟',
    signs: ['مرحباً', 'كيف حالك'],
    confidence: 96,
  },
  thanks: {
    transcript: 'شكراً جزيلاً لك',
    signs: ['شكراً', 'لك'],
    confidence: 94,
  },
  help: {
    transcript: 'أحتاج إلى مساعدة',
    signs: ['أحتاج', 'مساعدة'],
    confidence: 92,
  },
};

export function interpretSignKey(signKey) {
  return SIGN_LIBRARY[signKey] || null;
}

export function classifyHandLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const indexTip = landmarks[8];
  const indexMcp = landmarks[5];
  const pinkyTip = landmarks[20];
  const pinkyMcp = landmarks[17];

  if (indexTip.y < indexMcp.y && pinkyTip.y < pinkyMcp.y) {
    return interpretSignKey('greeting');
  }
  return null;
}