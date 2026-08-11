import { Card, ScreenScroll, Text } from "front";

export const Default = () => (
  <ScreenScroll>
    <Text variant="h1">Hoy</Text>
    <Card>
      <Text variant="h3">Sueño</Text>
      <Text muted>7.5 h · calidad buena</Text>
    </Card>
    <Card>
      <Text variant="h3">Entrenamiento</Text>
      <Text muted>Fuerza · 45 min · RPE 6</Text>
    </Card>
  </ScreenScroll>
);
