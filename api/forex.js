
module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.TWELVE_DATA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API Key belum diatur di Vercel"
    });
  }

  const symbol = String(req.query.symbol || "EUR/USD")
    .toUpperCase();

  const interval = String(req.query.interval || "1h");

  const allowedSymbols = [
    "EUR/USD", "GBP/USD", "USD/JPY",
    "AUD/USD", "USD/CAD", "USD/CHF",
    "NZD/USD", "XAU/USD"
  ];

  const allowedIntervals = [
    "4h", "1h", "15min", "5min"
  ];

  if (!allowedSymbols.includes(symbol)) {
    return res.status(400).json({
      error: "Pair tidak didukung"
    });
  }

  if (!allowedIntervals.includes(interval)) {
    return res.status(400).json({
      error: "Timeframe tidak didukung"
    });
  }

  try {
    const url = new URL(
      "https://api.twelvedata.com/time_series"
    );

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("outputsize", "250");
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || !data.values) {
      return res.status(502).json({
        error: data.message || "Gagal mengambil data Forex"
      });
    }

    return res.status(200).json({
      symbol,
      interval,
      values: data.values,
      status: "success"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Kesalahan server saat mengambil data"
    });
  }
};
