import { Button } from "front";

export const Primary = () => <Button label="Guardar" onPress={() => {}} />;
export const Secondary = () => <Button label="Cancelar" variant="secondary" onPress={() => {}} />;
export const Ghost = () => <Button label="Omitir" variant="ghost" onPress={() => {}} />;
export const Loading = () => <Button label="Enviando..." loading onPress={() => {}} />;
export const Disabled = () => <Button label="No disponible" disabled onPress={() => {}} />;
export const FullWidth = () => <Button label="Registrar hoy" fullWidth onPress={() => {}} />;
