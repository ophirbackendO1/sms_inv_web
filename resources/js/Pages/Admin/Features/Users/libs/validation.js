export function validateForm(form) {
  const errors = {};

  if (!String(form.school_id ?? "").trim()) {
    errors.school_id = "School is required.";
  }

  if (!form.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!form.username.trim()) {
    errors.username = "Username is required.";
  }

  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  return errors;
}
