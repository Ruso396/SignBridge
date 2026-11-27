/**
 * Provenance and limitations displayed in the app. No third-party sign
 * animation clips or datasets are bundled in this version. The avatar is
 * driven by original procedural keyframes authored for SignBridge.
 */
export const PROCEDURAL_ANIMATION_SOURCE =
  'Original procedural 2D keyframe animation authored for SignBridge';
export const PROCEDURAL_ANIMATION_LICENSE =
  'Project source code license (MIT-based Expo template); no third-party animation assets';
export const SIGN_REVIEW_STATUS =
  'Prototype only — movements have not been reviewed or certified by a Deaf Indian Sign Language expert.';

export type ResourceLink = {
  title: string;
  url: string;
  note: string;
  usedInThisVersion: boolean;
};

export const SIGN_DATA_RESOURCES: ResourceLink[] = [
  {
    title: 'ISLRTC (Indian Sign Language Research and Training Centre)',
    url: 'https://islrtc.nic.in/',
    note: 'Official Indian Sign Language dictionary and reference material. ISLRTC permits non-profit research, teaching, and ISL-technology use with acknowledgement; it must not be resold or profiteered from. Nothing was scraped or bundled in this build.',
    usedInThisVersion: false,
  },
  {
    title: 'INCLUDE dataset (IIT Madras / AI4Bharat)',
    url: 'https://huggingface.co/datasets/ai4bharat/INCLUDE',
    note: '263 isolated-word ISL classes recorded with human signers. Licensed CC BY 4.0 on Hugging Face (CC BY-SA 4.0 on some mirrors). Suitable as a future verified vocabulary source, but it contains video of signers, not rigged avatar animation.',
    usedInThisVersion: false,
  },
  {
    title: 'INCLUDE on Zenodo',
    url: 'https://zenodo.org/records/4010759',
    note: 'Research mirror of the INCLUDE isolated ISL dataset. Attribution required. Not downloaded or bundled here.',
    usedInThisVersion: false,
  },
  {
    title: 'ISL word videos (Hugging Face, suneetpaul)',
    url: 'https://huggingface.co/datasets/suneetpaul/sign-dictionary-isl-words-video',
    note: 'About 3,077 ISL glosses as signer videos, listed as CC BY-SA 4.0. A possible source for future verified video assets; not an avatar rig and not bundled here.',
    usedInThisVersion: false,
  },
  {
    title: 'JASigning / CWASA signing avatars',
    url: 'https://vh.cmp.uea.ac.uk/index.php/JASigning',
    note: 'Research avatar system driven by SiGML notation. Its conditions of use apply, it is not ISL-specific, and no ISL SiGML corpus is bundled. Listed only as a future avatar option.',
    usedInThisVersion: false,
  },
  {
    title: 'MediaPipe Hand Landmarker',
    url: 'https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker',
    note: 'A possible foundation for a future sign-to-text camera mode. Not used in this version.',
    usedInThisVersion: false,
  },
  {
    title: 'Blender',
    url: 'https://www.blender.org/',
    note: 'A free tool for creating and rigging a future 3D avatar from licensed motion data. Not used in this version.',
    usedInThisVersion: false,
  },
  {
    title: 'Three.js',
    url: 'https://threejs.org/',
    note: 'A possible future 3D renderer. This version uses a dependency-light 2D SVG rig for reliability on Android.',
    usedInThisVersion: false,
  },
  {
    title: 'sherpa-onnx',
    url: 'https://github.com/k2-fsa/sherpa-onnx',
    note: 'An offline speech-recognition option for future evaluation. Not integrated in this version.',
    usedInThisVersion: false,
  },
  {
    title: 'whisper.cpp',
    url: 'https://github.com/ggml-org/whisper.cpp',
    note: 'An offline speech-recognition option for future evaluation. Not integrated in this version.',
    usedInThisVersion: false,
  },
  {
    title: 'WLASL',
    url: 'https://github.com/dxli94/WLASL',
    note: 'An American Sign Language dataset. It is not Indian Sign Language and is listed only as a research reference.',
    usedInThisVersion: false,
  },
];

/**
 * Shown in the Info tab so the asset situation is not overstated.
 */
export const GENUINE_ASSET_NOTES = [
  'No genuine, clearly licensed ISL avatar animation asset was found that could be bundled and rendered by this 2D player.',
  'INCLUDE and the Hugging Face ISL dictionary provide human-signer videos under attribution / share-alike terms. Using them would require a video player path, attribution UI, and a licence review.',
  'Every movement in this build is an original procedural approximation and is labelled prototype-unverified.',
  'The asset registry is pluggable: a future verified video, Lottie, or 3D-rig clip can be registered per sign without rewriting the sentence analyzer.',
];

export const SPEECH_ENGINE_NOTES = [
  'Speech recognition uses the device speech service through Android SpeechRecognizer (expo-speech-recognition) or iOS SFSpeechRecognizer.',
  'Online recognition may send audio to the device’s speech provider. Internet availability and provider behavior are outside the app’s control.',
  'On-device recognition is optional. It requires a compatible device and, on Android, an installed language model.',
  'Tamil recognition is only available if the selected device speech provider supports ta-IN. The app does not fake recognition results.',
  'Typed text is language-detected locally: English, Tamil script, romanized Tamil, and mixed input need no network call.',
  'No paid API key, account, login, or cloud backend is used by SignBridge.',
];

export const OFFLINE_LIMITS = [
  'Translation, phrase matching, and avatar playback are fully local and work offline.',
  'Speech recognition may still require the device speech provider’s online service unless on-device recognition is available and enabled.',
  'The vocabulary is intentionally finite. Unknown words are reported as unsupported rather than guessed.',
  'Romanized Tamil uses a curated spelling-variant map, not a complete Tamil transliteration engine.',
  'The prototype does not implement full ISL grammar; it maps clauses to a practical gloss order.',
];

export const FUTURE_WORK_NOTES = [
  'Review and correct every sign with Deaf ISL teachers and native signers.',
  'Licence a verified ISL video or motion-capture corpus and register it through the asset registry.',
  'Replace or augment the 2D avatar with a licensed/rigged 3D ISL avatar.',
  'Add a real ISL grammar layer instead of practical gloss-order phrase mapping.',
  'Add continuous sign-to-text recognition with an on-device model in a future release.',
  'Add fingerspelling for names and unknown words using a verified ISL alphabet.',
];
