(function() {
    'use strict';

    document.addEventListener('DOMContentLoaded', function() {
        const toggleButtons = document.querySelectorAll('button.header-drawer-toggle');
        const sidePanel = document.getElementById('home-side-panel');
        const backdrop = document.querySelector('.home-drawer-backdrop');
        const closeButton = document.querySelector('.home-side-panel-close');
        let activeToggleButton = toggleButtons[0];

        if (!toggleButtons.length || !sidePanel || !backdrop) {
            return;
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

// Gestion de la fin de vidéo sur index.html
(function () {
    'use strict';

    function initIndexVideoBehavior() {
        const video = document.getElementById('intro-video');
        const container = document.querySelector('.index-unavailable-site-trigger');
        const choices = document.querySelector('.index-video-choices');

        if (!video || !container || !choices) {
            return;
        }

        let choicesRevealed = false;

        function revealChoices() {
            if (choicesRevealed) {
                return;
            }

            choicesRevealed = true;
            container.classList.add('blurred', 'choices-visible');
            choices.removeAttribute('inert');
            choices.setAttribute('aria-hidden', 'false');
        }

        video.loop = false;
        video.addEventListener('ended', revealChoices, { once: true });
        video.addEventListener('timeupdate', function() {
            if (Number.isFinite(video.duration) && video.duration > 0 && video.currentTime >= video.duration - 0.15) {
                revealChoices();
            }
        });

        if (video.ended) {
            revealChoices();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initIndexVideoBehavior);
    } else {
        initIndexVideoBehavior();
    }
})();