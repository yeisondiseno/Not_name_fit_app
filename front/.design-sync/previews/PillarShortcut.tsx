import { AppIcons, PillarShortcut, Row } from "front";

export const Pillars = () => (
  <Row gap="md">
    <PillarShortcut icon={AppIcons.sleep} label="Sueño" onPress={() => {}} />
    <PillarShortcut icon={AppIcons.exercise} label="Ejercicio" onPress={() => {}} />
    <PillarShortcut icon={AppIcons.nutrition} label="Nutrición" onPress={() => {}} />
  </Row>
);
