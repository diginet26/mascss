/* =========================================================
   DIGITAL RIFT — EXPANDIR PARTICIPANTES DEL TEMA
   Convierte el bloque nativo +N en burbujas individuales.
   Recupera cada avatar desde el perfil público del usuario.
   ========================================================= */
(function () {
    'use strict';

    var LIST_SELECTOR = '.poster-list.posts-users-list';
    var AVATAR_SELECTOR = '#dg-profile .dg-profile-header-avatar img, .dg-profile-header-avatar img';
    var CACHE_PREFIX = 'dr-topic-participant-avatar:';

    function getProfileUrl(value) {
        try {
            var url = new URL(value, window.location.href);

            if (url.origin !== window.location.origin) return null;
            if (!/\/u\d+(?:\/|$|-)/i.test(url.pathname)) return null;

            return url;
        } catch (error) {
            return null;
        }
    }

    function getInitials(name) {
        var words = String(name || 'Usuario').trim().split(/\s+/).filter(Boolean);
        var initials = words.slice(0, 2).map(function (word) {
            return word.charAt(0);
        }).join('');

        return (initials || 'U').toUpperCase();
    }

    function readAvatarCache(key) {
        try {
            return window.sessionStorage.getItem(key) || '';
        } catch (error) {
            return '';
        }
    }

    function writeAvatarCache(key, value) {
        try {
            window.sessionStorage.setItem(key, value);
        } catch (error) {
            /* El almacenamiento puede estar desactivado; la burbuja seguirá funcionando. */
        }
    }

    async function getProfileAvatar(profileUrl) {
        var cacheKey = CACHE_PREFIX + profileUrl.pathname;
        var cached = readAvatarCache(cacheKey);

        if (cached) return cached;

        try {
            var response = await fetch(profileUrl.href, {
                credentials: 'same-origin',
                cache: 'force-cache'
            });

            if (!response.ok) return '';

            var html = await response.text();
            var profileDocument = new DOMParser().parseFromString(html, 'text/html');
            var avatar = profileDocument.querySelector(AVATAR_SELECTOR);

            if (!avatar) return '';

            var source = avatar.getAttribute('src') ||
                avatar.getAttribute('data-src') ||
                avatar.getAttribute('data-original');

            if (!source) return '';

            var avatarUrl = new URL(source, profileUrl.href).href;
            writeAvatarCache(cacheKey, avatarUrl);

            return avatarUrl;
        } catch (error) {
            return '';
        }
    }

    function createParticipantBubble(entry, avatarUrl, index) {
        var bubble = document.createElement('span');
        bubble.className = 'dr-topic-participant';
        bubble.style.zIndex = String(10 + index);

        var link = document.createElement('a');
        link.href = entry.href;
        link.title = entry.name;
        link.setAttribute('aria-label', entry.name);

        if (avatarUrl) {
            var image = document.createElement('img');
            image.src = avatarUrl;
            image.alt = entry.name;
            image.loading = 'lazy';
            image.decoding = 'async';
            link.appendChild(image);
        } else {
            var fallback = document.createElement('span');
            fallback.className = 'dr-topic-participant-fallback';
            fallback.textContent = getInitials(entry.name);
            link.appendChild(fallback);
        }

        bubble.appendChild(link);
        return bubble;
    }

    async function expandParticipantList(list) {
        if (!list || list.dataset.drParticipantsExpanded) return;

        var morePoster = list.querySelector('.poster-more');
        var moreList = morePoster && (morePoster.querySelector('.poster-more-list') || morePoster);

        if (!morePoster || !moreList) return;

        var existingProfiles = new Set();
        list.querySelectorAll('.poster:not(.poster-more) a[href]').forEach(function (link) {
            var url = getProfileUrl(link.href);
            if (url) existingProfiles.add(url.pathname);
        });

        var seenProfiles = new Set(existingProfiles);
        var entries = Array.from(moreList.querySelectorAll('a[href]')).reduce(function (result, link) {
            var url = getProfileUrl(link.href);
            if (!url || seenProfiles.has(url.pathname)) return result;

            seenProfiles.add(url.pathname);
            result.push({
                href: url.href,
                pathname: url.pathname,
                name: (link.textContent || '').trim() || 'Participante'
            });

            return result;
        }, []);

        if (!entries.length) return;

        list.dataset.drParticipantsExpanded = 'loading';

        var results = new Array(entries.length);
        var nextIndex = 0;

        async function worker() {
            while (nextIndex < entries.length) {
                var index = nextIndex++;
                var entry = entries[index];
                var profileUrl = getProfileUrl(entry.href);
                var avatarUrl = profileUrl ? await getProfileAvatar(profileUrl) : '';

                results[index] = {
                    entry: entry,
                    avatarUrl: avatarUrl
                };
            }
        }

        var workerCount = Math.min(4, entries.length);
        var workers = [];

        for (var workerIndex = 0; workerIndex < workerCount; workerIndex++) {
            workers.push(worker());
        }

        await Promise.all(workers);

        var counter = list.querySelector('.poster-count');
        var insertionPoint = counter && counter.parentNode === list ? counter : morePoster;
        var fragment = document.createDocumentFragment();

        results.forEach(function (result, index) {
            fragment.appendChild(
                createParticipantBubble(result.entry, result.avatarUrl, index)
            );
        });

        list.insertBefore(fragment, insertionPoint);
        morePoster.remove();

        list.classList.add('dr-topic-participants-expanded');
        list.dataset.drParticipantsExpanded = 'true';
    }

    function init() {
        var list = document.querySelector(LIST_SELECTOR);

        if (list && !list.dataset.drParticipantsExpanded) {
            expandParticipantList(list);
        }

        if (!window.MutationObserver || !document.documentElement) return;

        var observer = new MutationObserver(function () {
            var currentList = document.querySelector(LIST_SELECTOR);

            if (!currentList || currentList.dataset.drParticipantsExpanded) {
                if (currentList && currentList.dataset.drParticipantsExpanded === 'true') {
                    observer.disconnect();
                }
                return;
            }

            if (currentList.querySelector('.poster-more .poster-more-list')) {
                expandParticipantList(currentList);
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();