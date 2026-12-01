import { contracts } from "../../../Database/contracts.js";
import { CONTRACT_RENEWAL_NOTICE_DAYS } from "../libs/constants.js";

const delay = () => new Promise((resolve) => setTimeout(resolve, 300));
const today = () => new Date().toISOString().slice(0, 10);
const daysUntil = (date) => Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86400000);

function isRenewable(contract) {
  if (!contract || contract.status === "cancelled") return false;
  if (contracts.some((item) => Number(item.previous_contract_id) === Number(contract.id))) return false;
  if (contract.status === "expired") return contract.end_date < today();
  return contract.status === "active" && daysUntil(contract.end_date) <= CONTRACT_RENEWAL_NOTICE_DAYS;
}

export async function all(searchKeyword = "", status = "all") {
  await delay();
  const keyword = searchKeyword.toLowerCase();
  return contracts.filter((contract) =>
    [contract.id, contract.package_id, contract.school_id, contract.status, contract.note]
      .some((value) => String(value ?? "").toLowerCase().includes(keyword))
  ).filter((contract) =>
    status === "all" || contract.status.toLowerCase() === status.toLowerCase()
  ).map((contract) => ({ ...contract, can_renew: isRenewable(contract) }));
}

export async function show(id) {
  await delay();
  return contracts.find((contract) => contract.id === Number(id));
}

export async function store(data) {
  await delay();
  const nextId = contracts.reduce((max, contract) => Math.max(max, Number(contract.id) || 0), 0) + 1;
  const contract = { previous_contract_id: null, billing_cycle_months: 1, ...data, id: nextId };
  contracts.push(contract);
  return contract;
}

export async function renewContract(contractId, payload) {
  await delay();
  const previous = contracts.find((contract) => contract.id === Number(contractId));
  if (!previous) throw new Error("Previous contract not found.");
  if (!isRenewable(previous)) {
    throw new Error(previous.status === "cancelled" ? "Cancelled contracts cannot be renewed." : "This contract is not eligible for renewal or has already been renewed.");
  }
  if (!payload.start_date || !payload.end_date || payload.start_date <= previous.end_date || payload.end_date <= payload.start_date) {
    throw new Error("The renewal dates are invalid or overlap the previous contract.");
  }

  const nextId = contracts.reduce((max, contract) => Math.max(max, Number(contract.id) || 0), 0) + 1;
  const status = payload.start_date > today() ? "pending" : payload.end_date < today() ? "expired" : "active";
  const renewed = {
    ...payload,
    id: nextId,
    package_id: previous.package_id,
    school_id: previous.school_id,
    previous_contract_id: previous.id,
    billing_cycle_months: previous.billing_cycle_months ?? 1,
    status,
  };
  contracts.push(renewed);

  if (previous.end_date < today()) previous.status = "expired";
  return renewed;
}

export async function renewalHistory(contractId) {
  await delay();
  const id = Number(contractId);
  const contract = contracts.find((item) => item.id === id);
  return {
    previous: contract?.previous_contract_id == null ? null : contracts.find((item) => item.id === Number(contract.previous_contract_id)) ?? null,
    renewed: contracts.find((contract) => Number(contract.previous_contract_id) === id) ?? null,
  };
}

export async function update(id, data) {
  await delay();
  const index = contracts.findIndex((contract) => contract.id === Number(id));
  if (index === -1) throw new Error("Resource not found.");
  contracts[index] = { ...contracts[index], ...data, id: Number(id) };
  return contracts[index];
}

export async function destroy(id) {
  await delay();
  const index = contracts.findIndex((contract) => contract.id === Number(id));
  if (index === -1) throw new Error("No data found!");
  contracts.splice(index, 1);
  return true;
}
