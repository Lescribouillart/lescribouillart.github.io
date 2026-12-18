(function() {
    'use strict';

    const trigger = document.querySelector('[data-rss-trigger]');
    const dialog = document.getElementById('rss-modal');
    const closeButton = dialog?.querySelector('.rss-modal__close');
    const copyButton = dialog?.querySelector('[data-rss-copy]');
    const feedInput = dialog?.querySelector('#rss-feed-url');

    if (!trigger || !dialog) {
        return;
    }

    function closeDialog() {
        if (typeof dialog.close === 'function' && dialog.open) {
            dialog.close();
            return;
        }

        dialog.removeAttribute('open');
    }

    function openDialog() {
        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
            return;
        }

        dialog.setAttribute('open', 'open');
    }

    trigger.addEventListener('click', openDialog);
    closeButton?.addEventListener('click', closeDialog);
    dialog.addEventListener('click', function(event) {
        if (event.target === dialog) {
            closeDialog();
        }
    });

    copyButton?.addEventListener('click', async function() {
        if (!feedInput) {
            return;
        }

        const originalLabel = copyButton.textContent;

        try {
            await navigator.clipboard.writeText(feedInput.value);
            copyButton.textContent = 'Copié !';
        } catch (error) {
            feedInput.focus();
            feedInput.select();
            copyButton.textContent = 'Sélectionné';
        }

        window.setTimeout(function() {
            copyButton.textContent = originalLabel;
        }, 1400);
    });
})();
