import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

// This function now takes HTML content directly, making it reusable for edited content.
export const generateDocxFromHtml = async (htmlContent: string, title: string, disclaimer: string): Promise<Blob> => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    const docChildren: Paragraph[] = [];

    // Simple parser for the HTML content
    tempDiv.childNodes.forEach(node => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const element = node as HTMLElement;
        const text = element.textContent || '';
        if (!text.trim()) return;

        switch (element.tagName.toUpperCase()) {
            case 'H1':
            case 'H2':
            case 'H3':
            case 'H4':
                docChildren.push(new Paragraph({
                    children: [new TextRun({ text, bold: true })],
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 240, after: 120 },
                }));
                break;

            case 'P':
                docChildren.push(new Paragraph({
                    children: [new TextRun(text)],
                    spacing: { after: 120 },
                }));
                break;
            
            case 'UL':
            case 'OL':
                Array.from(element.children).forEach(li => {
                    if (li.tagName.toUpperCase() === 'LI' && li.textContent) {
                        docChildren.push(new Paragraph({
                            text: li.textContent,
                            bullet: { level: 0 },
                             indent: { left: 720 }, // 0.5 inch indent
                        }));
                    }
                });
                break;

            default:
                docChildren.push(new Paragraph({
                    children: [new TextRun(text)],
                    spacing: { after: 120 },
                }));
                break;
        }
    });


    const doc = new Document({
        styles: {
            paragraphStyles: [
                {
                    id: "Normal",
                    name: "Normal",
                    basedOn: "Normal",
                    next: "Normal",
                    run: {
                        font: "Sylfaen", // A common Georgian font
                        size: 22, // 11pt
                    },
                },
            ],
        },
        sections: [{
            properties: {},
            children: [
                 new Paragraph({
                    children: [
                        new TextRun({
                            text: title,
                            bold: true,
                            size: 32, // 16pt
                        }),
                    ],
                    heading: HeadingLevel.TITLE,
                    alignment: 'center',
                    spacing: { after: 480 },
                }),
                ...docChildren,
                 new Paragraph({
                    children: [
                        new TextRun({
                            text: `\n\n${disclaimer}`,
                            italics: true,
                            size: 18, // 9pt
                        }),
                    ],
                     spacing: { before: 480 },
                })
            ],
        }],
    });

    const blob = await Packer.toBlob(doc);
    return blob;
};
