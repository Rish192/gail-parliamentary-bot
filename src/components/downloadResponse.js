import jsPDF from 'jspdf'

const cleanInlineText = (text) => String(text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/&emsp;|&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[¹₹]/g, 'Rs. ')
    .replace(/[*_`>#~]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()

const getFilenameFromValue = (value) => {
    const clean = cleanInlineText(value)
        .replace(/^filename\s*:\s*/i, '')
        .replace(/^file\s*name\s*:\s*/i, '')
        .replace(/^document\s*name\s*:\s*/i, '')
        .replace(/^view\s+document\s*\d*\s*/i, '')
        .trim()

    if (!clean) return ''

    if (/^[A-Za-z0-9_-]{30,}$/.test(clean) || /^view\s+document/i.test(clean)) {
        return '';
    }

    try {
        const parsedUrl = new URL(clean)
        const pathName = decodeURIComponent(parsedUrl.pathname || '')
        return pathName.split('/').filter(Boolean).pop() || clean
    } catch {
        return clean.split(/[\\/]/).filter(Boolean).pop() || clean
    }
}

const normalizeSources = (sources = []) => {
    const list = Array.isArray(sources) ? sources : [sources]
    return [...new Set(list
        .map(source => {
            if (!source) return ''
            if (typeof source === 'string') return getFilenameFromValue(source)

            return getFilenameFromValue(
                source.document_name
                || source.filename
                || source.file_name
                || source.name
                || source.title
                || source.document
                || source.document_link
                || source.url
            )
        })
        .map(source => cleanInlineText(source))
        .filter(source => source && !/^view\s+document/i.test(source) && !/^[A-Za-z0-9_-]{30,}$/.test(source)))]
}

const extractSourcesFromText = (text) => {
    const value = String(text || '')
    const sources = []

    const documentNameMatches = value.matchAll(/document\s+name\s*:\s*([^\n<]+)/gi)
    for (const match of documentNameMatches) {
        sources.push(match[1])
    }

    const filenameMatches = value.matchAll(/file\s*name\s*:\s*([^\n<]+)/gi)
    for (const match of filenameMatches) {
        sources.push(match[1])
    }

    const sourcesBlock = value.match(/(?:references|sources)\s*:\s*([\s\S]*)/i)?.[1] || ''
    sourcesBlock
        .split('\n')
        .map(line => line.replace(/\[[^\]]*view document[^\]]*\]\([^)]+\)/ig, ''))
        .forEach(line => {
            const fileMatch = line.match(/(?:filename|file\s*name|document\s*name)\s*:\s*(.+)/i)
            if (fileMatch) {
                sources.push(fileMatch[1])
            } else if (line.trim().toLowerCase().endsWith('.pdf')) {
                sources.push(line.trim());
            }
        })

    return normalizeSources(sources)
}

const cleanMarkdownText = (text) => String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&emsp;|&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

const extractAnswerOrFullText = (text) => {
    const value = String(text || '')
    const answerMatch = value.match(/(?:\*\*)?\s*Answer\s*:\s*(?:\*\*)?\s*([\s\S]*?)(?=\n\s*(?:\*\*)?\s*(?:References|Sources)\s*:|$)/i)
    return answerMatch?.[1] || value
}

const getDownloadText = (response, formatResponse) => {
    if (response && typeof response === 'object' && response.answer) {
        return cleanMarkdownText(response.answer)
    }

    const formatted = formatResponse
        ? String(formatResponse(response) || '')
        : String(response || '')

    return cleanMarkdownText(extractAnswerOrFullText(formatted))
}

const getDownloadSources = (response, formatResponse, sources) => {
    const explicitSources = normalizeSources(sources)
    if (explicitSources.length) return explicitSources

    const responseSources = []
    if (response && typeof response === 'object') {
        responseSources.push(...normalizeSources(response.sources))
        responseSources.push(...normalizeSources(response.document_name))
        responseSources.push(...normalizeSources(response.filename))
        responseSources.push(...normalizeSources(response.file_name))
        responseSources.push(...normalizeSources(response.document))
    }

    const formatted = formatResponse
        ? String(formatResponse(response) || '')
        : typeof response === 'string'
            ? response
            : ''

    return normalizeSources([
        ...responseSources,
        ...extractSourcesFromText(formatted),
    ])
}

const sanitizeFilename = (value) => String(value || 'gail-answer')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80)
    .replace(/-+$/g, '')
    || 'gail-answer'

export const downloadAnswerAsPdf = ({
    response,
    formatResponse,
    sources,
    title = 'GAIL Response',
    filename = 'gail-answer.pdf',
}) => {
    const answerText = getDownloadText(response, formatResponse)
    const sourceNames = getDownloadSources(response, formatResponse, sources)

    if (!answerText) {
        alert('No answer text found to download.')
        return
    }

    const pdf = new jsPDF()
    const margin = 15
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const maxLineWidth = pageWidth - margin * 2
    let y = margin

    const ensureSpace = (lineHeight = 6) => {
        if (y > pageHeight - margin - lineHeight) {
            pdf.addPage()
            y = margin
        }
    }

    const addWrappedText = ({
        text,
        x = margin,
        fontSize = 11,
        fontStyle = 'normal',
        lineHeight = 6,
        width = maxLineWidth,
        after = 2,
    }) => {
        const clean = cleanInlineText(text)
        if (!clean) {
            y += after
            return
        }

        pdf.setFont('helvetica', fontStyle)
        pdf.setFontSize(fontSize)
        const lines = pdf.splitTextToSize(clean, width)
        lines.forEach(line => {
            ensureSpace(lineHeight)
            pdf.text(line, x, y, { charSpace: 0 })
            y += lineHeight
        })
        y += after
    }

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(14)
    const titleLines = pdf.splitTextToSize(cleanInlineText(title), maxLineWidth)
    titleLines.forEach(line => {
        ensureSpace(7)
        pdf.text(line, margin, y, { align: 'left' })
        y += 7
    })

    y += 4

    answerText.split('\n').forEach(rawLine => {
        const line = rawLine.trim()

        if (!line) {
            y += 4
            return
        }

        if (/^\|?[\s:-|]+\|[\s:-|]*$/.test(line)) {
            return
        }

        if (/^\|.*\|$/.test(line)) {
            const cells = line
                .split('|')
                .map(cell => cleanInlineText(cell))
                .filter(Boolean)
            addWrappedText({
                text: cells.join('  |  '),
                fontSize: 10,
                width: maxLineWidth,
                after: 1,
            })
            return
        }

        const headingMatch = line.match(/^(#{1,3})\s+(.+)$/)
        if (headingMatch) {
            const level = headingMatch[1].length
            addWrappedText({
                text: headingMatch[2],
                fontSize: level === 1 ? 14 : level === 2 ? 12 : 11,
                fontStyle: 'bold',
                lineHeight: level === 1 ? 7 : 6,
                after: 3,
            })
            return
        }

        const bulletMatch = line.match(/^[-*]\s+(.+)$/)
        if (bulletMatch) {
            addWrappedText({
                text: `• ${bulletMatch[1]}`,
                x: margin + 4,
                width: maxLineWidth - 4,
                after: 1,
            })
            return
        }

        const numberedMatch = line.match(/^(\d+)[.)]\s+(.+)$/)
        if (numberedMatch) {
            addWrappedText({
                text: `${numberedMatch[1]}. ${numberedMatch[2]}`,
                x: margin + 4,
                width: maxLineWidth - 4,
                after: 1,
            })
            return
        }

        addWrappedText({
            text: line,
            after: 3,
        })
    })

    if (sourceNames.length) {
        y += 4
        addWrappedText({
            text: 'Sources:',
            fontStyle: 'bold',
            after: 1,
        })
        sourceNames.forEach(source => {
            addWrappedText({
                text: source,
                x: margin + 4,
                width: maxLineWidth - 4,
                after: 1,
            })
        })
    }

    const safeFilename = filename.endsWith('.pdf')
        ? `${sanitizeFilename(filename.slice(0, -4))}.pdf`
        : `${sanitizeFilename(filename)}.pdf`

    pdf.save(safeFilename)
}
