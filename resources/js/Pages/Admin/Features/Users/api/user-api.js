import { schools } from "../../../Database/schools";
import { users } from "../../../Database/users";

const withSchoolName = (user) => {
  const school = schools.find((school) => school.id === Number(user.school_id));

  return {
    ...user,
    school_name: school?.name ?? "School is deleted or unavailable.",
  };
};

export async function all(searchKeyword = "") {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const keyword = searchKeyword.trim().toLowerCase();

  return users
    .filter((user) => {
      const school = schools.find((item) => item.id === Number(user.school_id));
      return [user.name, user.username, user.email, school?.name]
        .some((value) => value?.toLowerCase().includes(keyword));
    })
    .map(withSchoolName);
}

export async function show(id) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const user = users.find((item) => item.id === Number(id));
  if (!user) throw new Error("User not found.");

  return withSchoolName(user);
}

export async function store(data) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const nextId = users.reduce((maxId, user) => Math.max(maxId, Number(user.id) || 0), 0) + 1;
  const newUser = { ...data, id: nextId, school_id: Number(data.school_id) };
  users.push(newUser);
  return withSchoolName(newUser);
}

export async function update(id, data) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const index = users.findIndex((user) => user.id === Number(id));
  if (index === -1) throw new Error("User not found.");

  Object.assign(users[index], {
    ...data,
    id: Number(id),
    school_id: Number(data.school_id),
  });

  return withSchoolName(users[index]);
}

export async function destroy(id) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const index = users.findIndex((user) => user.id === Number(id));
  if (index === -1) throw new Error("User not found.");

  users.splice(index, 1);
  return true;
}
