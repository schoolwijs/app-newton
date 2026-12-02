/**
 * Schoolwijs adapter for Newton's Tea Lab.
 *
 * Everything Schoolwijs-specific lives in this folder; the game only loads this file (last script in index.html).
 * Opened on its own (file://, any web server) it does nothing. Inside the Schoolwijs player, it:
 * - loads the Schoolwijs SDK and the self-hosted fonts (the sandbox blocks Google Fonts).
 */
(function () {
  'use strict';

  // The player opens apps with a #sw=… nonce; without it we are not inside Schoolwijs.
  if (!/[#&]sw=/.test(location.hash)) return;

  var here = document.currentScript.src.replace(/[^/]*$/, '');
  var warn = function (error) {
    console.warn('Schoolwijs:', error);
  };

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = here + 'schoolwijs.css';
  document.head.appendChild(css);

  var sdk = document.createElement('script');
  sdk.src = '/_sdk/v1.js';
  sdk.onload = function () {
    window.Schoolwijs.connect().then(start, warn);
  };
  sdk.onerror = function () {
    warn('SDK niet geladen');
  };
  document.head.appendChild(sdk);

  function start(sw) {
    sw.ready();
  }
})();
