"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type StockResult = {
  symbol: string;
  shortName: string;
  price: number;
  change: number;
  percentChange: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  marketCap: number;
  currency: string;
  exchange: string;
};

export default function Home() {
  const [ticker, setTicker] = useState("AAPL");
  const [stock, setStock] = useState<StockResult | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    try {
      setLoading(true);
      setAiSummary("");

      const cleanTicker = ticker.trim().toUpperCase();

      const stockResponse = await fetch(`/api/stock?symbol=${cleanTicker}`);
      const stockData = await stockResponse.json();

      if (!stockResponse.ok) {
        alert(stockData.error || "Failed to fetch stock data.");
        return;
      }

      setStock(stockData);

      const aiResponse = await fetch("/api/analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stockData),
      });

      const aiData = await aiResponse.json();

      if (!aiResponse.ok) {
        setAiSummary("AI analysis is currently unavailable.");
        return;
      }

      setAiSummary(aiData.summary);
    } catch {
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const chartData = stock
    ? [
        { label: "Open", price: stock.open },
        { label: "Low", price: stock.low },
        { label: "Prev Close", price: stock.previousClose },
        { label: "Current", price: stock.price },
        { label: "High", price: stock.high },
      ]
    : [];

  return (
    <main className="min-h-screen bg-black text-white px-6 py-10">
      <section className="max-w-7xl mx-auto">
        <div className="mb-12">
          <p className="text-sm text-gray-400 mb-3">
            Live Financial Data + AI Research Dashboard
          </p>

          <h1 className="text-6xl font-bold mb-6">
            AI Stock Research Assistant
          </h1>

          <p className="text-xl text-gray-300 max-w-3xl">
            A full-stack quantitative finance project that retrieves live stock
            market data and generates AI-powered equity research summaries.
          </p>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-2xl p-6 mb-10">
          <label className="block text-sm text-gray-300 mb-2">
            Enter Stock Ticker
          </label>

          <div className="flex gap-3">
            <input
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black border border-white/30 text-white"
              placeholder="AAPL, MSFT, TSLA, NVDA..."
            />

            <button
              onClick={handleAnalyze}
              className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:scale-105 transition"
            >
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>
        </div>

        {!stock && (
          <div className="bg-white/10 rounded-2xl p-6 text-gray-300">
            Enter a ticker such as AAPL, MSFT, TSLA, NVDA, or META, then click
            Analyze.
          </div>
        )}

        {stock && (
          <>
            <h2 className="text-3xl font-semibold mb-6">
              Analysis Result: {stock.symbol} — {stock.shortName}
            </h2>

            <div className="grid md:grid-cols-4 gap-4 mb-10">
              <div className="bg-white/10 rounded-2xl p-5">
                <p className="text-gray-400 text-sm">Current Price</p>
                <p className="text-3xl font-bold">
                  {stock.currency} {stock.price}
                </p>
              </div>

              <div className="bg-white/10 rounded-2xl p-5">
                <p className="text-gray-400 text-sm">Change</p>
                <p className="text-3xl font-bold">
                  {stock.change} ({stock.percentChange}%)
                </p>
              </div>

              <div className="bg-white/10 rounded-2xl p-5">
                <p className="text-gray-400 text-sm">Market Cap</p>
                <p className="text-3xl font-bold">
                  ${stock.marketCap.toFixed(0)}M
                </p>
              </div>

              <div className="bg-white/10 rounded-2xl p-5">
                <p className="text-gray-400 text-sm">Exchange</p>
                <p className="text-xl font-bold">{stock.exchange}</p>
              </div>
            </div>

            <div className="bg-white/10 rounded-2xl p-6 mb-10">
              <h2 className="text-2xl font-semibold mb-6">
                Intraday Price Overview
              </h2>

              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis dataKey="label" stroke="#aaa" />
                    <YAxis stroke="#aaa" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke="#ffffff"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white/10 rounded-2xl p-6">
              <h2 className="text-2xl font-semibold mb-4">
                AI-Generated Equity Research Summary
              </h2>

              <p className="text-gray-300 whitespace-pre-line leading-relaxed text-lg">
                {aiSummary || "Generating AI analysis..."}
              </p>
            </div>
          </>
        )}
      </section>
    </main>
  );
}