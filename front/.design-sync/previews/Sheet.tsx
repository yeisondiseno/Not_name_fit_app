import { Button, Sheet, Text } from "front";

export const Open = () => (
  <Sheet title="Registrar sueño" visible onClose={() => {}}>
    <Text muted>¿Cuántas horas dormiste anoche?</Text>
    <Button label="Guardar" onPress={() => {}} fullWidth />
  </Sheet>
);
