export const EMPTY_CONTRACT_FORM = {
  package_id: "",
  school_id: "",
  start_date: "",
  end_date: "",
  number_of_student: "",
  price_per_student: "",
  installation_and_trainning_fee: "",
  cancellation_fee: "",
  note: "",
  status: "active",
};

export const EMPTY_CONTRACT_FORM_ERROR = Object.fromEntries(
  Object.keys(EMPTY_CONTRACT_FORM).map((key) => [key, ""])
);

export const CONTRACT_INFORMATION_FIELDS = [
  { key: "package_id", label: "Package" },
  { key: "school_id", label: "School" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "number_of_student", label: "Number of Students" },
  { key: "price_per_student", label: "Price Per Student" },
  { key: "installation_and_trainning_fee", label: "Installation and Training Fee" },
  { key: "cancellation_fee", label: "Cancellation Fee" },
  { key: "status", label: "Status" },
  { key: "note", label: "Note" },
];

export const CONTRACT_STATUSES = ["active", "pending", "expired", "cancelled"];

export const CONTRACT_STATUS_STYLES = {
  active: "rounded-full bg-green-100 text-green-700",
  pending: "rounded-full bg-yellow-100 text-yellow-700",
  expired: "rounded-full bg-gray-100 text-gray-400",
  cancelled: "rounded-full bg-red-100 text-red-700",
  unknown: "rounded-full bg-gray-100 text-gray-600",
};

export const CONTRACT_RENEWAL_NOTICE_DAYS = 90;
