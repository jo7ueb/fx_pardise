const positive = (value) => Number.isFinite(value) && value > 0;

export function validateInputs(input) {
  for (const field of ["balanceJPY", "riskPercent", "stopPips", "pipSize", "contractSize", "minLot", "lotStep"]) {
    if (!positive(input[field])) throw new Error(`${field} must be a positive number`);
  }
  if (input.riskPercent > 100) throw new Error("riskPercent must be 100 or less");
  if (!positive(input.quoteToJpyRate)) throw new Error("quoteToJpyRate must be a positive number");
}

const clean = (value, step) => Number(value.toFixed(Math.max(0, (String(step).split(".")[1] || "").length + 2)));

export function calculateLot(input) {
  validateInputs(input);
  const riskJPY = input.balanceJPY * input.riskPercent / 100;
  const stopPriceDistance = input.stopPips * input.pipSize;
  const lossPerLotQuote = stopPriceDistance * input.contractSize;
  const lossPerLotJPY = lossPerLotQuote * input.quoteToJpyRate;
  const rawLots = riskJPY / lossPerLotJPY;
  let lots = clean(Math.floor(rawLots / input.lotStep + 1e-10) * input.lotStep, input.lotStep);
  if (lots < input.minLot) lots = 0;
  while (lots > 0 && lots * lossPerLotJPY > riskJPY + Math.max(1e-8, riskJPY * 1e-12)) {
    lots = clean(lots - input.lotStep, input.lotStep);
    if (lots < input.minLot) lots = 0;
  }
  return { riskJPY, stopPriceDistance, lossPerLotQuote, lossPerLotJPY, rawLots, lots, estimatedLossJPY: lots * lossPerLotJPY, canTradeMinimum: lots >= input.minLot };
}
