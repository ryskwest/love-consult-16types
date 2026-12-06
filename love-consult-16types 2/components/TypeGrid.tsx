import { TYPE_GROUPS, type TypeCode, type TypeGroupId } from "@/lib/types";

// Tailwind は動的なクラス名を拾えないため、完全な文字列で持っておく
const GROUP_STYLE: Record<TypeGroupId, { idle: string; on: string }> = {
  nf: { idle: "bg-nf", on: "bg-nf-on" },
  nt: { idle: "bg-nt", on: "bg-nt-on" },
  sj: { idle: "bg-sj", on: "bg-sj-on" },
  sp: { idle: "bg-sp", on: "bg-sp-on" },
};

type Props = {
  value: TypeCode | null;
  onChange: (type: TypeCode) => void;
  labelledBy: string;
};

export default function TypeGrid({ value, onChange, labelledBy }: Props) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="grid grid-cols-4 gap-2.5"
    >
      {TYPE_GROUPS.flatMap((group) =>
        group.types.map((type) => {
          const selected = value === type;
          const style = GROUP_STYLE[group.id];
          return (
            <button
              key={type}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(type)}
              className={[
                "h-14 rounded-2xl text-[15px] font-bold tracking-wide text-ink transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                selected
                  ? `${style.on} ring-2 ring-ink`
                  : `${style.idle} hover:brightness-95`,
              ].join(" ")}
            >
              {type}
            </button>
          );
        }),
      )}
    </div>
  );
}
