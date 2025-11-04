import React, { useState } from "react";
import socket from "./socket";

const AddSymbol = ({ stocks, setStocks }) => {
  const [symbol, setSymbol] = useState("");

  const addSymbol = () => {
    const sym = symbol.trim().toUpperCase();
    if (sym && !stocks[sym]) {
      socket.emit("addStock", sym);
      setStocks((prev) => ({ ...prev, [sym]: null }));
      setSymbol("");
    }
  };

  return (
    <div className="flex gap-2 mb-6">
      <input
        type="text"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
        placeholder="Add stock symbol (e.g., TSLA)"
        className="px-3 py-2 rounded text-black w-48 focus:ring-2 focus:ring-blue-500 outline-none"
      />
      <button
        onClick={addSymbol}
        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold transition"
      >
        Add
      </button>
    </div>
  );
};

export default AddSymbol;
