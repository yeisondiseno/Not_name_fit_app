import { Stack, Text } from "front";

export const Scale = () => (
  <Stack gap="md">
    <Text variant="display">Recovery Coach</Text>
    <Text variant="h1">Índice de recuperación</Text>
    <Text variant="h2">Tu resumen de hoy</Text>
    <Text variant="h3">Pilares</Text>
    <Text variant="bodyLg">Dormiste 7.5 horas con buena calidad.</Text>
    <Text variant="body">Tu carga de entrenamiento está en un rango saludable.</Text>
    <Text variant="label">SUEÑO</Text>
    <Text variant="meta" muted>
      Actualizado hace 5 minutos
    </Text>
    <Text variant="micro" muted>
      v1.0.0
    </Text>
  </Stack>
);
