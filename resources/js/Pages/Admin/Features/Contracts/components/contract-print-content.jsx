import { packageName, schoolName } from "../libs/utils";

const CONTRACT_DETAILS = [
  {
    label: "Contract Start Date",
    key: "start_date",
  },
  {
    label: "Contract End Date",
    key: "end_date",
  },
  {
    label: "Number of Students",
    key: "number_of_student",
    format: "number",
  },
  {
    label: "Price Per Student",
    key: "price_per_student",
    format: "money",
  },
  {
    label: "Installation and Training Fee",
    key: "installation_and_trainning_fee",
    format: "money",
  },
  {
    label: "Cancellation Fee",
    key: "cancellation_fee",
    format: "money",
  },
];

const SIGNATORIES = [
  "School Representative",
  "Owner / Service Provider Representative",
];

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-US");

const formatMoney = (value) => `${formatNumber(value)} MMK`;

const calculateTotal = (contract) =>
  Number(contract.number_of_student ?? 0) *
  Number(contract.price_per_student ?? 0) +
  Number(contract.installation_and_trainning_fee ?? 0);

const getDetailValue = (contract, detail) => {
  const value = contract[detail.key];

  if (detail.format === "number") return formatNumber(value);
  if (detail.format === "money") return formatMoney(value);

  return value;
};

function ContractHeader({ contract, compact }) {
  return (
    <header
      className={`flex items-start justify-between border-b-2 border-gray-800 ${compact ? "pb-3" : "pb-5"
        }`}
    >
      <div>
        <h1
          className={`${compact ? "text-xl" : "text-2xl"
            } font-bold tracking-wide text-gray-900`}
        >
          OPHIR
        </h1>

        <p className="text-[9px] font-semibold tracking-[0.18em] text-gray-500">
          BUSINESS MANAGEMENT
        </p>

        <p className="mt-1 text-[10px] text-gray-500">
          Business Management Solutions
        </p>
      </div>

      <div className="text-right">
        <h2
          className={`${compact ? "text-xl" : "text-2xl"
            } font-bold uppercase tracking-wider`}
        >
          Service Agreement
        </h2>

        <p className="mt-1 text-xs font-semibold">
          Contract #{contract.id}
        </p>

        <p className="text-[10px] text-gray-500">
          Status:{" "}
          <span className="font-semibold uppercase text-gray-700">
            {contract.status}
          </span>
        </p>
      </div>
    </header>
  );
}

function ContractParties({ contract, compact }) {
  return (
    <section
      className={`grid grid-cols-2 ${compact ? "gap-3 py-3" : "gap-6 py-5"
        }`}
    >
      <div>
        <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
          School
        </p>

        <h3 className={`${compact ? "text-sm" : "text-base"} font-bold`}>
          {schoolName(contract.school_id)}
        </h3>
      </div>

      <div className="text-right">
        <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
          Selected Package
        </p>

        <h3 className={`${compact ? "text-sm" : "text-base"} font-bold`}>
          {packageName(contract.package_id)}
        </h3>
      </div>
    </section>
  );
}

function ContractDetails({ contract, compact }) {
  return (
    <section>
      <h3 className="mb-2 border-b border-gray-300 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-600">
        Contract Details
      </h3>

      <dl className="grid grid-cols-2 gap-x-5">
        {CONTRACT_DETAILS.map((detail) => (
          <div
            key={detail.key}
            className={`flex items-start justify-between gap-2 border-b border-gray-100 ${compact ? "py-1.5" : "py-2"
              }`}
          >
            <dt className="text-[10px] text-gray-500">
              {detail.label}
            </dt>

            <dd className="text-right text-[10px] font-semibold">
              {getDetailValue(contract, detail)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ContractTotal({ total, compact }) {
  return (
    <section
      className={`mt-3 flex items-center justify-between border-y-2 border-gray-800 bg-gray-50 ${compact ? "px-3 py-2" : "px-4 py-3"
        }`}
    >
      <div>
        <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
          Total Contract Amount
        </p>

        <p className="text-[9px] text-gray-500">
          Student fees plus installation and training
        </p>
      </div>

      <p
        className={`${compact ? "text-sm" : "text-base"
          } whitespace-nowrap font-bold`}
      >
        {formatMoney(total)}
      </p>
    </section>
  );
}

function ContractNotes({ note, compact }) {
  return (
    <section className={`mt-3 ${compact ? "min-h-8" : "min-h-12"}`}>
      <h3 className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
        Additional Notes
      </h3>

      <p className="whitespace-pre-wrap break-words text-[10px] leading-relaxed">
        {note?.trim() || "No additional notes."}
      </p>
    </section>
  );
}

function SignatureBlock({ title, compact }) {
  return (
    <div className="contract-signature-block min-w-0 border border-gray-300 rounded-xl p-4">
      <h3 className="min-h-7 text-[9px] font-bold uppercase leading-tight tracking-wide text-gray-700">
        {title}
      </h3>

      <div
        className={`contract-signature-line border-b border-gray-700 ${compact ? "mt-7" : "mt-9"
          }`}
      />

      <p className="mt-1 text-[8px] text-gray-500">Signature</p>

      <div
        className={`contract-signature-field border-b border-gray-400 ${compact ? "mt-4" : "mt-6"
          }`}
      />

      <p className="mt-1 text-[8px] text-gray-500">Name</p>

      <div
        className={`contract-signature-field border-b border-gray-400 ${compact ? "mt-4" : "mt-6"
          }`}
      />

      <p className="mt-1 text-[8px] text-gray-500">Position</p>

      <div
        className={`contract-signature-field border-b border-gray-400 ${compact ? "mt-4" : "mt-6"
          }`}
      />

      <p className="mt-1 text-[8px] text-gray-500">Date</p>
    </div>
  );
}

function ContractSignatures({ compact }) {
  return (
    <section
      className={`contract-signatures mt-5 grid grid-cols-2 ${compact ? "gap-4" : "gap-8"
        }`}
    >
      {SIGNATORIES.map((title) => (
        <SignatureBlock key={title} title={title} compact={compact} />
      ))}
    </section>
  );
}

function ContractFooter({ contractId }) {
  return (
    <footer className="mt-6 border-t border-gray-200 pt-2 text-center text-[8px] text-gray-400">
      OPHIR BUSINESS MANAGEMENT · Contract #{contractId}
    </footer>
  );
}

export default function ContractPrintContent({
  contract,
  width = 210,
  height = 297,
  paperSize = "A4",
}) {
  const compact = paperSize === "A5";
  const total = calculateTotal(contract);

  return (
    <article
      className={`contract-print-area mx-auto bg-white text-gray-800 ${compact ? "contract-print-a5" : "contract-print-a4"
        }`}
      style={{
        width: `${width}mm`,
        minHeight: `${height}mm`,
        padding: compact ? "8mm" : "12mm",
        boxSizing: "border-box",
      }}
    >
      <ContractHeader contract={contract} compact={compact} />

      <ContractParties contract={contract} compact={compact} />

      <ContractDetails contract={contract} compact={compact} />

      <ContractTotal total={total} compact={compact} />

      <ContractNotes note={contract.note} compact={compact} />

      <ContractSignatures compact={compact} />

      <ContractFooter contractId={contract.id} />
    </article>
  );
}