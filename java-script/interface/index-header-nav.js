(function() {
    'use strict';

    const header = document.querySelector('.header--index');
    const toggle = document.querySelector('.index-secondary-nav-toggle');
    const navigation = document.getElementById('index-secondary-nav');
    const guideTrigger = document.querySelector('[data-site-guide-trigger]');
    const guideDialog = document.getElementById('site-guide-modal');
    const activitiesTrigger = document.querySelector('[data-site-activities-trigger]');
    const activitiesDialog = document.getElementById('site-activities-modal');
    const questionsTrigger = document.querySelector('[data-site-questions-trigger]');
    const questionsDialog = document.getElementById('site-questions-modal');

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

        const languagePicker = document.querySelector('.index-language-picker');
        if (languagePicker) {
            const languageToggle = languagePicker.querySelector('.index-language-toggle');
            if (languageToggle?.getAttribute('aria-expanded') === 'true') {
                languageToggle.click();
            }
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

    function configureDialog(trigger, dialog) {
        if (!trigger || !dialog) {
            return;
        }

        const closeButton = dialog.querySelector('.site-guide-modal__close');

        function closeDialog() {
            if (typeof dialog.close === 'function' && dialog.open) {
                dialog.close();
                return;
            }

            dialog.removeAttribute('open');
        }

        trigger.addEventListener('click', function() {
            closeNavigation();

            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
                return;
            }

            dialog.setAttribute('open', 'open');
        });

        closeButton?.addEventListener('click', closeDialog);
        dialog.addEventListener('click', function(event) {
            if (event.target === dialog) {
                closeDialog();
            }
        });
    }

    configureDialog(guideTrigger, guideDialog);
    configureDialog(activitiesTrigger, activitiesDialog);
    configureDialog(questionsTrigger, questionsDialog);
})();
