import { EMPTY_ADD_PRICING_FORM_ERRORS } from "./constants";
import { overlaps } from "./utils";

export const validateForm = (values, packageId, exisitingPackagePricings = [], pendingPricings = [], { excludedPricingId = null, excludedPendingId = null } = {}) => {
  const nextErrors = { ...EMPTY_ADD_PRICING_FORM_ERRORS };
  const minStudent = Number(values.min_student);
  const maxStudent = Number(values.max_student);
  const pricePerStudent = Number(values.price_per_student);

  if (values.min_student === "" || !Number.isInteger(minStudent) || minStudent < 1 || minStudent > 2000) {
    nextErrors.min_student = "Minimum students must be a whole number from 1 to 2000.";
  }

  if (values.max_student === "" || !Number.isInteger(maxStudent) || maxStudent < 1 || maxStudent > 2000) {
    nextErrors.max_student = "Maximum students must be a whole number from 1 to 2000.";
  }

  if (!nextErrors.min_student && !nextErrors.max_student && minStudent > maxStudent) {
    nextErrors.max_student = "Maximum students cannot be less than minimum students.";
  }

  if (values.price_per_student === "" || !Number.isFinite(pricePerStudent) || pricePerStudent <= 0) {
    nextErrors.price_per_student = "Price per student must be greater than 0.";
  }

  if (!nextErrors.min_student && !nextErrors.max_student) {
    const candidate = { min_student: minStudent, max_student: maxStudent };
    const savedConflict = exisitingPackagePricings.find((pricing) =>
      pricing.package_id === Number(packageId) &&
      pricing.id !== excludedPricingId &&
      overlaps(candidate, pricing)
    );

    const pendingConflict = pendingPricings.find((pricing) =>
      pricing.draft_id !== excludedPendingId && overlaps(candidate, pricing)
    );

    if (savedConflict) {
      nextErrors.ranges = `Student range ${minStudent}–${maxStudent} overlaps with an existing pricing range of ${savedConflict.min_student}–${savedConflict.max_student}.`;
    } else if (pendingConflict) {
      nextErrors.ranges = `Student range ${minStudent}–${maxStudent} overlaps with another pending pricing range of ${pendingConflict.min_student}–${pendingConflict.max_student}.`;
    }
  }

  return nextErrors;
};