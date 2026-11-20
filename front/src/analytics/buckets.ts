export type SetCountBucket = "0" | "1-5" | "6-10" | "11-15" | "16-20" | "21+";

export const bucketSetCount = (count: number): SetCountBucket => {
  if (count <= 0) {
    return "0";
  }
  if (count <= 5) {
    return "1-5";
  }
  if (count <= 10) {
    return "6-10";
  }
  if (count <= 15) {
    return "11-15";
  }
  if (count <= 20) {
    return "16-20";
  }
  return "21+";
};