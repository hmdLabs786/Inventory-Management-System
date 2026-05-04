/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Polyfills to fix common environment issues in AI Studio

if (typeof (window as any).global === 'undefined') {
  (window as any).global = window;
}

// Fix for problematic fetch polyfills that try to overwrite window.fetch
// The error "Cannot set property fetch of #<Window> which has only a getter"
// is often caused by formdata-polyfill or node-fetch when they detect a missing or partial FormData implementation.
if (typeof window !== 'undefined') {
  if (!(window as any).FormData) {
    (window as any).FormData = class FormData {};
  }
  
  if (!window.FormData.prototype.keys) {
    (window.FormData.prototype as any).keys = function* () {
      // Empty iterator
    };
  }

  // Defensive fetch protection
  try {
    const originalFetch = window.fetch;
    if (originalFetch) {
      Object.defineProperty(window, 'fetch', {
        configurable: true,
        enumerable: true,
        get() { return originalFetch; },
        set() { 
          console.warn('Blocked attempt to overwrite window.fetch');
        }
      });
    }
  } catch (e) {
    console.debug('Could not redefine window.fetch, it might be locked.');
  }
}
