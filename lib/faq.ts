import { blockText, headingId } from './headings'

export interface Faq {
  _key?: string
  question: string
  answer: string
}

/** Title of the FAQ list on guides and on hotel, food and cruise reviews */
export const FAQ_TITLE = 'Questions people ask'
/** Its anchor, for "On this page" */
export const FAQ_ID = headingId(FAQ_TITLE)

const FAQ_HEADING =
  /\bfaqs?\b|frequently asked|common questions|questions people ask/i

/** 1 to 6 for a heading with text, otherwise 0 */
const headingLevel = (block: any): number =>
  block?._type === 'block' && /^h[1-6]$/.test(block.style) && blockText(block)
    ? Number(block.style[1])
    : 0

/**
 * Finds FAQ sections written straight into an article (a heading such as
 * "Sapporo winter FAQ", then a smaller heading per question) and swaps the
 * questions and answers for one `autoFaq` block, shown as dropdowns. The
 * section ends at the next heading as big as the FAQ heading.
 */
export function groupFaqs(content: any[] = []): any[] {
  const out: any[] = []
  let i = 0
  while (i < content.length) {
    const block = content[i++]
    out.push(block)

    const sectionLevel = headingLevel(block)
    if (!sectionLevel || !FAQ_HEADING.test(blockText(block))) continue

    // An intro before the first question stays as normal text
    while (i < content.length && !headingLevel(content[i])) {
      out.push(content[i++])
    }

    const questionLevel = headingLevel(content[i])
    if (questionLevel <= sectionLevel) continue

    const key = content[i]._key
    const items: { question: string; blocks: any[] }[] = []
    while (i < content.length) {
      const level = headingLevel(content[i])
      if (level && level <= sectionLevel) break
      if (level && level <= questionLevel) {
        items.push({ question: blockText(content[i]), blocks: [] })
      } else {
        items[items.length - 1].blocks.push(content[i])
      }
      i++
    }
    out.push({ _type: 'autoFaq', _key: `faq-${key}`, items })
  }
  return out
}

/** The FAQs written into an article as plain text, for Google's FAQ data */
export const faqsFromContent = (content?: any[] | null): Faq[] =>
  groupFaqs(content ?? [])
    .filter((block) => block?._type === 'autoFaq')
    .flatMap((block) => block.items)
    .map(({ question, blocks }) => ({
      question,
      answer: blocks.map(blockText).filter(Boolean).join(' '),
    }))
    .filter(({ answer }) => answer)

/** FAQs from the Studio list that have both a question and an answer */
export const completeFaqs = (faqs?: Partial<Faq>[] | null): Faq[] =>
  (faqs ?? []).filter((faq): faq is Faq =>
    Boolean(faq?.question?.trim() && faq?.answer?.trim()),
  )
