import type { Metadata } from "next";
import { StudioDashboard } from "@/components/studio/studio-dashboard";
import { allBusinesses } from "@/lib/businesses";
import { deploymentInfo } from "@/lib/deployment-info";
import type { StudioBusiness } from "@/lib/studio-management";

export const metadata: Metadata = {
  title: "Local Business Demo Studio",
  description:
    "Internal workspace for creating and reviewing local business website concepts.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function StudioPage() {
  const businesses: StudioBusiness[] = allBusinesses
    .filter((business) => business.studioVisibility === "listed")
    .map(
      ({
        slug,
        name,
        businessType,
        industryPreset,
        layoutPreset,
        theme,
        status,
        lastUpdated,
        studioVisibility,
        enabled,
        fictional,
        conceptPositioning,
        verificationStatus,
        nameStatus,
        brand,
      }) => ({
        slug,
        name,
        businessType,
        industryPreset,
        layoutPreset,
        theme,
        status,
        lastUpdated,
        studioVisibility,
        enabled,
        fictional,
        conceptPositioning,
        verificationStatus,
        nameStatus,
        palette: brand.palette,
        paletteSource: brand.paletteSource,
      }),
    );
  const studioDeploymentInfo = {
    projectName: deploymentInfo.projectName,
    environment: deploymentInfo.environment,
    currentHostname: deploymentInfo.currentHostname,
    productionUrl: deploymentInfo.productionUrl,
    productionHostname: deploymentInfo.productionHostname,
    shortCommitSha: deploymentInfo.shortCommitSha,
    buildTimestamp: deploymentInfo.buildTimestamp,
    isProduction: deploymentInfo.isProduction,
  };

  return (
    <StudioDashboard
      businesses={businesses}
      deploymentInfo={studioDeploymentInfo}
      includedDemoCount={
        allBusinesses.filter((business) => business.enabled).length
      }
    />
  );
}
