import { useEffect } from "react";
import { BiPencil, BiTrash, BiPlus } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import Button from "../../Components/Ui/Button";
import Field from "../../Components/Ui/Field";
import Input from "../../Components/Ui/Input";
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../Components/Ui/Table";
import AdminLayout from "../../Layouts/AdminLayout";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import useAddPricingForm from "./hooks/use-add-pricing-form";
import AddPricingSkeleton from "./components/add-pricing-skeleton";

export default function AddPricings({ id }) {
  const { setBreadcrumbs } = useBreadcurmbs();
  const {
    packageData,
    packageLoading,
    packageError,
    existingPricings,
    pendingPricings,
    form,
    errors,
    editingPricingId,
    saving,
    handleChange,
    addPricingRange,
    removePendingPricing,
    startEditingPricing,
    cancelEditingPricing,
    updatePricing,
    deletePricing,
    savePendingPricings,
  } = useAddPricingForm(id);

  useEffect(() => {
    setBreadcrumbs([
      { label: "Packages", href: "/admin/packages" },
      { label: packageData?.name ?? "Package", href: `/admin/packages/${id}` },
      { label: "Add Pricings" },
    ]);

    return () => setBreadcrumbs([]);
  }, [packageData?.name, setBreadcrumbs]);

  if (packageLoading) {
    return <>
      <PageHeader title="Add Package Pricings" description="Set student pricing ranges for this package." />
      <div className="mt-6"> <AddPricingSkeleton /></div>
    </>;
  }

  if (packageError || !packageData) {
    return (
      <>
        <PageHeader title="Package Not Found" description="The requested package could not be found." />
        <div className="mt-6 rounded-lg border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">{packageError || "The requested package does not exist."}</p>
        </div>
      </>
    );
  }

  const isEditing = editingPricingId !== null;

  return (
    <>
      <PageHeader
        title={packageLoading ? 'Loading...' : `Add pricings for "${packageData.name}"`}
        description="Set pricing ranges based on the number of students in this package."
      />

      <div className="mt-6 space-y-6">
        <section className="space-y-3">
          <div className="ps-2">
            <h2 className="text-lg font-semibold text-foreground">Pricings</h2>
            <p className="text-sm text-muted-foreground">Available pricings for this package.</p>
          </div>
          <Table>
            <TableHeader>
              <TableRowHeader>
                <TableHead>Minimum Students</TableHead>
                <TableHead>Maximum Students</TableHead>
                <TableHead>Price Per Student</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRowHeader>
            </TableHeader>
            <TableBody>
              {existingPricings.length > 0 ? existingPricings.map((pricing) => (
                <TableRow key={pricing.id}>
                  <TableCell>{pricing.min_student}</TableCell>
                  <TableCell>{pricing.max_student}</TableCell>
                  <TableCell>{Number(pricing.price_per_student).toLocaleString("en-US")} MMK</TableCell>
                  <TableCell>
                    <TableActionButtonGroup>
                      <TableActionButton
                        icon={BiPencil}
                        onClick={() => startEditingPricing(pricing)}
                        className="hover:bg-primary/10 hover:text-primary"
                      />
                      <TableActionButton
                        icon={BiTrash}
                        onClick={() => deletePricing(pricing)}
                        className="hover:bg-red-500/10 hover:text-red-500"
                      />
                    </TableActionButtonGroup>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-20 text-center font-semibold text-muted-foreground">
                    No pricing ranges for this package yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>

        <section id="pricing-form" className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{isEditing ? "Edit Existing Pricing" : "Add New Pricing"}</h2>
            <p className="text-sm text-muted-foreground">Student counts must be between 1 and 200.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Minimum Students" htmlFor="min_student" required error={errors.min_student}>
              <Input
                id="min_student"
                name="min_student"
                type="number"
                min="1"
                max="200"
                step="1"
                value={form.min_student}
                onChange={handleChange}
                placeholder="1–200"
                disabled={saving}
              />
            </Field>

            <Field label="Maximum Students" htmlFor="max_student" required error={errors.max_student}>
              <Input
                id="max_student"
                name="max_student"
                type="number"
                min="1"
                max="200"
                step="1"
                value={form.max_student}
                onChange={handleChange}
                placeholder="1–200"
                disabled={saving}
              />
            </Field>

            <Field label="Price Per Student" htmlFor="price_per_student" required error={errors.price_per_student}>
              <Input
                id="price_per_student"
                name="price_per_student"
                type="number"
                min="0.01"
                step="any"
                value={form.price_per_student}
                onChange={handleChange}
                placeholder="Enter price"
                disabled={saving}
              />
            </Field>
          </div>

          {errors.ranges && <p className="text-sm font-medium text-destructive">{errors.ranges}</p>}

          <div className="flex flex-wrap gap-2">
            {isEditing ? (
              <>
                <Button onClick={updatePricing} disabled={saving}>{saving ? "Updating..." : "Update Pricing"}</Button>
                <Button variant="secondary" onClick={cancelEditingPricing} disabled={saving}>Cancel Edit</Button>
              </>
            ) : (
              <Button icon={BiPlus} onClick={addPricingRange} disabled={saving}>Add Range</Button>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <div className="ps-2">
            <h2 className="text-lg font-semibold text-foreground">Confirm & Save Pricings</h2>
            <p className="text-sm text-muted-foreground">Check and save pricings for this package.</p>
          </div>
          <Table>
            <TableHeader>
              <TableRowHeader>
                <TableHead>Minimum Students</TableHead>
                <TableHead>Maximum Students</TableHead>
                <TableHead>Price Per Student</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRowHeader>
            </TableHeader>
            <TableBody>
              {pendingPricings.length > 0 ? pendingPricings.map((pricing) => (
                <TableRow key={pricing.draft_id}>
                  <TableCell>{pricing.min_student}</TableCell>
                  <TableCell>{pricing.max_student}</TableCell>
                  <TableCell>{Number(pricing.price_per_student).toLocaleString("en-US")} MMK</TableCell>
                  <TableCell>
                    <TableActionButton
                      icon={BiTrash}
                      onClick={() => removePendingPricing(pricing.draft_id)}
                      className="hover:bg-red-500/10 hover:text-red-500"
                    />
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-20 text-center font-semibold text-muted-foreground">
                    No pending pricing ranges.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <div className="flex justify-end">
            <Button onClick={savePendingPricings} disabled={saving || pendingPricings.length === 0}>
              {saving ? "Saving..." : "Save Pricings"}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

AddPricings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
