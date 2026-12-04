import { useEffect, useState } from "react";
import {
  BiCalendar,
  BiCheckCircle,
  BiLoader,
  BiXCircle,
} from "react-icons/bi";
import { toast } from "react-toastify";
import Button from "../../../Components/Ui/Button";
import Modal from "../../../Components/Ui/Modal";
import Skeleton from "../../../Components/Ui/Skeleton";
import {
  cancelPurchaseOrder,
  getPurchaseOrderById,
  receivePurchaseOrder,
} from "../api/inventory-api";
import {
  formatCreatedTimestamp,
  formatCurrency,
  formatDashDate,
} from "../libs/utils";
import InventoryStatusBadge from "./inventory-status-badge";
import { PurchaseModalTitle } from "./purchase-modal-title";
import PurchaseProductThumb from "./purchase-product-thumb";

/**
 * Modal displaying purchase order metadata, milestone timeline, items, and status actions.
 */
export default function PurchaseOrderDetailModal({
  orderId = null,
  isOpen,
  onClose,
  onOrderUpdated,
}) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    if (!isOpen || !orderId) return;

    setConfirmingCancel(false);
    setProcessing(null);

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const record = await getPurchaseOrderById(orderId);
        if (active) setOrder(record);
      } catch (error) {
        toast.error(error?.message || "Failed to load purchase order details.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [isOpen, orderId]);

  const handleClose = () => {
    if (processing) return;
    setConfirmingCancel(false);
    onClose?.();
  };

  const handleMarkAsReceived = async () => {
    if (!order) return;
    setProcessing("receive");
    try {
      const updated = await receivePurchaseOrder(order.id);
      setOrder(updated);
      await onOrderUpdated?.(
        updated,
        `Purchase Order ${updated.po_number} marked as received!`
      );
      onClose?.();
    } catch (error) {
      toast.error(error?.message || "Failed to mark order as received.");
    } finally {
      setProcessing(null);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    setProcessing("cancel");
    try {
      const updated = await cancelPurchaseOrder(order.id);
      setOrder(updated);
      setConfirmingCancel(false);
      await onOrderUpdated?.(
        updated,
        `Purchase Order ${updated.po_number} has been cancelled.`
      );
      onClose?.();
    } catch (error) {
      toast.error(error?.message || "Failed to cancel purchase order.");
    } finally {
      setProcessing(null);
    }
  };

  if (!isOpen) return null;

  const renderFooter = () => {
    if (loading || !order) return null;

    if (order.status !== "draft") {
      return (
        <Button type="button" variant="outline" onClick={handleClose}>
          Close
        </Button>
      );
    }

    if (confirmingCancel) {
      return (
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
            Cancel this draft purchase order?
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmingCancel(false)}
              disabled={Boolean(processing)}
            >
              Keep Order
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleCancelOrder}
              disabled={Boolean(processing)}
            >
              {processing === "cancel" && <BiLoader className="animate-spin" />}
              {processing === "cancel" ? "Cancelling..." : "Confirm Cancel"}
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex w-full flex-wrap items-center justify-start gap-2.5">
        <Button
          type="button"
          variant="outline"
          onClick={() => setConfirmingCancel(true)}
          disabled={Boolean(processing)}
          className="border-rose-500/40 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
        >
          Cancel Order
        </Button>
        <Button
          type="button"
          onClick={handleMarkAsReceived}
          disabled={Boolean(processing)}
        >
          {processing === "receive" && <BiLoader className="animate-spin" />}
          {processing === "receive" ? "Receiving..." : "Mark as Received"}
        </Button>
      </div>
    );
  };

  const renderSecondMilestone = () => {
    if (order.status === "cancelled") {
      return (
        <div className="flex items-start gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <BiXCircle size={15} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400">
              ORDER CANCELLED
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {formatCreatedTimestamp(order.cancelled_at)}
            </p>
          </div>
        </div>
      );
    }

    if (order.status === "received") {
      return (
        <div className="flex items-start gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <BiCheckCircle size={15} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-foreground">
              ORDER RECEIVED
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {formatCreatedTimestamp(order.received_at)}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <BiCheckCircle size={15} />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            ORDER RECEIVED
          </p>
          <p className="text-xs text-muted-foreground">Pending Receipt</p>
        </div>
      </div>
    );
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={
        <PurchaseModalTitle
          title="Purchase Order Details"
          subtitle={
            order
              ? `Order ${order.po_number} · Review supplier details, milestones, and items.`
              : "Loading purchase order details..."
          }
        />
      }
      size="lg"
      footer={renderFooter()}
    >
      {loading || !order ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-border p-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                SUPPLIER
              </p>
              <p className="mt-1 text-sm font-bold text-foreground">
                {order.supplier_name}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                ORDER DATE
              </p>
              <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                {formatDashDate(order.order_date)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                STATUS
              </p>
              <div className="mt-1">
                <InventoryStatusBadge
                  status={order.status}
                  size="sm"
                  rounded="full"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              ORDER MILESTONE TIMELINE
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <BiCalendar size={15} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-foreground">
                    ORDER CREATED
                  </p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatCreatedTimestamp(order.created_at)}
                  </p>
                </div>
              </div>

              {renderSecondMilestone()}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-foreground">
              Order Items ({order.items.length})
            </h3>
            {order.items.map((item) => (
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
                      SKU: {item.sku} | x {item.quantity}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} {item.unit} × {formatCurrency(item.unit_cost)}
                  </p>
                  <p className="text-sm font-bold text-foreground">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/40 px-4 py-3 text-sm">
              <span className="font-medium text-muted-foreground">
                Grand Total ({order.total_quantity}{" "}
                {order.total_quantity === 1 ? "unit" : "units"})
              </span>
              <span className="text-base font-bold text-foreground tabular-nums">
                {formatCurrency(order.total_amount)}
              </span>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
