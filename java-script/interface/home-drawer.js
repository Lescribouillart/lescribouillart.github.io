(function() {
    'use strict';
    const drawerScriptUrl = document.currentScript?.src;

    document.addEventListener('DOMContentLoaded', function() {
        const toggleButtons = document.querySelectorAll('button.header-drawer-toggle');
        const sidePanel = document.getElementById('home-side-panel');
        const backdrop = document.querySelector('.home-drawer-backdrop');
        const closeButton = document.querySelector('.home-side-panel-close');
        let activeToggleButton = toggleButtons[0];

        if (!toggleButtons.length || !sidePanel || !backdrop) {
            return;
        }

        const panelLinks = sidePanel.querySelectorAll('a.home-side-panel-text');

        panelLinks.forEach(function(link) {
            if (link.querySelector('.home-side-panel-nav-marker')) {
                return;
            }

            const leftMarker = document.createElement('img');
            leftMarker.className = 'home-side-panel-nav-marker home-side-panel-nav-marker-left';
            leftMarker.src = drawerScriptUrl
                ? new URL('../../images/icons/navigation/racinegauche.webp', drawerScriptUrl).href
                : 'images/icons/navigation/racinegauche.webp';
            leftMarker.alt = '';
            leftMarker.setAttribute('aria-hidden', 'true');

            const rightMarker = document.createElement('img');
            rightMarker.className = 'home-side-panel-nav-marker home-side-panel-nav-marker-right';
            rightMarker.src = drawerScriptUrl
                ? new URL('../../images/icons/navigation/racinedroite.webp', drawerScriptUrl).href
                : 'images/icons/navigation/racinedroite.webp';
            rightMarker.alt = '';
            rightMarker.setAttribute('aria-hidden', 'true');

            link.append(leftMarker, rightMarker);
        });

        const chronologyLink = sidePanel.querySelector('a.home-side-panel-text[href$="feuillet.html"], a.home-side-panel-text[href$="/feuillet.html"]');
        if (chronologyLink) {
            chronologyLink.classList.add('selected-bg');
        }

        function setDrawerState(isOpen) {
            document.body.classList.toggle('home-drawer-open', isOpen);
            toggleButtons.forEach(function(toggleButton) {
                toggleButton.setAttribute('aria-expanded', String(isOpen));
            });
            sidePanel.setAttribute('aria-hidden', String(!isOpen));
            sidePanel.hidden = !isOpen;
            backdrop.hidden = !isOpen;

            if (isOpen) {
                return;
            }

            if (activeToggleButton) {
                activeToggleButton.focus();
            }
        }

        toggleButtons.forEach(function(toggleButton) {
            toggleButton.addEventListener('click', function() {
                activeToggleButton = toggleButton;
                const isOpen = toggleButton.getAttribute('aria-expanded') === 'true';
                setDrawerState(!isOpen);
            });
        });

        if (closeButton) {
            closeButton.addEventListener('click', function() {
                setDrawerState(false);
            });
        }

        backdrop.addEventListener('click', function() {
            setDrawerState(false);
        });

        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && activeToggleButton.getAttribute('aria-expanded') === 'true') {
                setDrawerState(false);
            }
        });
    });
})();

(function() {
    'use strict';

    if (document.body.classList.contains('index-page')) {
        return;
    }

    const script = document.createElement('script');
    script.src = new URL('index-language.js', document.currentScript.src).href;
    document.head.appendChild(script);
})();

// Lecture de la vidéo et redirection depuis index.html
(function () {
    'use strict';

    function initIndexVideoBehavior() {
        const video = document.getElementById('intro-video');
        const container = document.querySelector('.index-unavailable-site-trigger');
        const choices = document.querySelector('.index-video-choices');
        const skipButton = document.querySelector('.index-video-skip');

        if (!video || !container || !choices || !skipButton) {
            return;
        }

        const choiceLinks = choices.querySelectorAll('.index-video-choice');
        let destination = null;
        let redirected = false;

        function redirectToDestination() {
            if (redirected || !destination) {
                return;
            }

            redirected = true;
            window.location.assign(destination);
        }

        function startVideo(event) {
            event.preventDefault();
            destination = event.currentTarget.href;
            container.classList.remove('blurred', 'choices-visible');
            choices.setAttribute('inert', '');
            choices.setAttribute('aria-hidden', 'true');
            skipButton.hidden = false;
            video.currentTime = 0;
            const playback = video.play();

            if (playback && typeof playback.catch === 'function') {
                playback.catch(redirectToDestination);
            }
        }

        video.loop = false;
        video.pause();
        video.addEventListener('ended', redirectToDestination, { once: true });
        video.addEventListener('error', redirectToDestination, { once: true });
        video.addEventListener('timeupdate', function() {
            if (Number.isFinite(video.duration) && video.duration > 0 && video.currentTime >= video.duration - 0.15) {
                redirectToDestination();
            }
        });
        choiceLinks.forEach(function(link) {
            link.addEventListener('click', startVideo);
        });
        skipButton.addEventListener('click', redirectToDestination);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initIndexVideoBehavior);
    } else {
        initIndexVideoBehavior();
    }
})();