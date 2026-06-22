// supabase-js eagerly constructs a Realtime client, which requires a WebSocket
// constructor at build time (RealtimeClient._initializeOptions:
// `result.transport = options?.transport ?? getWebSocketConstructor()`).
//
// Browsers, Cloudflare Workers, and Node >= 22 expose a global `WebSocket`, so
// the default path works there. Node < 22 — used for local dev / SSR — does NOT,
// and supabase-js throws "Node.js 20 detected without native WebSocket support"
// on client construction.
//
// We never open a realtime connection (the app only does REST queries), so where
// no global WebSocket exists a stub constructor is enough: it satisfies
// construction and is never instantiated. Pass it via `realtime: { transport }`.
const FallbackWebSocket = class {};

export const wsTransport = ((globalThis as { WebSocket?: typeof WebSocket }).WebSocket ??
  FallbackWebSocket) as unknown as typeof WebSocket;
