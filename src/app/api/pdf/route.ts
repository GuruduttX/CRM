// app/api/pdf/route.ts
//
// Replaces the old Puppeteer-based route.
// NO browser. NO localStorage. Pure React-PDF server rendering.

import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer }            from '@react-pdf/renderer'
import { createElement }             from 'react'
import { TEMPLATES, pickTemplate }   from '@/pdf-templates'

export const runtime = 'nodejs'   // required — React-PDF needs Node, not Edge runtime

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      quote,         // We pass the full quote object from the client to avoid needing a DB connection
      templateKey,   // optional — if Studio user manually picked a template
      fontKey,       // optional — if Studio user picked a font
    } = body

    if (!quote) {
      return NextResponse.json({ error: 'quote object is required' }, { status: 400 })
    }

    // ── 1. Resolve template ───────────────────────────────
    // Priority: user's manual pick → AI pick from tripType → fallback
    const tripType    = quote.tripDetails?.destination ?? quote.preferences?.tripType ?? ''
    const resolvedKey = templateKey ?? quote.editableItinerary?.templateKey ?? pickTemplate(tripType)
    const Template    = TEMPLATES[resolvedKey] ?? TEMPLATES['spiritual']

    // ── 2. Render PDF ─────────────────────────────────────
    const origin = new URL(req.url).origin
    const finalFontKey = fontKey ?? quote.editableItinerary?.fontKey ?? 'default'
    const pdfBuffer = await renderToBuffer(
      createElement(Template as any, { quote, fontKey: finalFontKey, origin }) as any
    )

    // ── 3. Return PDF ─────────────────────────────────────
    const name = quote.customerDetails?.name?.replace(/\s+/g, '_') ?? 'Customer'
    const dest = quote.tripDetails?.destination?.replace(/\s+/g, '_') ?? 'Tour'

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': `attachment; filename="${name}_${dest}_Itinerary.pdf"`,
        'Content-Length':      String(pdfBuffer.length),
      },
    })

  } catch (err) {
    console.error('[PDF Generation Error]', err)
    return NextResponse.json(
      { error: 'Failed to generate PDF', details: String(err) },
      { status: 500 }
    )
  }
}
