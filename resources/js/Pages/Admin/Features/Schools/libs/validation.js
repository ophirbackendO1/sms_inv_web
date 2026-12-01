export function validateForm(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Name is required."
  }

  if (!form.email.trim()) {
    errors.email = "Email is required."
  } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Enter valid email."
  }

  if (!form.address.trim()) {
    errors.address = "Address is required."
  }

  if (!form.phone_number.trim()) {
    errors.phone_number = "Phone number is required."
  }

  return errors;
}