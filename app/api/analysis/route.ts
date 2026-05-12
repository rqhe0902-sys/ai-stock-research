import OpenAI from "openai";

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "Missing OPENAI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const body = await request.json();
    const { symbol, shortName, price, change, percentChange, marketCap } = body;

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: `Write a concise equity research summary for ${shortName} (${symbol}).

Price: ${price}
Change: ${change}
Percent Change: ${percentChange}
Market Cap: ${marketCap} million USD

Include:
1 short valuation summary
3 bullish factors
3 bearish factors
Do not give direct buy/sell advice.`,
    });

    return Response.json({
      summary: response.output_text,
    });
  } catch (error: any) {
    console.log(error);

    return Response.json(
      {
        error: "Failed to generate AI analysis",
        message: error?.message || String(error),
        status: error?.status || null,
        code: error?.code || null,
      },
      { status: 500 }
    );
  }
}