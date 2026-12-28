'use client'

import * as AccordionPrimitive from '@radix-ui/react-accordion'
import * as React from 'react'

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { completeFaqs, type Faq, FAQ_ID, FAQ_TITLE } from '@/lib/faq'

interface FAQItem {
  question: string
  answer: string
  id?: string
}

export interface FaqAccordionItem {
  key: string
  question: string
  answer: React.ReactNode
  /** Anchor on the question */
  id?: string
}

/**
 * The site's one FAQ style: questions as dropdowns, one open at a time,
 * starting with the first. Closed answers stay in the page's HTML (only
 * hidden), so search engines can still read them.
 */
export function FaqAccordion({ items }: { items: FaqAccordionItem[] }) {
  if (items.length === 0) return null
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={items[0].key}
      className="w-full"
    >
      {items.map(({ key, id, question, answer }) => (
        <AccordionItem key={key} value={key} id={id} className="scroll-mt-28">
          <AccordionTrigger className="min-h-14 gap-4 text-left text-base font-extrabold">
            {question}
          </AccordionTrigger>
          <AccordionPrimitive.Content forceMount className="group/faq">
            <div className="invisible grid grid-rows-[0fr] transition-[grid-template-rows,visibility] duration-200 ease-out group-data-[state=open]/faq:visible group-data-[state=open]/faq:grid-rows-[1fr] motion-reduce:transition-none">
              <div className="min-h-0 overflow-hidden">
                <div className="pb-4 text-base leading-relaxed text-muted-foreground">
                  {answer}
                </div>
              </div>
            </div>
          </AccordionPrimitive.Content>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

/** Studio FAQs as accordion items */
export const faqItems = (faqs?: Partial<Faq>[] | null): FaqAccordionItem[] =>
  completeFaqs(faqs).map(({ _key, question, answer }, i) => ({
    key: _key ?? `faq-${i}`,
    question,
    answer,
  }))

/** Title plus dropdowns; nothing at all when the review or guide has no FAQs */
export function FAQSection({
  title = FAQ_TITLE,
  items,
  className,
}: {
  title?: string
  items?: Partial<Faq>[] | null
  className?: string
}) {
  const faqs = faqItems(items)
  if (faqs.length === 0) return null

  return (
    <section id={FAQ_ID} className={`scroll-mt-28 ${className ?? ''}`}>
      <h2 className="mb-3 text-title font-bold tracking-tight">{title}</h2>
      <FaqAccordion items={faqs} />
    </section>
  )
}

// Predefined FAQ sets for common blog topics
export const hotelFAQs: FAQItem[] = [
  {
    id: 'booking',
    question: 'How far in advance should I book a hotel?',
    answer:
      'For the best rates and availability, we recommend booking 2-4 weeks in advance for domestic travel and 6-8 weeks for international destinations. However, last-minute deals can sometimes offer great value.',
  },
  {
    id: 'cancellation',
    question: 'What should I know about hotel cancellation policies?',
    answer:
      'Always read the cancellation policy before booking. Many hotels offer free cancellation up to 24-48 hours before check-in, while others may charge fees. Book directly with hotels or use flexible booking options when possible.',
  },
  {
    id: 'amenities',
    question: 'What amenities should I look for in a hotel?',
    answer:
      'Essential amenities include free Wi-Fi, air conditioning, and clean facilities. Consider your needs: business travelers might want a fitness center and business services, while families might prioritize pools and connecting rooms.',
  },
  {
    id: 'location',
    question: 'How important is hotel location?',
    answer:
      'Location is crucial for your travel experience. Consider proximity to attractions, public transportation, restaurants, and safety of the neighborhood. A slightly more expensive hotel in a better location often provides better value.',
  },
]

export const foodFAQs: FAQItem[] = [
  {
    id: 'reservations',
    question: 'Do I need reservations at restaurants?',
    answer:
      'For popular or fine dining restaurants, reservations are highly recommended, especially during peak hours and weekends. Many restaurants now use online booking systems or apps like OpenTable.',
  },
  {
    id: 'dietary',
    question: 'How do I handle dietary restrictions when dining out?',
    answer:
      'Always inform the restaurant about allergies or dietary restrictions when making reservations and again when ordering. Many restaurants can accommodate vegetarian, vegan, gluten-free, and other dietary needs with advance notice.',
  },
  {
    id: 'tipping',
    question: "What's the proper tipping etiquette?",
    answer:
      'In the US, 18-20% is standard for good service at sit-down restaurants. For takeout, 10-15% is appropriate. Always check if gratuity is already included in your bill, especially for large groups.',
  },
  {
    id: 'peak-times',
    question: 'When are the best times to dine out?',
    answer:
      'To avoid crowds, consider dining during off-peak hours: lunch before 12pm or after 2pm, dinner before 6pm or after 8pm. Weekend brunch typically requires reservations due to popularity.',
  },
]

export const travelFAQs: FAQItem[] = [
  {
    id: 'packing',
    question: 'What are the essential packing tips?',
    answer:
      'Pack versatile clothing that can be mixed and matched. Roll clothes instead of folding to save space. Always pack essentials (medications, documents, change of clothes) in your carry-on. Check airline baggage restrictions before packing.',
  },
  {
    id: 'documents',
    question: 'What travel documents do I need?',
    answer:
      'Always carry a valid passport for international travel. Check visa requirements for your destination. Keep digital and physical copies of important documents. Consider travel insurance for international trips.',
  },
  {
    id: 'safety',
    question: 'How do I stay safe while traveling?',
    answer:
      'Research your destination beforehand, stay aware of your surroundings, keep valuables secure, and trust your instincts. Share your itinerary with someone at home and register with your embassy for international travel.',
  },
  {
    id: 'budget',
    question: 'How do I budget for travel?',
    answer:
      'Plan for accommodation, transportation, food, activities, and emergency funds. Use travel apps to track expenses, look for free activities, and consider travel during shoulder seasons for better prices.',
  },
]
