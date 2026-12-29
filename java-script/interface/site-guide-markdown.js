(function() {
    'use strict';

    const titleElement = document.getElementById('site-guide-title');
    const introElement = document.querySelector('[data-site-guide-intro]');
    const contentElement = document.querySelector('[data-site-guide-content]');
    const activitiesTitleElement = document.getElementById('site-activities-title');
    const activitiesIntroElement = document.querySelector('[data-site-activities-intro]');
    const activitiesContentElement = document.querySelector('[data-site-activities-content]');
    const questionsTitleElement = document.getElementById('site-questions-title');
    const questionsIntroElement = document.querySelector('[data-site-questions-intro]');
    const questionsContentElement = document.querySelector('[data-site-questions-content]');

    if (!titleElement || !introElement || !contentElement
        || !activitiesTitleElement || !activitiesIntroElement || !activitiesContentElement
        || !questionsTitleElement || !questionsIntroElement || !questionsContentElement) {
        return;
    }

    function parseGuideMarkdown(markdown) {
        const lines = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
        const guide = {
            title: '',
            introduction: [],
            sections: []
        };
        let section = null;
        let entry = null;
        let paragraph = [];

        function flushParagraph() {
            if (paragraph.length === 0) {
                return;
            }

            const text = paragraph.join(' ').trim();
            paragraph = [];

            if (entry) {
                entry.paragraphs.push(text);
            } else if (!section) {
                guide.introduction.push(text);
            }
        }

        for (const line of lines) {
            const trimmed = line.trim();

            if (!trimmed) {
                flushParagraph();
                continue;
            }

            const title = trimmed.match(/^#\s+(.+)$/);
            if (title) {
                flushParagraph();
                guide.title = title[1];
                continue;
            }

            const sectionHeading = trimmed.match(/^##\s+(.+)$/);
            if (sectionHeading) {
                flushParagraph();
                section = { title: sectionHeading[1], entries: [] };
                guide.sections.push(section);
                entry = null;
                continue;
            }

            const entryHeading = trimmed.match(/^###\s+(.+)$/);
            if (entryHeading) {
                flushParagraph();

                if (!section) {
                    throw new Error('Une entrée du guide doit appartenir à une section.');
                }

                entry = {
                    title: entryHeading[1],
                    paragraphs: [],
                    link: null
                };
                section.entries.push(entry);
                continue;
            }

            const link = trimmed.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
            if (link && entry) {
                flushParagraph();
                entry.link = { label: link[1], href: link[2] };
                continue;
            }

            paragraph.push(trimmed);
        }

        flushParagraph();

        if (!guide.title || guide.introduction.length === 0 || guide.sections.length === 0) {
            throw new Error('Le contenu Markdown du guide est incomplet.');
        }

        return guide;
    }

    function isSafeHref(href) {
        try {
            const url = new URL(href, window.location.href);
            return ['http:', 'https:', 'file:', 'mailto:', 'tel:'].includes(url.protocol);
        } catch (error) {
            return false;
        }
    }

    function appendInlineMarkdown(container, text) {
        const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|_([^_]+)_/g;
        let lastIndex = 0;
        let match;

        while ((match = pattern.exec(text)) !== null) {
            container.append(document.createTextNode(text.slice(lastIndex, match.index)));

            if (match[1] && isSafeHref(match[2])) {
                const link = document.createElement('a');
                link.href = match[2];
                link.textContent = match[1];
                container.appendChild(link);
            } else if (match[3]) {
                const strong = document.createElement('strong');
                strong.textContent = match[3];
                container.appendChild(strong);
            } else if (match[4] || match[5]) {
                const emphasis = document.createElement('em');
                emphasis.textContent = match[4] || match[5];
                container.appendChild(emphasis);
            } else {
                container.append(document.createTextNode(match[0]));
            }

            lastIndex = pattern.lastIndex;
        }

        container.append(document.createTextNode(text.slice(lastIndex)));
    }

    function renderGuide(guide) {
        const fragment = document.createDocumentFragment();

        titleElement.textContent = guide.title;
        introElement.replaceChildren();
        appendInlineMarkdown(introElement, guide.introduction.join(' '));

        for (const sectionData of guide.sections) {
            const section = document.createElement('section');
            section.className = 'site-guide-plan__section';

            const heading = document.createElement('h3');
            appendInlineMarkdown(heading, sectionData.title);
            section.appendChild(heading);

            for (const entryData of sectionData.entries) {
                if (entryData.paragraphs.length === 0 || !entryData.link || !isSafeHref(entryData.link.href)) {
                    throw new Error(`L'entrée « ${entryData.title} » est incomplète ou contient un lien non valide.`);
                }

                const entry = document.createElement('details');
                entry.className = 'site-guide-entry';

                const summary = document.createElement('summary');
                appendInlineMarkdown(summary, entryData.title);

                const description = document.createElement('div');
                description.className = 'site-guide-entry__description';

                for (const paragraphText of entryData.paragraphs) {
                    const paragraph = document.createElement('p');
                    appendInlineMarkdown(paragraph, paragraphText);
                    description.appendChild(paragraph);
                }

                const link = document.createElement('a');
                link.href = entryData.link.href;
                appendInlineMarkdown(link, entryData.link.label);
                description.appendChild(link);

                entry.append(summary, description);
                section.appendChild(entry);
            }

            fragment.appendChild(section);
        }

        contentElement.replaceChildren(fragment);
    }

    function renderActivities(activities) {
        const fragment = document.createDocumentFragment();

        activitiesTitleElement.textContent = activities.title;
        activitiesIntroElement.replaceChildren();
        appendInlineMarkdown(activitiesIntroElement, activities.introduction.join(' '));

        for (const sectionData of activities.sections) {
            const section = document.createElement('section');
            section.className = 'site-guide-plan__section';

            const heading = document.createElement('h3');
            appendInlineMarkdown(heading, sectionData.title);
            section.appendChild(heading);

            for (const entryData of sectionData.entries) {
                if (entryData.paragraphs.length === 0) {
                    throw new Error(`L'activité « ${entryData.title} » est incomplète.`);
                }

                const entry = document.createElement('details');
                entry.className = 'site-activity-detail';

                const summary = document.createElement('summary');
                appendInlineMarkdown(summary, entryData.title);
                entry.appendChild(summary);

                for (const paragraphText of entryData.paragraphs) {
                    const paragraph = document.createElement('p');
                    appendInlineMarkdown(paragraph, paragraphText);
                    entry.appendChild(paragraph);
                }

                section.appendChild(entry);
            }

            fragment.appendChild(section);
        }

        activitiesContentElement.replaceChildren(fragment);
    }

    function renderQuestions(questions) {
        const fragment = document.createDocumentFragment();

        questionsTitleElement.textContent = questions.title;
        questionsIntroElement.replaceChildren();
        appendInlineMarkdown(questionsIntroElement, questions.introduction.join(' '));

        for (const sectionData of questions.sections) {
            const section = document.createElement('section');
            section.className = 'site-guide-plan__section';

            const heading = document.createElement('h3');
            appendInlineMarkdown(heading, sectionData.title);
            section.appendChild(heading);

            for (const entryData of sectionData.entries) {
                if (entryData.paragraphs.length === 0) {
                    throw new Error(`La question « ${entryData.title} » est incomplète.`);
                }

                const entry = document.createElement('details');
                entry.className = 'site-activity-detail';

                const summary = document.createElement('summary');
                appendInlineMarkdown(summary, entryData.title);
                entry.appendChild(summary);

                for (const paragraphText of entryData.paragraphs) {
                    const paragraph = document.createElement('p');
                    appendInlineMarkdown(paragraph, paragraphText);
                    entry.appendChild(paragraph);
                }

                section.appendChild(entry);
            }

            fragment.appendChild(section);
        }

        questionsContentElement.replaceChildren(fragment);
    }

    async function loadMarkdown(url, render, errorMessage, showError) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`${errorMessage} (${response.status})`);
            }

            render(parseGuideMarkdown(await response.text()));
        } catch (error) {
            console.error(errorMessage, error);
            showError();
        }
    }

    loadMarkdown(
        'textes/guidedusite/guide%20du%20site.md',
        renderGuide,
        'Impossible de charger le guide du site.',
        function() {
            titleElement.textContent = 'Guide indisponible';
            introElement.textContent = 'Le guide est momentanément indisponible.';
            contentElement.replaceChildren();
        }
    );

    loadMarkdown(
        'textes/lesactivites/lesactivites.md',
        renderActivities,
        'Impossible de charger les activités.',
        function() {
            activitiesTitleElement.textContent = 'Activités indisponibles';
            activitiesIntroElement.textContent = 'Les activités sont momentanément indisponibles.';
            activitiesContentElement.replaceChildren();
        }
    );

    loadMarkdown(
        'textes/faq/desquestions.md',
        renderQuestions,
        'Impossible de charger les questions.',
        function() {
            questionsTitleElement.textContent = 'Des questions ?';
            questionsIntroElement.textContent = 'Aucune question n’est disponible pour le moment.';
            questionsContentElement.replaceChildren();
        }
    );
})();
