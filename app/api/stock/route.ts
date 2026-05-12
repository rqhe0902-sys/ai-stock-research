export async function GET(request: Request) {
  try {
    const apiKey = process.env.FINNHUB_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Missing FINNHUB_API_KEY" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol")?.toUpperCase() || "AAPL";

    const quoteRes = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`
    );

    const profileRes = await fetch(
      `https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${apiKey}`
    );

    const quote = await quoteRes.json();
    const profile = await profileRes.json();

    if (!quote.c || quote.c === 0) {
      return Response.json(
        { error: "Invalid ticker or no data found" },
        { status: 404 }
      );
    }

    return Response.json({
      symbol,
      shortName: profile.name || symbol,
      price: quote.c,
      change: quote.d,
      percentChange: quote.dp,
      high: quote.h,
      low: quote.l,
      open: quote.o,
      previousClose: quote.pc,
      marketCap: profile.marketCapitalization,
      currency: profile.currency,
      exchange: profile.exchange,
    });
  } catch (error: any) {
    return Response.json(
      {
        error: "Failed to fetch stock data",
        message: error?.message,
      },
      { status: 500 }
    );
  }
}