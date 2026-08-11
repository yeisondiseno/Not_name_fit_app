import { Banner, Stack } from "front";

export const Variants = () => (
  <Stack gap="sm">
    <Banner message="Estás sin conexión. Tus registros se sincronizarán al volver." variant="offline" />
    <Banner message="Nueva función: coach con IA disponible." variant="info" />
    <Banner message="Tu racha de check-ins está en riesgo." variant="warning" />
  </Stack>
);
