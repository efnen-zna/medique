export const formatFee = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    paise / 100,
  );
export function FeeField({ fee }: { fee?: number }) {
  return (
    <label>
      OP fee (₹)
      <input
        name="fee"
        type="number"
        step="0.01"
        min="0"
        max="21474836.47"
        inputMode="decimal"
        defaultValue={fee === undefined ? "" : (fee / 100).toFixed(2)}
        required
      />
    </label>
  );
}
