import { Meter, type MeterTone } from "@/components/ui/Meter";
import { passwordStrength } from "../authForm";

const TONE: Record<1 | 2 | 3 | 4, MeterTone> = { 1: "legend", 2: "gold", 3: "brand", 4: "volt" };

interface PasswordMeterProps {
  password: string;
}

/** Four-cell strength meter under the sign-up password. A hint only; hidden while empty. */
export default function PasswordMeter({ password }: PasswordMeterProps) {
  const { score, label } = passwordStrength(password);
  if (score === 0) return null;
  return (
    <Meter
      label="Strength"
      value={score}
      max={4}
      segments={4}
      size="sm"
      tone={TONE[score]}
      valueText={label}
      ariaValueText={label}
      className="pt-1"
    />
  );
}
