import { RecoveryIndexCard } from "front";

const baseScore = {
  value: 78,
  factors: { sleep: 0.8, load: 0.7, checkin: 0.75, nutrition: 0.6 },
  ruleset_version: "1.0.0",
  persisted: null,
};

export const Good = () => (
  <RecoveryIndexCard
    score={{
      ...baseScore,
      value: 82,
      band: "green",
      confidence: "high",
      bandCopy: { label: "Buena recuperación", recommendation: "Puedes entrenar con intensidad normal hoy." },
    }}
  />
);

export const LowConfidence = () => (
  <RecoveryIndexCard
    score={{
      ...baseScore,
      value: 55,
      band: "yellow",
      confidence: "low",
      bandCopy: { label: "Recuperación moderada", recommendation: "Registra más datos para mayor precisión." },
    }}
  />
);

export const Loading = () => <RecoveryIndexCard score={null} loading />;
