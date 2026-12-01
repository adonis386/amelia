# Sensor, audio, and haptic behavior

Verified against linked Apple documentation on 2026-08-07. Recheck current first-party guidance before version-specific claims.

Official sources:

- [Core Motion](https://developer.apple.com/documentation/coremotion/)
- [CMMotionManager](https://developer.apple.com/documentation/coremotion/cmmotionmanager)
- [Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio)
- [AVAudioSession](https://developer.apple.com/documentation/avfaudio/avaudiosession)
- [Handling audio interruptions](https://developer.apple.com/documentation/avfaudio/handling-audio-interruptions)
- [Responding to audio route changes](https://developer.apple.com/documentation/avfaudio/responding-to-audio-route-changes)
- [Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)
- [CHHapticEngine](https://developer.apple.com/documentation/corehaptics/chhapticengine)

## Motion input

- Define which signal controls the experience: user acceleration, rotation rate, attitude, or a deliberate thresholded gesture. Do not call every movement a shake.
- Check service availability before starting. Provide a visible touch/drag/button alternative when hardware, permission, comfort, or environment prevents motion input.
- Explain the value before requesting motion access. Model not-requested, granted, denied, restricted/unavailable, settings-return, and revoked states.
- Use one motion manager per app, select an update rate justified by the interaction, smooth noise, apply hysteresis/debounce, and stop updates when the experience no longer needs them.
- Keep accidental movement, walking, transit vibration, device rotation, and background transitions from triggering irreversible or surprising behavior.
- Test seated and standing use, one-handed grip, left/right hand, reduced physical movement, different device sizes, and repeated use. Never require forceful shaking.

## Audio behavior

- Choose the audio-session category from product intent: ambient feedback, media playback, recording, or play-and-record. Record how the app behaves with the Ring/Silent switch and other audio.
- Expose an obvious mute/volume control when sound is the product, and keep state understandable without sound.
- Handle interruption begin/end, route changes, headphones/Bluetooth connection and removal, other-audio policy, unavailable output, and app background/foreground transitions.
- Do not resume surprising or loud audio automatically after an interruption. Preserve the user's last deliberate state and make resumption visible.
- Avoid clipping and rapid retriggering when motion drives sound. Define rate limits, attack/release behavior, and a safe maximum output level.
- Treat recorded or licensed audio provenance separately from UI design. Do not claim rights from a generated mockup.

## Haptic behavior

- Use haptics to reinforce an event, never as the only indication of state, success, failure, or direction.
- Check hardware support and user/system settings. Provide a visual and, when appropriate, audible equivalent.
- Align audio and haptic events intentionally; avoid continuous high-intensity patterns, fatigue, and decorative vibration.
- Handle haptic-engine stopped and reset conditions, including interruption, suspension, and system errors. Recreate players or restart only when the product state still calls for feedback.
- Respect Reduce Motion and user preferences even though motion and haptics are separate settings; sensory-heavy products need explicit in-app intensity controls.

## Required test matrix

At minimum record:

- motion available, unavailable, denied, and touch-alternative paths;
- low, normal, and excessive input with false-trigger checks;
- silent mode, app mute, low volume, speaker, wired/Bluetooth output, interruption, and route removal;
- haptics available, disabled/unavailable, interrupted, stopped, and reset;
- foreground, background, termination/relaunch, screen lock, and incoming call/alarm where applicable;
- VoiceOver, large text, Reduce Motion, switch/voice control alternatives, and one-handed operation.

Static screens may define these states but cannot mark them passed.
