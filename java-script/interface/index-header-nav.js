(function() {
    'use strict';

    const header = document.querySelector('.header--index');
    const toggle = document.querySelector('.index-secondary-nav-toggle');
    const navigation = document.getElementById('index-secondary-nav');

    if (!header || !toggle || !navigation) {
        return;
    }

    function closeNavigation() {
        if (toggle.getAttribute('aria-expanded') !== 'true') {
            return;
        }

        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Afficher la navigation');
        header.classList.remove('index-secondary-nav-open');
        window.setTimeout(function() {
            if (toggle.getAttribute('aria-expanded') === 'false') {
                navigation.hidden = true;
            }
        }, 300);
    }

    toggle.addEventListener('click', function() {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';

        if (isOpen) {
            closeNavigation();
            return;
        }

        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Masquer la navigation');
        navigation.hidden = false;
        window.requestAnimationFrame(function() {
            window.requestAnimationFrame(function() {
                header.classList.add('index-secondary-nav-open');
            });
        });
    });

    document.addEventListener('click', function(event) {
        if (!navigation.contains(event.target) && !toggle.contains(event.target)) {
            closeNavigation();
        }
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeNavigation();
        }
    });
})();
