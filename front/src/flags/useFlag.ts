// React
import { useEffect, useState } from "react";

// Utils
import { getFlag, getFlags, hydrateFlagsFromCache } from "@/flags/flags";
import { DEFAULT_FLAGS, type FlagMap, type FlagName } from "@/flags/defaults";

export const useFlag = (name: FlagName): boolean => {
  const [value, setValue] = useState(() => getFlag(name));

  useEffect(() => {
    void hydrateFlagsFromCache().then((flags) => setValue(flags[name]));
  }, [name]);

  return value;
};

export const useFlags = (): FlagMap => {
  const [flags, setFlags] = useState<FlagMap>(() => getFlags() ?? DEFAULT_FLAGS);

  useEffect(() => {
    void hydrateFlagsFromCache().then(setFlags);
  }, []);

  return flags;
};
