// The /vitest entry augments Vitest's own `expect` types — the plain entry augments Jest's.
import '@testing-library/jest-dom/vitest'

// jsdom has no ResizeObserver; Radix components (e.g. the shadcn Checkbox) need one to mount.
if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
}
