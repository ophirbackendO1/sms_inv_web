import { useEffect } from "react";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import useSchoolDetail from "./hooks/use-school-detail";
import { SCHOOL_INFORMATION_FIELDS } from "./libs/constants";
import DetailSkeleton from "./components/detail-skeleton";
import { displayValue } from "./libs/utils";
import Card from "../../Components/Ui/Card";
import ContractBillingSections from "./components/contract-billing-sections";
import Badge from "../../Components/Ui/Badge";
import { hasSchoolSoftwareAccess } from "../Contracts/libs/utils";

export default function View({ id }) {
  const { setBreadcrumbs } = useBreadcurmbs();
  const { school, loading, notFound } = useSchoolDetail(id);

  /**
   * Page Breadcrumb Setup
   */
  useEffect(() => {
    setBreadcrumbs([
      { label: "Schools", href: "/admin/schools" },
      ...(school ? [{ label: school.name }] : []),
    ]);

    return () => setBreadcrumbs([]);
  }, [school, setBreadcrumbs]);

  const title = school?.name ?? (notFound ? "School Not Found" : "Loading...");

  return (
    <>
      <PageHeader
        title={title}
        description={school ? "View school information." : notFound ? "The requested school could not be found." : "Loading school details..."}
      />

      <div className="mt-6 space-y-6">
        {loading ? (
          <DetailSkeleton fields={SCHOOL_INFORMATION_FIELDS} />
        ) : notFound ? (
          <Card>
            No school was found for ID {String(id ?? "—")}.
          </Card>
        ) : school ? (
          <>
            <Card title="School Information" description="Your school basic information.">
              <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 mt-6">
                {SCHOOL_INFORMATION_FIELDS.map((field) => (
                  <div key={field.key} className="min-w-0 space-y-1">
                    <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
                    <dd className="break-words text-base font-semibold text-foreground">
                      {displayValue(school[field.key])}
                    </dd>
                  </div>
                ))}
                <div className="min-w-0 space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">Software Access</dt>
                  <dd className="break-words text-base font-semibold text-foreground">
                    <Badge variant={hasSchoolSoftwareAccess(school.id) ? "success" : "secondary"} size="sm" rounded="full">
                      {hasSchoolSoftwareAccess(school.id) ? "Enabled" : "Disabled"}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </Card>
            <ContractBillingSections key={school.id} schoolId={school.id} schoolName={school.name} />
          </>
        ) : null}
      </div>
    </>
  );
}

View.layout = (page) => <AdminLayout>{page}</AdminLayout>;
