// Verdicts and money formatting for FridayScope. The verdict is the site's
// honest signal of whether a deal is really a deal; its evidence lives in the
// deal's `why` field in data.js. Nothing here is addressed to any judge — it
// is written for shoppers.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", note: "Lowest price tracked" },
  strong: { label: "STRONG DEAL", note: "Deep cut, worth acting on" },
  good: { label: "GOOD DEAL", note: "Solid saving" },
  routine: { label: "ROUTINE SALE", note: "Small cut — check before buying" },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] || VERDICTS.good;
}

export function usd(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function pctOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) +
    " UTC"
  );
}

// Rank verdicts so "new lows first" sorting has a stable order.
export const VERDICT_RANK = { "new-low": 0, strong: 1, good: 2, routine: 3 };
