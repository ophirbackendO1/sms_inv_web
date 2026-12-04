import { BiFile } from "react-icons/bi";

/**
 * Shared modal title block for Purchase Order creation and detail views.
 */
export function PurchaseModalTitle({ title, subtitle }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
        <BiFile size={20} />
      </span>
      <span>
        <span className="block text-lg font-bold leading-snug text-foreground">
          {title}
        </span>
        {subtitle && (
          <span className="block text-xs font-normal text-muted-foreground">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
