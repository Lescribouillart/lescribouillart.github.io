import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const siteUrl = 'https://lescribouillart.github.io/';
const monthNumbers = {
    janvier: 0,
    février: 1,
    mars: 2,
    avril: 3,
    mai: 4,
    juin: 5,
    juillet: 6,
    août: 7,
    septembre: 8,
    octobre: 9,
    novembre: 10,
    décembre: 11
};

async function read(pathname) {
    return readFile(path.join(repositoryRoot, pathname), 'utf8');
}

function decodeHtml(value) {
    const entities = {
        amp: '&',
        apos: "'",
        gt: '>',
        lt: '<',
        nbsp: ' ',
        quot: '"'
    };

    return String(value).replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (match, decimal, hex, name) => {
        if (decimal) return String.fromCodePoint(Number(decimal));
        if (hex) return String.fromCodePoint(Number.parseInt(hex, 16));
        return entities[name.toLowerCase()] ?? match;
    });
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function cdata(value) {
    return String(value).replace(/]]>/g, ']]]]><![CDATA[>');
}

function stripTags(value) {
    return decodeHtml(String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function parseInlineMarkdown(text) {
    return escapeHtml(text)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/_([^_]+)_/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function renderMarkdown(markdown) {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let paragraphBuffer = [];
    let listBuffer = [];
    let listType = null;
    let htmlBuffer = [];

    const flushParagraph = () => {
        if (!paragraphBuffer.length) return;
        html.push(`<p>${parseInlineMarkdown(paragraphBuffer.join(' '))}</p>`);
        paragraphBuffer = [];
    };
    const flushList = () => {
        if (!listBuffer.length || !listType) return;
        const items = listBuffer.map((item) => `<li>${parseInlineMarkdown(item)}</li>`).join('');
        html.push(`<${listType}>${items}</${listType}>`);
        listBuffer = [];
        listType = null;
    };
    const flushHtmlBuffer = () => {
        if (!htmlBuffer.length) return;
        html.push(htmlBuffer.join('\n'));
        htmlBuffer = [];
    };

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
            flushParagraph();
            flushList();
            flushHtmlBuffer();
            continue;
        }
        if (htmlBuffer.length || trimmed.startsWith('<')) {
            flushParagraph();
            flushList();
            htmlBuffer.push(line);
            continue;
        }

        const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            flushParagraph();
            flushList();
            html.push(`<h${heading[1].length}>${parseInlineMarkdown(heading[2])}</h${heading[1].length}>`);
            continue;
        }

        const unordered = trimmed.match(/^[-*+]\s+(.*)$/);
        if (unordered) {
            flushParagraph();
            if (listType && listType !== 'ul') flushList();
            listType = 'ul';
            listBuffer.push(unordered[1]);
            continue;
        }

        const ordered = trimmed.match(/^\d+\.\s+(.*)$/);
        if (ordered) {
            flushParagraph();
            if (listType && listType !== 'ol') flushList();
            listType = 'ol';
            listBuffer.push(ordered[1]);
            continue;
        }

        flushList();
        paragraphBuffer.push(trimmed);
    }

    flushParagraph();
    flushList();
    flushHtmlBuffer();
    return html.join('\n');
}

function toDate(value, source) {
    let text = String(value ?? '').trim();
    const hrpIndex = text.toLowerCase().indexOf('hrp');
    if (hrpIndex >= 0) {
        text = text.slice(hrpIndex);
    }
    const iso = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    if (iso) return new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));

    const french = text.match(/(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})/u);
    if (french) {
        const month = monthNumbers[french[2].toLowerCase()];
        if (month !== undefined) return new Date(Date.UTC(Number(french[3]), month, Number(french[1])));
    }

    throw new Error(`Date de publication introuvable dans ${source} : "${text}"`);
}

function absoluteUrl(relativeUrl, pageUrl = '') {
    return new URL(relativeUrl, new URL(pageUrl, siteUrl)).href;
}

function absolutizeHtml(html, pageUrl) {
    return html.replace(/\b(href|src)=([\"'])(.*?)\2/gi, (match, attribute, quote, value) => {
        if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(value)) return match;
        return `${attribute}=${quote}${absoluteUrl(value, pageUrl)}${quote}`;
    });
}

function getAttribute(tag, name) {
    const expression = new RegExp(`\\b${name}=(["'])(.*?)\\1`, 'i');
    return expression.exec(tag)?.[2] ?? '';
}

