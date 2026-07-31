export const INSTRUMENTS = Object.freeze({
  USDJPY: {
    symbol: "USDJPY",
    displayName: "USDJPY",
    mt5Name: "USDJPY",
    quoteCurrency: "JPY",
    pipSize: 0.01,
    contractSize: 100000,
    minLot: 0.01,
    lotStep: 0.01,
  },
  EURUSD: {
    symbol: "EURUSD",
    displayName: "EURUSD",
    mt5Name: "EURUSD",
    quoteCurrency: "USD",
    pipSize: 0.0001,
    contractSize: 100000,
    minLot: 0.01,
    lotStep: 0.01,
  },
  XAUUSD: {
    symbol: "XAUUSD",
    displayName: "XAUUSD",
    mt5Name: "GOLD",
    quoteCurrency: "USD",
    pipSize: 0.1,
    contractSize: 100,
    minLot: 0.01,
    lotStep: 0.01,
  },
  XAGUSD: {
    symbol: "XAGUSD",
    displayName: "XAGUSD",
    mt5Name: "SILVER",
    quoteCurrency: "USD",
    pipSize: 0.01,
    contractSize: 5000,
    minLot: 0.01,
    lotStep: 0.01,
  },
});

export const RATE_SYMBOLS = Object.freeze({ USD: "USDJPY" });
