import { schools } from "../../../Database/schools";

export async function all(searchKeyword = "") {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  /**
   * Implement api request here.
   */

  return schools.filter((school) => school.name.toLowerCase().includes(searchKeyword.toLowerCase()))
}

export async function show(id) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  /**
   * Implement api request here.
   */

  return schools.find((school) => school.id === id)
}

export async function store(data) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  /**
   * Implement api request here.
   */

  return schools.push(data)
}

export async function update(id, data) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  /**
   * Implement api request here.
   */

  const index = schools.findIndex((school) => school.id === id);

  if (index === -1) {
    throw new Error("Resource not found.");
  }

  return Object.assign(schools[index], {
    id: id,
    ...data,
  });
}

export async function destroy(id) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  /**
   * Implement api request here.
   */

  const index = schools.findIndex((data) => data.id === id)

  if (index === -1) {
    throw new Error("No data found!")
  }

  schools.splice(index, 1)

  return true;
}