async function loadArticleItems() {
    const articles = JSON.parse(await read('publication-articles.json'));
    return Promise.all(articles.map(async (article) => {
        const markdown = article.markdownFile ? await read(article.markdownFile) : String(article.content ?? '');
        const body = renderMarkdown(markdown);
        const link = absoluteUrl(`html/affichage-article.html?id=${article.id}`);
        const content = absolutizeHtml(body, 'html/affichage-article.html');
        return {
            category: `Publications - ${article.category}`,
            content,
            description: article.excerpt || stripTags(content),
            link,
            date: toDate(article.feedDate || article.date, `l'article « ${article.title} »`),
            title: article.title
        };
    }));
}

async function loadNewsItems() {
    const pageUrl = 'html/lesnouveaute.html';
    const source = await read(pageUrl);
    const sections = source.matchAll(/<section\b[^>]*class=["'][^"']*\bnews-feature\b[^"']*["'][^>]*>([\s\S]*?)<\/section>/gi);
    const items = [];

    for (const match of sections) {
        const sectionTag = match[0].slice(0, match[0].indexOf('>') + 1);
        const section = match[1];
        const id = getAttribute(sectionTag, 'id');
        const heading = section.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
        if (!id || !heading) continue;

        const timeTag = section.match(/<time\b([^>]*)>([\s\S]*?)<\/time>/i);
        const dateValue = timeTag ? getAttribute(`<time${timeTag[1]}>`, 'datetime') || stripTags(timeTag[2]) : '';
        if (!dateValue) {
            throw new Error(`Date introuvable pour la nouveauté #${id}.`);
        }

        const date = toDate(dateValue, `la nouveauté #${id}`);
        const title = stripTags(heading).replace(/[.\s:]+$/, '').trim();
        const lists = [...section.matchAll(/<(?:ul|ol)\b[^>]*>[\s\S]*?<\/(?:ul|ol)>/gi)]
            .map((list) => list[0])
            .join('\n');
        const content = absolutizeHtml(lists, pageUrl);
        items.push({
            category: 'Nouveautés',
            content,
            description: stripTags(content),
            link: absoluteUrl(`${pageUrl}#${id}`),
            date,
            title
        });
    }

    return items;
}

async function loadBookItems() {
    const pageUrl = 'html2/labibliotheque.html';
    const source = await read(pageUrl);
    const tags = source.matchAll(/<[^>]+\bdata-library-hotspot-editor\b[^>]*>/gi);
    const items = [];

    for (const match of tags) {
        const tag = match[0];
        const dateValue = getAttribute(tag, 'data-rss-date');
        const markdownFile = getAttribute(tag, 'data-rss-markdown');
        const target = getAttribute(tag, 'data-target');
        if (!dateValue || !markdownFile || !target) continue;

        const title = decodeHtml(getAttribute(tag, 'data-rss-title'));
        const markdown = await read(markdownFile);
        const content = absolutizeHtml(renderMarkdown(markdown), `html2/${target}`);
        const description = getAttribute(tag, 'data-rss-description')
            ? decodeHtml(getAttribute(tag, 'data-rss-description'))
            : stripTags(content);
        items.push({
            category: 'Bibliothèque',
            content,
            description,
            link: absoluteUrl(`html2/${target}`),
            date: toDate(dateValue, `le livre « ${title} »`),
            title
        });
    }

    return items;
}

function feedItem(item) {
    const readMore = `<p><a href="${escapeXml(item.link)}">Lire sur le site</a></p>`;
    const fullDescription = `${item.content}\n${readMore}`;
    return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <description><![CDATA[${cdata(fullDescription)}]]></description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <content:encoded><![CDATA[
${cdata(fullDescription)}
      ]]></content:encoded>
    </item>`;
}

async function main() {
    const items = [
        ...await loadArticleItems(),
        ...await loadNewsItems(),
        ...await loadBookItems()
    ].sort((a, b) => b.date - a.date);

    if (!items.length) throw new Error('Aucun élément RSS n’a été trouvé.');

    const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Le Scribouill'art</title>
    <link>${siteUrl}</link>
    <description>Les nouvelles publications, nouveautés et lectures de la bibliothèque du Scribouill'art.</description>
    <language>fr-FR</language>
    <lastBuildDate>${items[0].date.toUTCString()}</lastBuildDate>
    <image>
      <url>${siteUrl}images/identite/scribouillart1024.webp</url>
      <title>Le Scribouill'art</title>
      <link>${siteUrl}</link>
      <width>144</width>
      <height>144</height>
    </image>
    <atom:icon>${siteUrl}images/identite/scribouillart1024.webp</atom:icon>
    <atom:logo>${siteUrl}images/identite/scribouillart1024.webp</atom:logo>
    <atom:link href="${siteUrl}feed.xml" rel="self" type="application/rss+xml"/>

${items.map(feedItem).join('\n\n')}
  </channel>
</rss>
`;

    await writeFile(path.join(repositoryRoot, 'feed.xml'), feed, 'utf8');
    console.log(`Flux RSS généré avec ${items.length} éléments.`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
