import { formatPrice } from "@/lib/format";

export const Price = ({ value }: { value: number | null }) => (value ? <span className="tabular-nums">{formatPrice(value)}</span> : <span>Price on request</span>);
