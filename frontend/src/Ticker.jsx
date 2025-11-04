import React, { useEffect, useState } from "react";
import socket from "./socket";
import { motion, AnimatePresence } from "framer-motion";
import AddSymbol from "./AddSymbol";

const Ticker = () => {
  const [stocks, setStocks] = useState({ AAPL: null, MSFT: null });

  useEffect(() => {
    socket.on("stockData", (data) => {
      data.forEach((item) => {
        setStocks((prev) => ({
          ...prev,
          [item.symbol]: item.price
        }));
      });
    });

    return () => {
      socket.off("stockData");
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <h1 className="text-4xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-green-400">
        📊 Real-Time Stock Ticker
      </h1>

      <AddSymbol stocks={stocks} setStocks={setStocks} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-4xl px-6">
        <AnimatePresence>
          {Object.entries(stocks).map(([symbol, price]) => (
            <motion.div
              key={symbol}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.4 }}
              className="p-6 bg-gradient-to-br from-gray-800 to-gray-700 rounded-2xl shadow-lg border border-gray-600 hover:shadow-xl transform hover:scale-105 transition-all"
            >
              <h2 className="text-2xl font-semibold text-blue-400 mb-2">
                {symbol}
              </h2>
              <motion.p
                key={price}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`text-3xl font-bold ${
                  price && price > 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {price ? `$${price.toFixed(2)}` : "..."}
              </motion.p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Ticker;
