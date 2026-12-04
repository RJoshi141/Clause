import {
  BookOpen,
  Building2,
  Camera,
  Compass,
  Dog,
  DoorOpen,
  Droplets,
  FileSearch,
  Gavel,
  LifeBuoy,
  ListChecks,
  Mail,
  MapPin,
  MessageCircleQuestion,
  Megaphone,
  PiggyBank,
  Scale,
  Search,
  ShieldAlert,
  TrendingUp,
  Volume2,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { IssueId } from "@/lib/types";

export const ISSUE_ICON: Record<IssueId, LucideIcon> = {
  conditions: Wrench,
  mold: Droplets,
  deposit: PiggyBank,
  eviction: DoorOpen,
  "cant-pay": Wallet,
  harassment: ShieldAlert,
  noise: Volume2,
  esa: Dog,
  "rent-increase": TrendingUp,
  landlord: Search,
  "not-sure": Compass,
};

export const SECTION_ICON = {
  rights: Scale,
  lease: FileSearch,
  building: Building2,
  plan: ListChecks,
  help: LifeBuoy,
  asked: MessageCircleQuestion,
  first: Zap,
  file: Megaphone,
  letter: Mail,
  court: Gavel,
  lookup: Search,
  photos: Camera,
  sources: BookOpen,
  place: MapPin,
} satisfies Record<string, LucideIcon>;

/** A header with a small icon tile in front of it. */
export function IconHeading({
  icon: Icon,
  children,
  as: Tag = "h3",
  className = "",
  id,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  as?: "h2" | "h3";
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={`flex items-center gap-3 ${className}`}>
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-pen-soft text-pen">
        <Icon className="size-[18px]" strokeWidth={1.9} />
      </span>
      <span>{children}</span>
    </Tag>
  );
}
