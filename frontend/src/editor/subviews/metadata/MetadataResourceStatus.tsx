import type { MetadataResourceMode } from "./metadataResource";

interface MetadataResourceStatusProps {
  readonly hasMetaResource: boolean;
  readonly hasLevelInfo: boolean;
  readonly hasEditableRuntimeRules: boolean;
  readonly resourceMode: MetadataResourceMode;
}

function MetadataIdentityStatus({ hasMetaResource, hasLevelInfo, hasEditableRuntimeRules }: Omit<MetadataResourceStatusProps, "resourceMode">) {
  if (hasMetaResource) {
    return (
      <p className="text-xs text-emerald-300">
        `Meta` resource present; it will be written as an embedded
        resource fork or a companion `.Meta.rsrc` file for this game.
      </p>
    );
  }
  if (hasLevelInfo && hasEditableRuntimeRules) {
    return (
      <p className="text-xs text-emerald-300">
        Source identity resolved. Edit a property to create the `Meta`
        resource for this level.
      </p>
    );
  }
  if (hasLevelInfo) {
    return (
      <p className="text-xs text-slate-400">
        Source identity resolved. This game has no editable metadata
        settings; the rows above are audit context.
      </p>
    );
  }
  return (
    <p className="text-xs text-amber-300">
      The current level identity is not matched to the known game table;
      resource-specific validation is unavailable.
    </p>
  );
}

export function MetadataResourceStatus({ resourceMode, ...identityStatus }: MetadataResourceStatusProps) {
  return (
    <section className="order-2 space-y-1">
      <MetadataIdentityStatus {...identityStatus} />
      <p className="text-xs text-slate-400">
        Resource destination: {resourceMode === "embedded" ? "embedded in the level resource fork" : "separate companion .Meta.rsrc file"}.
      </p>
    </section>
  );
}
