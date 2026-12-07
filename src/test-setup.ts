// SockJS expects Node.js's global alias when loaded by browser tests.
(globalThis as typeof globalThis & { global?: typeof globalThis }).global = globalThis;
