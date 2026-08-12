/**
 * Converts an HTML string into a plain text string.
 * It uses the browser's DOM parser to strip out HTML tags.
 * @param html The HTML string to convert.
 * @returns The plain text representation of the HTML.
 */
export const htmlToText = (html: string): string => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Replace block-level elements with newlines for better readability
    tempDiv.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, br').forEach(el => {
        el.insertAdjacentText('afterend', '\n');
    });

    return tempDiv.textContent || tempDiv.innerText || '';
};
