import { BandPill, Stack } from "front";

export const Bands = () => (
  <Stack gap="md">
    <BandPill band="green" label="Buena recuperación" />
    <BandPill band="yellow" label="Recuperación moderada" />
    <BandPill band="red" label="Recuperación baja" />
  </Stack>
);
