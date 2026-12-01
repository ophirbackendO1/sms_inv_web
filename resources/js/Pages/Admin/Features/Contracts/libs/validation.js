export function validateForm(form) {
  const errors = {};
  if (!form.package_id) errors.package_id = "Package is required.";
  if (!form.school_id) errors.school_id = "School is required.";
  if (!form.start_date) errors.start_date = "Start date is required.";
  if (!form.end_date) errors.end_date = "End date is required.";
  else if (form.start_date && form.end_date < form.start_date) errors.end_date = "End date must be after the start date.";
  for (const key of ["number_of_student", "price_per_student", "installation_and_trainning_fee", "cancellation_fee"]) {
    if (form[key] === "" || Number(form[key]) < 0) errors[key] = "Enter a valid non-negative amount.";
  }
  if (!form.status) errors.status = "Status is required.";
  return errors;
}

export function validateRenewalForm(form, previousContract) {
  const errors = {};
  if (!form.start_date) errors.start_date = "New start date is required.";
  else if (previousContract && form.start_date <= previousContract.end_date) errors.start_date = "The new term cannot overlap the previous contract period.";
  if (!form.end_date) errors.end_date = "New end date is required.";
  else if (form.start_date && form.end_date <= form.start_date) errors.end_date = "End date must be later than the start date.";
  if (form.number_of_student === "" || Number(form.number_of_student) < 1) errors.number_of_student = "Enter at least one student.";
  for (const key of ["price_per_student", "installation_and_trainning_fee", "cancellation_fee"]) {
    if (form[key] === "" || Number(form[key]) < 0) errors[key] = "Enter a valid non-negative amount.";
  }
  return errors;
}
