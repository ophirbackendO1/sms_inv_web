export const overlaps = (first, second) =>
  Number(first.min_student) <= Number(second.max_student) &&
  Number(first.max_student) >= Number(second.min_student);