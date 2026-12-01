import { packages } from "../../../Database/packages";
import { features } from "../../../Database/features";
import { package_features } from "../../../Database/packageFeatures";
import { packagePricings } from "../../../Database/packagePricings";

export async function all(searchKeyword = "") {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const keyword = searchKeyword.trim().toLowerCase();
  const featureById = new Map(features.map((feature) => [feature.id, feature]));
  const packageFeaturesByPackageId = new Map();

  package_features.forEach((pivot) => {
    const feature = featureById.get(pivot.feature_id);
    if (!feature) return;

    const relatedFeatures = packageFeaturesByPackageId.get(pivot.package_id) ?? [];
    relatedFeatures.push({
      ...feature,
      pivot: {
        id: pivot.id,
        package_id: pivot.package_id,
        feature_id: pivot.feature_id,
        value: pivot.value,
      },
    });
    packageFeaturesByPackageId.set(pivot.package_id, relatedFeatures);
  });

  return packages
    .filter((pkg) => pkg.name.toLowerCase().includes(keyword))
    .map((pkg) => ({
      ...pkg,
      features: packageFeaturesByPackageId.get(pkg.id) ?? [],
    }));
}

export async function show(id) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  const pkg = packages.find((item) => item.id === Number(id));
  if (!pkg) throw new Error("Package not found.");

  const featureById = new Map(features.map((feature) => [feature.id, feature]));
  const relatedFeatures = package_features
    .filter((pivot) => pivot.package_id === pkg.id)
    .flatMap((pivot) => {
      const feature = featureById.get(pivot.feature_id);
      if (!feature) return [];

      return [{
        ...feature,
        pivot: {
          id: pivot.id,
          package_id: pivot.package_id,
          feature_id: pivot.feature_id,
          value: pivot.value,
        },
      }];
    });

  return { ...pkg, features: relatedFeatures };
}

export async function getPricings(packageId) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // Remove when call real api request.

  return packagePricings.filter((pp) => pp.package_id === packageId);
}
