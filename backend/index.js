import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const PORT = process.env.PORT || 4000;
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const POLL_INTERVAL_MS = process.env.POLL_INTERVAL_MS
  ? parseInt(process.env.POLL_INTERVAL_MS)
  : 10000;

if (!FINNHUB_API_KEY) {
  console.warn(
    "⚠️  FINNHUB_API_KEY is not set in .env — using simulation mode (no real data)"
  );
}

let trackedSymbols = ["AAPL", "MSFT"];
const clients = new Set();

app.get("/", (req, res) => {
  res.send("✅ Real-time Stock Ticker Backend is running!");
});

io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);
  clients.add(socket);

  socket.on("addStock", (symbol) => {
    if (!trackedSymbols.includes(symbol)) {
      trackedSymbols.push(symbol);
      console.log("➕ Tracking new stock:", symbol);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
    clients.delete(socket);
  });
});

async function fetchStockPrice(symbol) {
  if (!FINNHUB_API_KEY) return null;

  try {
    const response = await axios.get(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`
    );
    return response.data.c; // current price
  } catch (error) {
    console.error(
      `Finnhub error for ${symbol}:`,
      error.response?.status,
      error.response?.data || error.message
    );
    return null;
  }
}

async function pollStockData() {
  for (const symbol of trackedSymbols) {
    const price = await fetchStockPrice(symbol);
    if (price) {
      io.emit("stockData", { symbol, price });
      console.log(`💹 ${symbol}: ${price}`);
    }
  }
}

setInterval(pollStockData, POLL_INTERVAL_MS);

server.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`🔑 Using Finnhub API key: ${FINNHUB_API_KEY.slice(0, 6)}...****`);
});
