import { Card, Text } from "front";

export const WithContent = () => (
  <Card>
    <Text variant="h3">Sueño</Text>
    <Text muted>7.5 h anoche · calidad buena</Text>
  </Card>
);

export const Flat = () => (
  <Card elevated={false}>
    <Text variant="label">Sin elevación</Text>
  </Card>
);
