const fx = (symbol, quoteCurrency, rateSymbol) => ({
  symbol,
  displayName: symbol,
  mt5Name: symbol,
  quoteCurrency,
  rateSymbol,
  pipSize: quoteCurrency === "JPY" ? 0.01 : 0.0001,
  contractSize: 100000,
  minLot: 0.01,
  lotStep: 0.01,
});

const metal = (symbol, mt5Name, pipSize, contractSize) => ({
  symbol, displayName: symbol, mt5Name, quoteCurrency: "USD", rateSymbol: "USDJPY", pipSize, contractSize, minLot: 0.01, lotStep: 0.01,
});

// Object insertion order is intentional: the first four are the user's priority pairs.
export const INSTRUMENTS = Object.freeze({
  USDJPY: fx("USDJPY", "JPY", null),
  EURUSD: fx("EURUSD", "USD", "USDJPY"),
  EURJPY: fx("EURJPY", "JPY", null),
  GBPJPY: fx("GBPJPY", "JPY", null),
  AUDJPY: fx("AUDJPY", "JPY", null),
  AUDNZD: fx("AUDNZD", "NZD", "NZDJPY"),
  AUDUSD: fx("AUDUSD", "USD", "USDJPY"),
  CADJPY: fx("CADJPY", "JPY", null),
  CHFJPY: fx("CHFJPY", "JPY", null),
  EURCHF: fx("EURCHF", "CHF", "CHFJPY"),
  EURGBP: fx("EURGBP", "GBP", "GBPJPY"),
  GBPCHF: fx("GBPCHF", "CHF", "CHFJPY"),
  NZDJPY: fx("NZDJPY", "JPY", null),
  USDCAD: fx("USDCAD", "CAD", "CADJPY"),
  USDCHF: fx("USDCHF", "CHF", "CHFJPY"),
  USDMXN: fx("USDMXN", "MXN", "MXNJPY"),
  XAUUSD: metal("XAUUSD", "GOLD", 0.1, 100),
  XAGUSD: metal("XAGUSD", "SILVER", 0.01, 5000),
  XPTUSD: metal("XPTUSD", "PLAT", 0.1, 10),
  XPDUSD: metal("XPDUSD", "PALL", 0.1, 10),
});

export const RATE_SYMBOLS = Object.freeze([...new Set(Object.values(INSTRUMENTS).map((item) => item.rateSymbol).filter(Boolean))]);
