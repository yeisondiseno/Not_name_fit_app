import { TextField } from "front";

export const Default = () => <TextField label="Horas de sueño" value="7.5" onChangeText={() => {}} />;

export const WithError = () => (
  <TextField label="Horas de sueño" value="" error="Ingresa un número entre 0 y 24" onChangeText={() => {}} />
);
