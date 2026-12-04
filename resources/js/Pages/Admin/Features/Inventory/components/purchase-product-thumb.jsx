import { BiCube } from "react-icons/bi";

/**
 * Product thumbnail or cube icon badge used across purchasing and report views.
 */
export default function PurchaseProductThumb({
  image,
  name,
  sizeClass = "size-10",
  iconSize = 20,
}) {
  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={`${sizeClass} shrink-0 rounded-lg border border-border object-cover`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary`}
    >
      <BiCube size={iconSize} />
    </span>
  );
}
