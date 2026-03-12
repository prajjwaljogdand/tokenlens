import Decimal from "decimal.js";
import { DailyPnlRow, HyperliquidFill, HyperliquidFundingEvent } from "../types/hyperliquid.types";

export interface PositionState {
  quantity: Decimal;
  averageEntry: Decimal;
}

export const toDateString = (date: Date): string => date.toISOString().slice(0, 10);

export const createUtcDate = (dateStr: string): Date => new Date(`${dateStr}T00:00:00.000Z`);

export const dayBounds = (date: Date): { startMs: number; endMs: number } => {
  const start = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, 0, 0, 0);
  const end = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999);
  return { startMs: start, endMs: end };
};

export const listUtcDays = (start: Date, end: Date): Date[] => {
  const days: Date[] = [];
  const current = new Date(start.toISOString());
  while (current <= end) {
    days.push(new Date(current.toISOString()));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return days;
};

export const getSignedSize = (fill: HyperliquidFill): Decimal => {
  const size = new Decimal(fill.sz || "0");
  return fill.side === "B" ? size : size.negated();
};

export const applyFillToPosition = (position: PositionState, fill: HyperliquidFill): PositionState => {
  const signedSize = getSignedSize(fill);
  const fillPrice = new Decimal(fill.px || "0");

  if (signedSize.isZero()) {
    return position;
  }

  if (position.quantity.isZero()) {
    return { quantity: signedSize, averageEntry: fillPrice };
  }

  const sameDirection = position.quantity.greaterThan(0) === signedSize.greaterThan(0);

  if (sameDirection) {
    const nextQty = position.quantity.plus(signedSize);
    const weightedEntry = position.averageEntry
      .mul(position.quantity.abs())
      .plus(fillPrice.mul(signedSize.abs()))
      .div(nextQty.abs());
    return { quantity: nextQty, averageEntry: weightedEntry };
  }

  const remaining = position.quantity.plus(signedSize);
  if (remaining.isZero()) {
    return { quantity: new Decimal(0), averageEntry: new Decimal(0) };
  }

  if (position.quantity.abs().greaterThan(signedSize.abs())) {
    return { quantity: remaining, averageEntry: position.averageEntry };
  }

  return { quantity: remaining, averageEntry: fillPrice };
};

export const calculateUnrealizedPnl = (
  positions: Map<string, PositionState>,
  closePrices: Map<string, Decimal>
): Decimal => {
  let total = new Decimal(0);

  for (const [coin, state] of positions) {
    if (state.quantity.isZero()) {
      continue;
    }
    const closePrice = closePrices.get(coin);
    if (!closePrice) {
      continue;
    }
    total = total.plus(state.quantity.mul(closePrice.minus(state.averageEntry)));
  }

  return total;
};

export const sumFundingForDay = (
  fundingEvents: HyperliquidFundingEvent[],
  startMs: number,
  endMs: number
): Decimal => {
  return fundingEvents
    .filter((event) => event.time >= startMs && event.time <= endMs)
    .reduce((acc, event) => acc.plus(event.amount || "0"), new Decimal(0));
};

export const toNumber = (value: Decimal): number => Number(value.toDecimalPlaces(8).toString());

export const createDailyRow = (
  date: string,
  realized: Decimal,
  unrealized: Decimal,
  fees: Decimal,
  funding: Decimal,
  equity: Decimal
): DailyPnlRow => {
  const net = realized.plus(unrealized).minus(fees).plus(funding);
  return {
    date,
    realized_pnl_usd: toNumber(realized),
    unrealized_pnl_usd: toNumber(unrealized),
    fees_usd: toNumber(fees),
    funding_usd: toNumber(funding),
    net_pnl_usd: toNumber(net),
    equity_usd: toNumber(equity)
  };
};
