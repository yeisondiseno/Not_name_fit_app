import { Skeleton, Stack } from "front";

export const Shapes = () => (
  <Stack gap="sm">
    <Skeleton height={20} width="40%" />
    <Skeleton height={64} width="30%" />
    <Skeleton height={16} width="80%" />
  </Stack>
);
