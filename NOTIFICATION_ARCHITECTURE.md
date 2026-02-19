# Notification architecture

This document describes how notifications work between the Core shell and remote MFEs (e.g. OMS).

## Who owns what

- **Core** owns the notification list and read state. Core shows the notification bell, unread count badge, and dropdown in the header. Remotes (e.g. OMS) do not own that UI or that store.

- **Remotes** (e.g. OMS) do not have a notification UI in the shell. They only trigger notifications by dispatching an event. OMS also keeps a local copy of every notification it dispatches in its own store (`useOmsNotificationStore`) for future use; that list is not shown in OMS UI today.

## How remotes talk to Core

Both Core and remotes run in the **same browser tab** and share the same **`window`** object.

1. **Remote dispatches an event on `window`**  
   When something happens (e.g. order submit), the remote calls `dispatchNotification({ type, title, message })`, which builds a `CustomEvent` with name `mfe:notification` and a `detail` object (e.g. `source`, `type`, `title`, `message`, `timestamp`) and fires it with `window.dispatchEvent(event)`. There is no HTTP or iframe messaging—just an in-page event.

2. **Core listens on the same `window`**  
   Core runs `window.addEventListener('mfe:notification', handler)`. Whenever any code in that tab dispatches `mfe:notification`, Core’s handler runs.

3. **Core updates its store and UI**  
   The handler pushes `e.detail` into Core’s Zustand store (`useNotificationStore`) and may show a toast. The header reads from that store to render the bell, badge, and dropdown.

In short: **the remote dispatches a `mfe:notification` event on `window`; Core listens on `window` and adds each notification to its store and UI.** The bridge is the shared `window` and the event name `mfe:notification`.

## Flow (high level)

- **OMS dispatch** → `window.dispatchEvent('mfe:notification', { detail })` → **Core listener** → Core store + bell/dropdown (and optional toast).
- **OMS dispatch** → OMS also appends to **OMS store** (`useOmsNotificationStore`) for future use.

```mermaid
flowchart LR
  subgraph oms [OMS]
    dispatch[dispatchNotification]
    omsStore[useOmsNotificationStore]
    dispatch --> omsStore
  end
  subgraph core [Core]
    listener[useMfeNotifications]
    coreStore[useNotificationStore]
    header[Header bell and dropdown]
    listener --> coreStore
    coreStore --> header
  end
  dispatch -->|"window mfe:notification"| listener
```

## OMS local copy

OMS keeps a copy of every notification it dispatches in `useOmsNotificationStore`. The store is updated inside `eventDispatcher.js` whenever `dispatchNotification()` is called. This list is for future use (e.g. an OMS-specific notifications view or analytics); it is not rendered in the OMS UI today.
