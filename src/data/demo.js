// Normalised (0-1) regions for the built-in demonstration portrait photograph (illustrative, not detection output).
export const DEMO_REGIONS = [
    { id: 'R1', x: 0.36, y: 0.4, w: 0.26, h: 0.08, type: 'Inconsistent texture', severity: 'high', label: 'Periocular skin texture', explanation: 'Fine skin grain around the eyes is smoother than the surrounding cheeks, a pattern sometimes left behind by generative synthesis or face replacement.' },
    { id: 'R2', x: 0.38, y: 0.54, w: 0.24, h: 0.1, type: 'Edge discontinuity', severity: 'medium', label: 'Jawline boundary', explanation: 'A faint blending seam follows the jawline where compression noise changes abruptly.' },
    { id: 'R3', x: 0.46, y: 0.7, w: 0.24, h: 0.1, type: 'Lighting mismatch', severity: 'medium', label: 'Collar shading', explanation: 'Light direction on the collar differs from the facial key light by an estimated margin.' },
    { id: 'R4', x: 0.04, y: 0.06, w: 0.24, h: 0.18, type: 'Noise pattern anomaly', severity: 'low', label: 'Background noise field', explanation: 'Sensor-noise statistics in this patch diverge from the rest of the frame.' },
]

export const MODULES = [
  { key: 'ai', title: 'AI-Generated Content', short: 'Synthetic origin', icon: 'Sparkles',
    checks: 'Statistical fingerprints common to diffusion and GAN output: frequency-domain artefacts, over-smooth micro-texture and unnatural noise residuals.',
    limits: 'New generators can evade known fingerprints, and heavy recompression can hide or mimic them.' },
  { key: 'manip', title: 'Image Manipulation', short: 'Splicing & retouching', icon: 'Layers',
    checks: 'Error-level analysis, noise-residual consistency and resampling traces that hint at pasted, cloned or retouched regions.',
    limits: 'Resaving, resizing or social-media recompression can erase the traces these tests rely on.' },
  { key: 'face', title: 'Face Replacement', short: 'Deepfake & face-swap', icon: 'ScanFace',
    checks: 'Boundary blending around the face, landmark geometry, skin-texture continuity and, for video, temporal coherence between frames.',
    limits: 'Low resolution, occlusion and extreme poses reduce reliability. Not designed for identity verification.' },
  { key: 'edit', title: 'Suspicious Editing', short: 'Edit traces', icon: 'PenLine',
    checks: 'Metadata consistency, double-compression signatures and inconsistent JPEG quantisation across the frame.',
    limits: 'Many harmless edits (cropping, exposure, filters) also leave traces. A finding is a lead, not proof of intent.' },
  { key: 'incon', title: 'Visual Inconsistencies', short: 'Light, shadow & geometry', icon: 'Aperture',
    checks: 'Shadow and highlight direction, perspective, reflection plausibility and local sharpness across regions.',
    limits: 'Complex scenes with several light sources can look inconsistent without being altered.' },
]

export const STATUS = {
  authentic: { label: 'Likely Authentic', cls: 'text-ok border-ok/30 bg-ok/10', dot: 'bg-ok', hex: '#7BD8A8' },
  manipulated: { label: 'Potentially Manipulated', cls: 'text-bad border-bad/30 bg-bad/10', dot: 'bg-bad', hex: '#FF8F7E' },
  inconclusive: { label: 'Inconclusive', cls: 'text-warn border-warn/30 bg-warn/10', dot: 'bg-warn', hex: '#E8C46E' },
}

export const STAGES = [
  { key: 'pre', label: 'File preprocessing', msg: 'Normalising colour space and extracting metadata…' },
  { key: 'ai', label: 'AI generation analysis', msg: 'Inspecting frequency spectrum for synthetic fingerprints…' },
  { key: 'manip', label: 'Image manipulation analysis', msg: 'Comparing noise residuals across regions…' },
  { key: 'face', label: 'Face replacement analysis', msg: 'Checking blend boundaries and landmark geometry…' },
  { key: 'anom', label: 'Visual anomaly detection', msg: 'Mapping lighting and sharpness inconsistencies…' },
  { key: 'rep', label: 'Report preparation', msg: 'Compiling evidence and explanations…' },
]
