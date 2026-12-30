import { Dumbbell } from "lucide-react";

export function BrandMark({ logo }: { logo?: string }) {
  return (
    <span className={`brand-mark${logo ? " has-logo" : ""}`}>
      {logo ? <img src={logo} alt="" /> : <Dumbbell size={20} />}
    </span>
  );
}
