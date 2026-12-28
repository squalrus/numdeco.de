// Tests must not depend on the network. The footer hides the star count when a request fails.
globalThis.fetch = () => Promise.reject(new Error('No network in tests'))
