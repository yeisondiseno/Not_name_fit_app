import { TrendMini } from "front";

const points = [
  { date: "2026-08-05", value: 62 },
  { date: "2026-08-06", value: 70 },
  { date: "2026-08-07", value: 58 },
  { date: "2026-08-08", value: 75 },
  { date: "2026-08-09", value: 80 },
  { date: "2026-08-10", value: 68 },
  { date: "2026-08-11", value: 82 },
];

export const WithData = () => <TrendMini title="Índice — 7 días" points={points} emptyMessage="Sin datos aún" />;

export const Empty = () => <TrendMini title="Índice — 7 días" points={[]} emptyMessage="Registra tu primer check-in" />;
