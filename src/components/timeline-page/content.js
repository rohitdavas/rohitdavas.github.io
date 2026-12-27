// Presentation extras for timeline entries, keyed by title. All of it is optional:
// an entry missing here still renders, using the fallbacks.

// Pose the tracked figure takes while a card or role is in focus.
export const poses = {
  'Low-Resolution Hand Tracking': 'hand',
  'Full Body Tracking': 'dance',
  'Instrument Tracking': 'guitar',
  'Unreal Engine, Unity and Oculus Quest': 'vr',
  'Python Bindings': 'type',
  'Ball Tracking & Generalised Object Tracking': 'ball',
  '3D Face Landmark Annotation': 'face',
  'Facial Expression - Shape Key Prediction': 'face',
  "Published in AINA'21": 'type',
  "Published in IEEE-SSCI'20": 'type',
  'Cultural Secretary': 'wave',
  'AI Engineer - Captury GmbH | Acquired by DARI Motion': 'dance',
  'Research Collaboration - National Institute of Informatics (NII)': 'type',
  'Machine Learning Research Internship - IIT Bombay': 'ball',
  'BTech in Computer Science and Engineering - IIT Jammu': 'wave'
};

// Short names for the overview.
export const shortNames = {
  'AI Engineer - Captury GmbH | Acquired by DARI Motion': 'Captury · AI Engineer',
  'Deep Learning Intern - Captury GmbH': 'Captury · Intern',
  'Research Collaboration - National Institute of Informatics (NII)': 'NII · Research',
  'Machine Learning Research Internship - IIT Bombay': 'IIT Bombay',
  'BTech in Computer Science and Engineering - IIT Jammu': 'IIT Jammu'
};

export const typeOf = item => item.type || 'Leadership';
