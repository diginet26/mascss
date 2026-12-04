/* =========================================================
   DIGITAL RIFT — CONTROL DE LA SKIN NAVIDEÑA
   La visibilidad de este script se controla desde Foroactivo.
   La preferencia de activar/desactivar se guarda por usuario.
   ========================================================= */
(function () {
    'use strict';

    var CSS_URL = 'https://diginet26.github.io/mascss/navidad.css?v=1.3';
    var SNOW_URL = 'https://diginet26.github.io/mascss/snowfall-sides.svg?v=1.0';
    var STORAGE_KEY = 'digitalRiftChristmasSkin';
    var BODY_CLASS = 'dr-christmas-mode';
    var BUTTON_ID = 'dr-christmas-toggle';
    var CHRISTMAS_CHARACTER_URL = 'https://imgur.com/stIUuq3.png';
    var CHRISTMAS_RUNNER_URL = 'https://imgur.com/GHV7uoB.png';
    var runnerObserver = null;
    var runnerNode = null;
    var runnerFinder = null;
    var characterObserver = null;
    var characterNode = null;
    var characterFinder = null;

    function loadStylesheet() {
        if (document.getElementById('dr-christmas-stylesheet')) return;
        var link = document.createElement('link');
        link.id = 'dr-christmas-stylesheet';
        link.rel = 'stylesheet';
        link.href = CSS_URL;
        document.head.appendChild(link);
    }

    function readPreference() {
        try {
            return window.localStorage.getItem(STORAGE_KEY) === 'on';
        } catch (error) {
            return false;
        }
    }

    function savePreference(enabled) {
        try {
            window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
        } catch (error) {
            // Si el navegador bloquea localStorage, el cambio sigue funcionando durante la sesión.
        }
    }

    function removeSnow() {
        var left = document.getElementById('dr-christmas-snow-left');
        var right = document.getElementById('dr-christmas-snow-right');
        if (left) left.remove();
        if (right) right.remove();
    }

    function addSnow() {
        if (document.getElementById('dr-christmas-snow-left')) return;

        var left = document.createElement('div');
        left.id = 'dr-christmas-snow-left';
        left.className = 'dr-christmas-snow dr-christmas-snow-left';
        left.style.backgroundImage = 'url("' + SNOW_URL + '")';
        left.setAttribute('aria-hidden', 'true');

        var right = document.createElement('div');
        right.id = 'dr-christmas-snow-right';
        right.className = 'dr-christmas-snow dr-christmas-snow-right';
        right.style.backgroundImage = 'url("' + SNOW_URL + '")';
        right.setAttribute('aria-hidden', 'true');

        document.body.appendChild(left);
        document.body.appendChild(right);
    }


    function syncChristmasCharacter() {
        var image = document.getElementById('rift-character-image');
        if (!image) return;

        if (image !== characterNode) {
            if (characterObserver) characterObserver.disconnect();
            characterNode = image;

            characterObserver = new MutationObserver(function () {
                syncChristmasCharacter();
            });

            characterObserver.observe(image, {
                attributes: true,
                attributeFilter: ['src']
            });
        }

        var christmasActive = document.body.classList.contains(BODY_CLASS);
        var currentSrc = image.getAttribute('src') || '';

        if (christmasActive) {
            if (currentSrc && currentSrc !== CHRISTMAS_CHARACTER_URL) {
                image.dataset.drChristmasOriginalSrc = currentSrc;
                image.setAttribute('src', CHRISTMAS_CHARACTER_URL);
            }
        } else {
            var originalSrc = image.dataset.drChristmasOriginalSrc;
            if (originalSrc && currentSrc === CHRISTMAS_CHARACTER_URL) {
                image.setAttribute('src', originalSrc);
            }
            if (originalSrc) {
                delete image.dataset.drChristmasOriginalSrc;
            }
        }
    }

    function watchForCharacterImage() {
        syncChristmasCharacter();

        if (document.getElementById('rift-character-image') || characterFinder) return;

        characterFinder = new MutationObserver(function () {
            if (document.getElementById('rift-character-image')) {
                syncChristmasCharacter();
                characterFinder.disconnect();
                characterFinder = null;
            }
        });

        characterFinder.observe(document.body, {
            childList: true,
            subtree: true
        });
    }


    function syncChristmasRunner() {
        var image = document.querySelector('#dr-agumon-runner img');
        if (!image) return;

        if (image !== runnerNode) {
            if (runnerObserver) runnerObserver.disconnect();
            runnerNode = image;

            runnerObserver = new MutationObserver(function () {
                syncChristmasRunner();
            });

            runnerObserver.observe(image, {
                attributes: true,
                attributeFilter: ['src']
            });
        }

        var christmasActive = document.body.classList.contains(BODY_CLASS);
        var currentSrc = image.getAttribute('src') || '';

        if (christmasActive) {
            if (currentSrc && currentSrc !== CHRISTMAS_RUNNER_URL) {
                image.dataset.drChristmasOriginalRunnerSrc = currentSrc;
                image.setAttribute('src', CHRISTMAS_RUNNER_URL);
            }
        } else {
            var originalSrc = image.dataset.drChristmasOriginalRunnerSrc;
            if (originalSrc && currentSrc === CHRISTMAS_RUNNER_URL) {
                image.setAttribute('src', originalSrc);
            }
            if (originalSrc) {
                delete image.dataset.drChristmasOriginalRunnerSrc;
            }
        }
    }

    function watchForRunnerImage() {
        syncChristmasRunner();

        if (document.querySelector('#dr-agumon-runner img') || runnerFinder) return;

        runnerFinder = new MutationObserver(function () {
            if (document.querySelector('#dr-agumon-runner img')) {
                syncChristmasRunner();
                runnerFinder.disconnect();
                runnerFinder = null;
            }
        });

        runnerFinder.observe(document.body, {
            childList: true,
            subtree: true
        });
    }


    function updateChristmasVariantButton(enabled) {
        var button = document.querySelector('.digimon-variant-dropdown button[title="Navidad"]');
        if (!button) return;

        button.classList.toggle('is-active', enabled);
        button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        button.setAttribute('aria-label', enabled ? 'Skin navideña activada' : 'Activar skin navideña');
    }

    function bindStandardVariantButtons(dropdown) {
        dropdown.querySelectorAll('button[title]:not([title="Navidad"])').forEach(function (button) {
            if (button.dataset.drChristmasBound === 'true') return;
            button.dataset.drChristmasBound = 'true';

            button.addEventListener('click', function () {
                if (document.body.classList.contains(BODY_CLASS)) {
                    applySkin(false, true);
                }
            });
        });
    }

    function createChristmasVariantButton() {
        var dropdown = document.querySelector('.digimon-variant-dropdown');
        if (!dropdown) return false;

        bindStandardVariantButtons(dropdown);

        var button = dropdown.querySelector('button[title="Navidad"]');
        if (!button) {
            button = document.createElement('button');
            button.type = 'button';
            button.className = 'dr-variant-christmas';
            button.title = 'Navidad';
            button.textContent = '❄';
            button.setAttribute('aria-pressed', 'false');
            button.setAttribute('aria-label', 'Activar skin navideña');

            button.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();

                var enabled = !document.body.classList.contains(BODY_CLASS);
                applySkin(enabled, true);
            });

            dropdown.appendChild(button);
        }

        updateChristmasVariantButton(document.body.classList.contains(BODY_CLASS));
        return true;
    }

    function updateButton(enabled) {
        var button = document.getElementById(BUTTON_ID);
        if (!button) return;
        button.classList.toggle('is-active', enabled);
        button.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        button.setAttribute('aria-label', enabled ? 'Desactivar skin navideña' : 'Activar skin navideña');
        button.title = enabled ? 'Desactivar skin navideña' : 'Activar skin navideña';
    }

    function applySkin(enabled, persist) {
        document.body.classList.toggle(BODY_CLASS, enabled);
        if (enabled) addSnow();
        else removeSnow();
        syncChristmasCharacter();
        syncChristmasRunner();
        if (persist) savePreference(enabled);
        updateButton(enabled);
        updateChristmasVariantButton(enabled);
    }

    function createButton() {
        var bar = document.querySelector('.digimon-navbar-sub');
        if (!bar) return false;
        if (document.getElementById(BUTTON_ID)) return true;

        var button = document.createElement('button');
        button.id = BUTTON_ID;
        button.type = 'button';
        button.textContent = '❄';
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-label', 'Activar skin navideña');
        button.title = 'Activar skin navideña';

        button.addEventListener('click', function () {
            var enabled = !document.body.classList.contains(BODY_CLASS);
            applySkin(enabled, true);
        });

        bar.appendChild(button);
        updateButton(document.body.classList.contains(BODY_CLASS));
        return true;
    }

    function start() {
        loadStylesheet();
        applySkin(readPreference(), false);
        watchForCharacterImage();
        watchForRunnerImage();
        if (createButton() && createChristmasVariantButton()) return;

        // La navbar puede insertarse después de que cargue este script.
        var observer = new MutationObserver(function () {
            if (createButton() && createChristmasVariantButton()) observer.disconnect();
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();