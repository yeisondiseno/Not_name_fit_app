import { Button, EmptyState } from "front";

export const Basic = () => (
  <EmptyState title="Sin registros todavía" description="Registra tu sueño para empezar a ver tu índice de recuperación." />
);

export const WithAction = () => (
  <EmptyState
    title="Sin entrenamientos esta semana"
    description="Agrega tu primera sesión para calcular tu carga de entrenamiento."
    action={<Button label="Agregar entrenamiento" onPress={() => {}} />}
  />
);
