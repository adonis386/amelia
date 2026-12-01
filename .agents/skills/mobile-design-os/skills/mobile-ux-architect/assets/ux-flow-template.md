# {{Product}} UX Flows

> Source brief: {{path and version}}  
> Platform: {{platform}}  
> Date: {{date}}  
> Confidence: {{level}}

## 1. Architecture summary

{{Primary actor, activation, dominant loop, navigation model, and major constraint}}

## 2. Requirement ledger and assumptions

| ID | Priority | Kind | Requirement | Source |
| --- | --- | --- | --- | --- |
| R1 | Must | {{kind}} | {{statement}} | {{source path}} |

## 3. Actors and objects

### Actors

| ID | Actor | Goal | Authority boundary |
| --- | --- | --- | --- |

### Object lifecycles

```text
{{object: state → state → state / alternate state}}
```

## 4. Prioritized scenarios

| ID | Priority | Actor | Trigger | Outcome | Requirements |
| --- | --- | --- | --- | --- | --- |

## 5. Journeys

| Stage | User intent/action | System feedback | Risk | Recovery/outcome |
| --- | --- | --- | --- | --- |

## 6. Critical task flows

### {{F1 — Flow name}}

- Entry conditions: {{conditions}}
- Completion: {{observable result}}
- Interruption: {{persistence and resume behavior}}

```mermaid
flowchart TD
  A["Entry"] --> B["Action"]
  B --> C{"Decision"}
  C -->|Success| D["Completion"]
  C -->|Failure| E["Recovery"]
```

## 7. Permission and device-surface flows

{{Contextual request, denial, settings recovery, freshness, privacy, deep link, and fallback}}

## 8. Platform behavior

{{iOS and Android outcome parity and implementation differences}}

## 9. Open questions

- {{Question and downstream impact}}
