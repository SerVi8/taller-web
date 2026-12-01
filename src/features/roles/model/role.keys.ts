export const roleKeys = {
  all: ["roles"] as const,
  catalog: () => [...roleKeys.all, "catalog"] as const,
  list: () => [...roleKeys.all, "list"] as const,
};
