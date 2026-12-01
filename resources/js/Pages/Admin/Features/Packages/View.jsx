import { useEffect } from "react";
import { BiDollarCircle } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import Button from "../../Components/Ui/Button";
import AdminLayout from "../../Layouts/AdminLayout";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import { router } from "@inertiajs/react";
import usePackageDetail from "./hooks/use-package-detail";
import DetailSkeleton from "./components/detail-skeleton";
import PackageFeaturesTable from "./components/package-feature-table";
import PackagePricingTable from "./components/package-pricing-table";

export default function View({ id }) {
  const { setBreadcrumbs } = useBreadcurmbs();

  const {
    pkg,
    pricings,
    loading,
    notFound
  } = usePackageDetail(id)

  useEffect(() => {
    setBreadcrumbs([
      { label: "Packages", href: "/admin/packages" },
      { label: "Package Details" },
    ]);

    return () => setBreadcrumbs([]);
  }, [setBreadcrumbs]);

  const title = loading ? 'Loading...' : `${pkg?.name}'s Detail` ?? "Unknown package's detail."

  return (
    <>
      <PageHeader title={title} description="View package information and included features." />

      <div className="mt-6 space-y-8">
        {loading ? (
          <DetailSkeleton />
        ) : notFound ?
          <div>
            Not Fond
          </div>
          : pkg ? (
            <>
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="ps-2">
                    <h2 className="text-lg font-semibold text-primary">Pricing</h2>
                    <p className="text-sm text-muted-foreground">Student pricing ranges for this package.</p>
                  </div>
                  <Button icon={BiDollarCircle} onClick={() => router.visit(`/admin/packages/${pkg.id}/add-pricings`)}>Manage Pricing</Button>
                </div>
                <PackagePricingTable pricings={pricings} />
              </section>

              <section className="space-y-3">
                <div className="ps-2">
                  <h2 className="text-lg font-semibold text-primary">Features</h2>
                  <p className="text-sm text-muted-foreground">Available features for this package.</p>
                </div>
                <PackageFeaturesTable features={pkg.features} />
              </section>


            </>
          ) : null}
      </div>

    </>
  );
}

View.layout = (page) => <AdminLayout>{page}</AdminLayout>;
