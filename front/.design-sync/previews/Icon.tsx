import { AppIcons, Icon, Row } from "front";

export const Set = () => (
  <Row gap="md">
    <Icon icon={AppIcons.today} size={28} />
    <Icon icon={AppIcons.calendar} size={28} />
    <Icon icon={AppIcons.sleep} size={28} />
    <Icon icon={AppIcons.exercise} size={28} />
    <Icon icon={AppIcons.nutrition} size={28} />
    <Icon icon={AppIcons.profile} size={28} />
    <Icon icon={AppIcons.check} size={28} />
  </Row>
);
