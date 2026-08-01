import { INSTRUMENTS } from "/instruments.js";
import { calculateLot } from "/calculator.js";

const $ = (id) => document.getElementById(id);
const form = $("calculator-form");
const result = $("result");
const symbolSelect = $("symbol");
let activeController;

for (const instrument of Object.values(INSTRUMENTS)) {
  const option = document.createElement("option");
  option.value = instrument.symbol;
  option.textContent = instrument.symbol;
  symbolSelect.append(option);
}

function selectedInstrument() { return INSTRUMENTS[symbolSelect.value]; }
function setPreset() {
  const item = selectedInstrument();
  $("contract").value = item.contractSize;
  $("pip-size").value = item.pipSize;
  $("min-lot").value = item.minLot;
  $("lot-step").value = item.lotStep;
  $("instrument-note").textContent = `XM MT5: ${item.mt5Name} / 決済通貨: ${item.quoteCurrency}`;
}
function number(id) { return Number($(id).value); }
function money(value) { return `${new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 2 }).format(value)} 円`; }
function decimal(value) { return new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 8 }).format(value); }
function showError(message) { result.innerHTML = `<div class="error"><strong>計算できません</strong><br>${message}</div>`; }

symbolSelect.addEventListener("change", setPreset);
$("reset-preset").addEventListener("click", setPreset);
setPreset();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  activeController?.abort();
  activeController = new AbortController();
  const item = selectedInstrument();
  const values = { balanceJPY: number("balance"), riskPercent: number("risk"), stopPips: number("stop"), pipSize: number("pip-size"), contractSize: number("contract"), minLot: number("min-lot"), lotStep: number("lot-step") };
  if (Object.values(values).some((value) => !Number.isFinite(value) || value <= 0) || values.riskPercent > 100) return showError("0より大きい数値を入力してください。許容損失率は100%以下です。");
  result.innerHTML = '<p class="status">レートを取得して計算中…</p>';
  let quoteToJpyRate = 1;
  let rateInfo = "JPY決済のため換算なし";
  if (item.rateSymbol) {
    try {
      const response = await fetch(`/api/rate?symbol=${encodeURIComponent(item.rateSymbol)}`, { signal: activeController.signal });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error?.message || "レートを取得できませんでした");
      quoteToJpyRate = payload.rate;
      rateInfo = `${item.rateSymbol} ${decimal(payload.rate)}（${new Date(payload.fetchedAt).toLocaleString("ja-JP")}）`;
    } catch (error) {
      if (error.name === "AbortError") return;
      return showError(error.message);
    }
  }
  try {
    const calculation = calculateLot({ ...values, quoteToJpyRate });
    // 5%超は注意喚起のみ。計算結果は必ず表示し、計算を中断しない。
    const warning = values.riskPercent > 5 ? '<p class="warning">許容損失率が5%を超えています。リスクを再確認してください。計算は継続しています。</p>' : "";
    const minWarning = calculation.lots === 0 ? '<p class="warning">指定リスク内では最小ロットを取引できません。</p>' : "";
    result.innerHTML = `<p class="result-kicker">最大ロット</p><p class="lot-value">${decimal(calculation.lots)}</p>${warning}${minWarning}<div class="result-grid"><div class="metric"><small>許容損失額</small><strong>${money(calculation.riskJPY)}</strong></div><div class="metric"><small>1ロット損失額</small><strong>${money(calculation.lossPerLotJPY)}</strong></div><div class="metric"><small>想定損失</small><strong>${money(calculation.estimatedLossJPY)}</strong></div><div class="metric"><small>換算レート</small><strong>${rateInfo}</strong></div></div>`;
  } catch (error) { showError(error.message); }
});
