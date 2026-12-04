import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "../../../Components/Ui/Button";
import Modal from "../../../Components/Ui/Modal";
import Skeleton from "../../../Components/Ui/Skeleton";
import { getStockAdjustmentById } from "../api/inventory-api";
import {
  formatCurrency,
  formatDashDate,
  formatSignedDifference,
} from "../libs/utils";
import InventoryStatusBadge from "./inventory-status-badge";
import { PurchaseModalTitle } from "./purchase-modal-title";
import PurchaseProductThumb from "./purchase-product-thumb";

/**
 * Modal displaying stock adjustment metadata, reason, notes, and adjusted line items.
 */
export default function StockAdjustmentDetailModal({
  adjustmentId = null,
  isOpen,
  onClose,
}) {
  const [adjustment, setAdjustment] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !adjustmentId) return;

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const record = await getStockAdjustmentById(adjustmentId);
        if (active) setAdjustment(record);
      } catch (error) {
        toast.error(
          error?.message || "Failed to load stock adjustment details."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [isOpen, adjustmentId]);

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={
        <PurchaseModalTitle
          title="Stock Adjustment Details"
          subtitle={
            adjustment
              ? `Adjustment Number: ${adjustment.adjustment_number}`
              : "Loading stock adjustment details..."
          }
        />
      }
      size="lg"
      footer={
        !loading && adjustment ? (
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        ) : null
      }
    >
      {loading || !adjustment ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-border p-4 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                ADJUSTMENT DATE
              </p>
              <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                {formatDashDate(adjustment.adjustment_date)}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                REASON
              </p>
              <p className="mt-1 text-sm font-bold uppercase text-foreground">
                {adjustment.reason_label}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                STATUS
              </p>
              <div className="mt-1">
                <InventoryStatusBadge
                  status={adjustment.status}
                  size="sm"
                  rounded="full"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                NOTES
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground break-words">
                {adjustment.notes || "-"}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-foreground">
              Adjusted Items ({adjustment.items.length})
            </h3>
            {adjustment.items.map((item) => (
              <div
                key={`${item.product_id}-${item.unit}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PurchaseProductThumb
                    image={item.product_image}
                    name={item.product_name}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      {item.product_name}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      SKU: {item.sku} | {item.unit}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-6 tabular-nums">
                  <span
                    className={`text-sm font-semibold ${
                      item.difference > 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : item.difference < 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-foreground"
                    }`}
                  >
                    Dif: {formatSignedDifference(item.difference)}
                  </span>

                  <div className="text-right">
                    <p className="text-[11px] text-muted-foreground">
                      Unit Cost
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      {formatCurrency(item.unit_cost)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
