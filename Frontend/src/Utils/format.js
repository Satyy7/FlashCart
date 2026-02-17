export const formatINR = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString("en-IN");
};
