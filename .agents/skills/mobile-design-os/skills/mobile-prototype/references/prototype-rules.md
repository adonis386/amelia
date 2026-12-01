# Mobile prototype rules

- Prototype the risky behavior first: core task, error recovery, interruption, permission, persistence, and repeated use.
- Preserve object identity and user-entered content across transitions and failure injection.
- Use native system surfaces for native behavior when the prototype claims platform fidelity.
- Every gesture needs a visible alternative when it carries core value.
- Every motion or haptic effect needs a reduced-motion/non-haptic equivalent and must not delay the task.
- Distinguish “navigable” from “truthful”: a click-through can prove path structure, not persistence, delivery, permission, or lifecycle behavior.
- Record device, OS, text size, locale, appearance, and capture limitations for every runtime result.
