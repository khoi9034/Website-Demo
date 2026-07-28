import type { BusinessConfig } from "@/lib/business-schema";
import type {
  ActionResolver,
  PublicAction,
} from "@/components/business/public-types";

export type BusinessSectionProps = Readonly<{
  business: BusinessConfig;
  resolveAction: ActionResolver;
  actions: readonly PublicAction[];
}>;
