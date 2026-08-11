import { CoachChat } from "front";

// Network-dependent states (loaded thread, sending) can't render statically —
// the offline state is the only fully deterministic story.
export const Offline = () => <CoachChat locale="es" isOffline />;
