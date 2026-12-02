/**
 * Schoolwijs adapter for Newton's Tea Lab.
 *
 * Everything Schoolwijs-specific lives in this folder; the game only loads this file (last script in index.html).
 * Opened on its own (file://, any web server) it does nothing. Inside the Schoolwijs player, it:
 * - loads the Schoolwijs SDK and the self-hosted fonts (the sandbox blocks Google Fonts);
 * - reports finished missions as milestones, plus progress;
 * - restores the saved language once Schoolwijs storage is ready (or follows the pupil's locale);
 * - follows the pupil's sound and reduced-motion preferences.
 * It talks to the game only through its own UI: the mission list, the language and the sound buttons.
 */
(function () {
  'use strict';

  // Mission order as in js/game.js (MISSION_IDS); the ids are the "milestones" in schoolwijs.json.
  var MISSIONS = ['first_brew', 'super_keeper', 'arctic_cool', 'compare_curves'];
  // Key the game itself uses for the chosen language (js/i18n.js).
  var LANG_KEY = 'newtonsTeaLabLang';
  // The game's sound engine (js/audio.js).
  var audio = function () {
    return window.NewtonAudio;
  };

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
    restoreLanguage(sw);
    applySound(sw.context.preferences);
    sw.on('preferences', applySound);
    watchMissions(sw);
    sw.ready();
  }

  /** Storage only arrives after connect(), after the game already read it: pick the language again. */
  function restoreLanguage(sw) {
    var saved = null;
    try {
      saved = window.localStorage.getItem(LANG_KEY);
    } catch (error) {
      warn(error);
    }
    var lang = saved || String(sw.context.locale || '').slice(0, 2);
    var button = document.querySelector('#langToggle .lang-btn[data-lang="' + lang + '"]');
    if (button && !button.classList.contains('active')) button.click();
  }

  function applySound(preferences) {
    var engine = audio();
    var button = document.getElementById('soundBtn');
    if (!preferences || typeof preferences.sound !== 'boolean' || !engine || !button) return;
    // The game's own button keeps its icon in sync; click it when the state differs from the preference.
    if (engine.muted === preferences.sound) button.click();
  }

  function finishedMissions() {
    var items = document.querySelectorAll('#missionList .mission-item');
    var done = [];
    for (var i = 0; i < items.length && i < MISSIONS.length; i++) {
      if (items[i].classList.contains('completed')) done.push(MISSIONS[i]);
    }
    return done;
  }

  /** The game re-renders the mission list whenever a mission is finished. */
  function watchMissions(sw) {
    var reported = {};
    var completed = false;
    var queue = Promise.resolve();
    function sync() {
      var done = finishedMissions();
      sw.progress(done.length, MISSIONS.length);
      done.forEach(function (id) {
        if (reported[id]) return;
        reported[id] = true;
        queue = queue
          .then(function () {
            return sw.evidence.milestone(id);
          })
          .catch(warn);
      });
      if (!completed && done.length === MISSIONS.length) {
        completed = true;
        queue = queue
          .then(function () {
            return sw.evidence.complete();
          })
          .catch(warn);
      }
    }
    var list = document.getElementById('missionList');
    if (list) new MutationObserver(sync).observe(list, { childList: true, subtree: true });
    sync();
  }
})();
