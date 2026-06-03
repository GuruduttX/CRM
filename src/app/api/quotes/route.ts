import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { SavedQuote } from "@/lib/db/models/SavedQuote";

export async function GET() {
  try {
    await connectToDatabase();
    
    // Fetch quotes sorted by newest first
    const quotes = await SavedQuote.find({}).sort({ created_at: -1 }).lean();
    return NextResponse.json({ quotes });
  } catch (error) {
    console.error("Failed to fetch quotes:", error);
    return NextResponse.json({ error: "Failed to fetch quotes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();
    
    // Body should contain the full quote object from QuoteBuilder
    const { quote, createdBy } = body;
    
    if (!quote || !quote.id) {
      return NextResponse.json({ error: "Invalid quote data" }, { status: 400 });
    }

    // Extract summary fields for the template library UI
    const destination = quote.tripDetails?.destination || "Unknown Destination";
    const nights = quote.tripDetails?.totalNights || 0;
    const days = quote.tripDetails?.totalDays || 0;
    const totalCost = quote.pricing?.totals?.sellingPrice || quote.pricing?.totals?.costPrice || 0;
    
    // Generate an itinerary summary (e.g. up to 4 days)
    const itinerarySummary = (quote.itinerary?.days || [])
      .slice(0, 4)
      .map((d: any) => `Day ${d.dayNumber}: ${d.title}`);

    // Update existing template if templateId is provided, otherwise create new
    const { templateId } = body;
    
    let savedQuote;
    if (templateId) {
      savedQuote = await SavedQuote.findByIdAndUpdate(
        templateId,
        {
          quote_id: quote.id,
          destination,
          nights,
          days,
          totalCost,
          itinerarySummary,
          data: quote,
          updated_at: new Date()
        },
        { new: true }
      );
    } else {
      savedQuote = await SavedQuote.create({
        quote_id: quote.id,
        destination,
        nights,
        days,
        totalCost,
        itinerarySummary,
        createdBy: createdBy || "System",
        data: quote // Store the entire quote payload securely as a Mixed field
      });
    }

    return NextResponse.json({ success: true, savedQuote });
  } catch (error) {
    console.error("Failed to save quote:", error);
    return NextResponse.json({ error: "Failed to save quote" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDatabase();
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    
    if (!id) {
      return NextResponse.json({ error: "Template ID is required" }, { status: 400 });
    }

    await SavedQuote.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete quote:", error);
    return NextResponse.json({ error: "Failed to delete quote" }, { status: 500 });
  }
}
