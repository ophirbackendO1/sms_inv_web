import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { all } from "../api/api.js";

export function getContractChain(contracts, contractId) {
  const contractById = new Map(contracts.map((contract) => [Number(contract.id), contract]));
  const current = contractById.get(Number(contractId));
  if (!current) return [];

  let original = current;
  const ancestorIds = new Set([Number(current.id)]);
  while (original.previous_contract_id !== null && original.previous_contract_id !== undefined) {
    const previous = contractById.get(Number(original.previous_contract_id));
    if (!previous || ancestorIds.has(Number(previous.id))) break;
    original = previous;
    ancestorIds.add(Number(original.id));
  }

  const chain = [];
  const queue = [original];
  const visited = new Set();
  while (queue.length) {
    const related = queue.shift();
    const relatedId = Number(related.id);
    if (visited.has(relatedId)) continue;
    visited.add(relatedId);
    chain.push(related);
    const renewals = contracts
      .filter((item) => Number(item.previous_contract_id) === relatedId)
      .sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)) || Number(a.id) - Number(b.id));
    queue.push(...renewals);
  }

  return chain.sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)) || Number(a.id) - Number(b.id));
}

export default function useContractDetail(id) {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [history, setHistory] = useState([]);
  const [canRenew, setCanRenew] = useState(false);
  const requestId = useRef(0);
  const fetchContract = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    try {
      const contracts = await all();
      if (currentRequest !== requestId.current) return;
      const result = contracts.find((item) => Number(item.id) === Number(id));
      setContract(result ?? null);
      setNotFound(!result);
      setHistory(getContractChain(contracts, id));
      setCanRenew(Boolean(result?.can_renew));
    } catch {
      if (currentRequest === requestId.current) toast.error("Failed to fetch contract.");
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContract();
    return () => { requestId.current += 1; };
  }, [fetchContract]);
  return { contract, loading, notFound, history, canRenew, refetch: fetchContract };
}
