import { useState } from "react";
import { CheckinScales } from "front";

export const Default = () => {
  const [values, setValues] = useState({ energy: 4, mood: 3, soreness: 2 });
  return <CheckinScales values={values} onChange={setValues} onSubmit={() => {}} />;
};

export const Loading = () => (
  <CheckinScales values={{ energy: 3, mood: 3, soreness: 3 }} onChange={() => {}} onSubmit={() => {}} loading />
);
