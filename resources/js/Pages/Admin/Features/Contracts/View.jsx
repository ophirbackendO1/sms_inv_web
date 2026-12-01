import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import { BiRefresh } from "react-icons/bi";

import AdminLayout from "../../Layouts/AdminLayout";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
import Badge from "../../Components/Ui/Badge";

import useContractDetail from "./hooks/use-contract-detail";
import RenewContractModal from "./components/renew-contract-modal";
import ContractStatusBadge from "./components/contract-status-badge";

import { CONTRACT_INFORMATION_FIELDS } from "./libs/constants";
import { displayValue, packageName, schoolName } from "./libs/utils";
import { formatDate } from "../../lib/utils";
import DetailSkeleton from "./components/detail-skeleton";

const CONTRACT_ACTIONS = [
  {
    key: "price_per_student",
    isCurrency: true,
  },
  {
    key: "installation_and_trainning_fee",
    isCurrency: true,
  },
  {
    key: "cancellation_fee",
    isCurrency: true,
  },
];

function formatContractValue(key, value) {
  if (key === "package_id") return packageName(value);
  if (key === "school_id") return schoolName(value);

  const isCurrency = CONTRACT_ACTIONS.some(
    (item) => item.key === key && item.isCurrency
  );

  if (isCurrency && value !== undefined) {
    return `${Number(value).toLocaleString("en-US")} MMK`;
  }

  return displayValue(value);
}

function getTotalAmount(contract) {
  return (
    Number(contract.number_of_student ?? 0) *
    Number(contract.price_per_student ?? 0) +
    Number(contract.installation_and_trainning_fee ?? 0)
  );
}

function ContractInformation({ contract }) {
  return (
    <Card
      title="Contract Information"
      description="Agreement details for this school."
    >
      <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {CONTRACT_INFORMATION_FIELDS.map((field) => (
          <div key={field.key} className="min-w-0 space-y-1">
            <dt className="text-xs font-medium text-muted-foreground">
              {field.label}
            </dt>

            <dd className="break-words text-base font-semibold text-foreground">
              {field.key === "status" ? (
                <ContractStatusBadge status={contract[field.key]} />
              ) : (
                formatContractValue(field.key, contract[field.key])
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function HistoryItem({ contract, role, isCurrent }) {
  const totalAmount = getTotalAmount(contract);

  const details = [
    {
      label: "Start Date",
      value: formatDate(contract.start_date),
    },
    {
      label: "End Date",
      value: formatDate(contract.end_date),
    },
    {
      label: "Number of Students",
      value: Number(contract.number_of_student ?? 0).toLocaleString("en-US"),
    },
    {
      label: "Price Per Student",
      value: `${Number(contract.price_per_student ?? 0).toLocaleString("en-US")} MMK`,
    },
    {
      label: "Total Contract Amount",
      value: `${totalAmount.toLocaleString("en-US")} MMK`,
    },
  ];

  return (
    <Link
      href={`/admin/contracts/${contract.id}`}
      aria-current={isCurrent ? "page" : undefined}
      className={`
        block rounded-lg border p-4 transition-colors
        hover:border-primary/50 hover:bg-muted/30
        ${isCurrent
          ? "border-primary bg-primary/5 ring-1 ring-primary/20"
          : "border-border"
        }
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            {role}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Contract #{contract.id}
            </h3>

            {isCurrent && (
              <Badge variant="primary" size="sm" rounded="full">
                Current
              </Badge>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <ContractStatusBadge status={contract.status} />
        </div>
      </div>

      {/* Contract Details */}
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        {details.map((detail) => (
          <div key={detail.label} className="min-w-0 space-y-1">
            <dt className="text-xs text-muted-foreground">
              {detail.label}
            </dt>

            <dd className="break-words text-sm font-medium text-foreground">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}

function ContractHistory({ history, currentHistoryIndex, currentId }) {
  return (
    <Card
      title="Contract History"
      description="Original, previous, current, and subsequent renewed contracts."
    >
      {history.length <= 1 ? (
        <div className="p-4  text-muted-foreground text-center text-sm mt-4">No History Yet.</div>
      ) :
        <div className="mt-5 space-y-3">
          {history.map((item, index) => {
            const isCurrent = Number(item.id) === Number(currentId);

            const role =
              index === 0
                ? "Original Contract"
                : isCurrent
                  ? "Current Contract"
                  : index < currentHistoryIndex
                    ? "Previous Contract"
                    : "Subsequent Renewed Contract";

            return (
              <HistoryItem
                key={item.id}
                contract={item}
                role={role}
                isCurrent={isCurrent}
              />
            );
          })}
        </div>
      }
    </Card>
  );
}

function ContractActions({ canRenew, onRenew }) {
  return (
    <div className="mt-4 flex justify-end gap-3">
      {canRenew && (
        <Button icon={BiRefresh} onClick={onRenew}>
          Renew Contract
        </Button>
      )}
    </div>
  );
}

export default function View({ id }) {
  const { setBreadcrumbs } = useBreadcurmbs();

  const {
    contract,
    loading,
    notFound,
    history,
    canRenew,
    refetch,
  } = useContractDetail(id);

  const [showRenewModal, setShowRenewModal] = useState(false);

  useEffect(() => {
    setBreadcrumbs([
      { label: "Contracts", href: "/admin/contracts" },
      ...(contract ? [{ label: `Contract #${contract.id}` }] : []),
    ]);

    return () => setBreadcrumbs([]);
  }, [contract, setBreadcrumbs]);

  const title = contract
    ? `Contract #${contract.id}`
    : notFound
      ? "Contract Not Found"
      : "Loading...";

  const currentHistoryIndex = history.findIndex(
    (item) => Number(item.id) === Number(contract?.id)
  );

  return (
    <>
      {/* Page Header */}
      <header className="px-2 rounded-lg flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{contract
            ? "View contract information."
            : notFound
              ? "The requested contract could not be found."
              : "Loading contract details..."}</p>
        </div>
        {contract && (
          <ContractActions
            contract={contract}
            canRenew={canRenew}
            onRenew={() => setShowRenewModal(true)}
          />
        )}
      </header>


      <div className="mt-6 space-y-5">
        {loading ? (
          <DetailSkeleton />
        ) : notFound ? (
          <Card>
            No contract was found for ID {String(id ?? "—")}.
          </Card>
        ) : contract ? (
          <>
            <ContractInformation contract={contract} />

            <ContractHistory
              history={history}
              currentHistoryIndex={currentHistoryIndex}
              currentId={contract.id}
            />
          </>
        ) : null}
      </div>

      {contract && showRenewModal && (
        <RenewContractModal
          contractId={contract.id}
          isOpen
          onClose={() => setShowRenewModal(false)}
          onSuccess={refetch}
        />
      )}
    </>
  );
}

View.layout = (page) => <AdminLayout>{page}</AdminLayout>;
