/* =========================================================
   DIGITAL RIFT — CONTROL DE LA SKIN NAVIDEÑA
   La visibilidad de este script se controla desde Foroactivo.
   La preferencia de activar/desactivar se guarda por usuario.
   ========================================================= */
(function () {
    'use strict';

    var CSS_URL = 'https://diginet26.github.io/mascss/navidad.css?v=1.2';
    var SNOW_URL = 'https://diginet26.github.io/mascss/snowfall-sides.gif?v=1.2';
    var STORAGE_KEY = 'digitalRiftChristmasSkin';
    var BODY_CLASS = 'dr-christmas-mode';
    var BUTTON_ID = 'dr-christmas-toggle';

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

        var left = document.createElement('img');
        left.id = 'dr-christmas-snow-left';
        left.className = 'dr-christmas-snow dr-christmas-snow-left';
        left.src = SNOW_URL;
        left.alt = '';
        left.setAttribute('aria-hidden', 'true');
        left.draggable = false;

        var right = document.createElement('img');
        right.id = 'dr-christmas-snow-right';
        right.className = 'dr-christmas-snow dr-christmas-snow-right';
        right.src = SNOW_URL;
        right.alt = '';
        right.setAttribute('aria-hidden', 'true');
        right.draggable = false;

        document.body.appendChild(left);
        document.body.appendChild(right);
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
        if (persist) savePreference(enabled);
        updateButton(enabled);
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
        if (createButton()) return;

        // La navbar puede insertarse después de que cargue este script.
        var observer = new MutationObserver(function () {
            if (createButton()) observer.disconnect();
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();