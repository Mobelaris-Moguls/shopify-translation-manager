import { SkeletonBodyText } from "@shopify/polaris";

export function SiteSectionSkeleton() {
  return (
    <div style={{ padding: "12px 16px" }}>
      <SkeletonBodyText lines={4} />
    </div>
  );
}
