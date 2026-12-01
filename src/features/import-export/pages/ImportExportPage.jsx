import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { filterCustomersList } from '@/features/customers/hooks/useCustomers'
import {
  parseSpreadsheetFile,
  validateCustomerImportRows,
  validateProductImportRows,
} from '@/features/import-export/services/importParser'
import { filterOrdersList } from '@/features/orders/hooks/useOrders'
import { filterProductsList } from '@/features/products/hooks/useProducts'
import { computeCustomerStats, computeDashboardMetrics } from '@/services/analyticsService'
import {
  exportOrdersPdfReport,
  exportRowsToCsv,
  exportRowsToXlsx,
  exportSalesPdfReport,
  mapCustomersForExport,
  mapOrdersForExport,
  mapProductsForExport,
} from '@/services/exportService'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'

export default function ImportExportPage() {
  const { t } = useTranslation()
  const currency = useSettingsStore((s) => s.currency)
  const adminName = useSettingsStore((s) => s.profile.name)

  const products = useDataStore((s) => s.products)
  const customers = useDataStore((s) => s.customers)
  const orders = useDataStore((s) => s.orders)
  const categories = useDataStore((s) => s.categories)
  const filters = useDataStore((s) => s.filters)
  const importProducts = useDataStore((s) => s.importProducts)
  const importCustomers = useDataStore((s) => s.importCustomers)

  // Import state
  const [importTarget, setImportTarget] = useState('products')
  const [duplicatePolicy, setDuplicatePolicy] = useState('skip')
  const [parsedPreview, setParsedPreview] = useState(null)
  const [importResult, setImportResult] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Export state
  const [applyActiveFilters, setApplyActiveFilters] = useState(true)

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (!file) return
      setImportResult(null)
      try {
        const rawRows = await parseSpreadsheetFile(file)
        if (!rawRows || rawRows.length === 0) {
          toast.error(t('dataTools.toasts.emptyFile'))
          return
        }
        const validated =
          importTarget === 'products'
            ? validateProductImportRows(rawRows, products)
            : validateCustomerImportRows(rawRows, customers)

        setParsedPreview({
          fileName: file.name,
          target: importTarget,
          rows: validated,
        })
      } catch {
        toast.error(t('dataTools.toasts.parseError'))
      }
    },
    [importTarget, products, customers, t]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
  })

  const previewSummary = useMemo(() => {
    if (!parsedPreview) return null
    const rows = parsedPreview.rows
    const valid = rows.filter((r) => r.validationStatus === 'valid').length
    const duplicate = rows.filter((r) => r.validationStatus === 'duplicate').length
    const invalid = rows.filter((r) => r.validationStatus === 'invalid').length
    const applicable = duplicatePolicy === 'overwrite' ? valid + duplicate : valid
    return { total: rows.length, valid, duplicate, invalid, applicable }
  }, [parsedPreview, duplicatePolicy])

  const handleConfirmImport = () => {
    if (!parsedPreview) return
    const recordsToApply = parsedPreview.rows
      .filter((r) => r.validationStatus === 'valid' || r.validationStatus === 'duplicate')
      .map((r) => r.normalized)

    const invalidCount = parsedPreview.rows.filter(
      (r) => r.validationStatus === 'invalid'
    ).length

    const counts =
      parsedPreview.target === 'products'
        ? importProducts(recordsToApply, duplicatePolicy)
        : importCustomers(recordsToApply, duplicatePolicy)

    setImportResult({
      ...counts,
      invalid: invalidCount,
    })
    setConfirmOpen(false)
    setParsedPreview(null)
    toast.success(t('dataTools.toasts.importSuccess', counts))
  }

  const handleDownloadTemplate = () => {
    if (importTarget === 'products') {
      const sample = [
        {
          name: 'Studio Monitor Stand',
          sku: 'OFFC-7001',
          category: 'Books & Office',
          price: 64.99,
          stock: 25,
          reorderLevel: 8,
          status: 'active',
          description: 'Clamp-mounted ergonomic monitor arm',
        },
        {
          name: 'AeroSound ANC Wireless Headphones',
          sku: 'ELEC-1001',
          category: 'Electronics',
          price: 149.99,
          stock: 50,
          reorderLevel: 12,
          status: 'active',
          description: 'Duplicate SKU test row',
        },
      ]
      const filename = exportRowsToCsv(sample, 'shopsphere-products-template')
      toast.success(t('dataTools.toasts.exportSuccess', { filename }))
    } else {
      const sample = [
        {
          name: 'Zara Malik',
          email: 'zara.malik@example.test',
          phone: '+92 300 5550199',
          city: 'Lahore',
          country: 'Pakistan',
          status: 'active',
        },
      ]
      const filename = exportRowsToCsv(sample, 'shopsphere-customers-template')
      toast.success(t('dataTools.toasts.exportSuccess', { filename }))
    }
  }

  // Export datasets respecting optional active filters
  const exportProductsData = useMemo(
    () => (applyActiveFilters ? filterProductsList(products, filters.products) : products),
    [applyActiveFilters, products, filters.products]
  )

  const exportCustomersData = useMemo(
    () => (applyActiveFilters ? filterCustomersList(customers, filters.customers) : customers),
    [applyActiveFilters, customers, filters.customers]
  )

  const exportOrdersData = useMemo(
    () =>
      applyActiveFilters ? filterOrdersList(orders, customers, filters.orders) : orders,
    [applyActiveFilters, orders, customers, filters.orders]
  )

  const customerStats = useMemo(
    () => computeCustomerStats(customers, orders),
    [customers, orders]
  )

  const analyticsMetrics = useMemo(
    () =>
      computeDashboardMetrics({
        orders: exportOrdersData,
        products,
        customers,
        categories,
        dateRange: 'all',
        granularity: 'monthly',
      }),
    [exportOrdersData, products, customers, categories]
  )

  return (
    <div className="space-y-6">
      <PageHeader title={t('dataTools.title')} description={t('dataTools.description')} />

      <Tabs defaultValue="import" className="space-y-4">
        <TabsList>
          <TabsTrigger value="import" className="gap-2">
            <Upload className="h-4 w-4" />
            <span>{t('dataTools.importSection')}</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="gap-2">
            <Download className="h-4 w-4" />
            <span>{t('dataTools.exportSection')}</span>
          </TabsTrigger>
        </TabsList>

        {/* IMPORT TAB */}
        <TabsContent value="import" className="space-y-5">
          <Card>
            <CardContent className="p-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{t('dataTools.importSection')}</Label>
                  <Select
                    value={importTarget}
                    onValueChange={(val) => {
                      setImportTarget(val)
                      setParsedPreview(null)
                      setImportResult(null)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="products">
                        {t('dataTools.importTarget.products')}
                      </SelectItem>
                      <SelectItem value="customers">
                        {t('dataTools.importTarget.customers')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>{t('dataTools.duplicatePolicy.label')}</Label>
                  <Select value={duplicatePolicy} onValueChange={setDuplicatePolicy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skip">{t('dataTools.duplicatePolicy.skip')}</SelectItem>
                      <SelectItem value="overwrite">
                        {t('dataTools.duplicatePolicy.overwrite')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
                  isDragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-secondary/25 hover:border-primary/50 hover:bg-secondary/40'
                }`}
              >
                <input {...getInputProps()} />
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FileSpreadsheet className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {t('dataTools.dropzone.title')}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('dataTools.dropzone.subtitle')}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {t('dataTools.dropzone.accepted')}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
                <span>
                  {importTarget === 'products'
                    ? t('dataTools.dropzone.expectedColumnsProducts')
                    : t('dataTools.dropzone.expectedColumnsCustomers')}
                </span>
                <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
                  <Download className="h-3.5 w-3.5" />
                  <span>{t('dataTools.dropzone.downloadTemplate')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Import Result Summary */}
          {importResult ? (
            <Card className="border-emerald-200 dark:border-emerald-900/60">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{t('dataTools.results.title')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg bg-secondary/50 p-3">
                  <p className="text-xs text-muted-foreground">{t('dataTools.results.imported')}</p>
                  <p className="text-lg font-bold">{importResult.imported}</p>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <p className="text-xs text-muted-foreground">{t('dataTools.results.updated')}</p>
                  <p className="text-lg font-bold">{importResult.updated}</p>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <p className="text-xs text-muted-foreground">{t('dataTools.results.skipped')}</p>
                  <p className="text-lg font-bold">{importResult.skipped}</p>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <p className="text-xs text-muted-foreground">{t('dataTools.results.invalid')}</p>
                  <p className="text-lg font-bold text-destructive">{importResult.invalid}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* Validation Preview */}
          {parsedPreview && previewSummary ? (
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-3">
                <div>
                  <CardTitle className="text-base">
                    {t('dataTools.preview.fileLabel')}: {parsedPreview.fileName}
                  </CardTitle>
                  <CardDescription className="mt-1 flex flex-wrap gap-3 text-xs">
                    <span>
                      {t('dataTools.preview.totalRows')}: <strong>{previewSummary.total}</strong>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {t('dataTools.preview.validRows')}: <strong>{previewSummary.valid}</strong>
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">
                      {t('dataTools.preview.duplicateRows')}:{' '}
                      <strong>{previewSummary.duplicate}</strong>
                    </span>
                    <span className="text-destructive">
                      {t('dataTools.preview.invalidRows')}:{' '}
                      <strong>{previewSummary.invalid}</strong>
                    </span>
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setParsedPreview(null)}
                  >
                    <X className="h-4 w-4" />
                    <span>{t('dataTools.preview.clearFile')}</span>
                  </Button>
                  <Button
                    size="sm"
                    disabled={previewSummary.applicable === 0}
                    onClick={() => setConfirmOpen(true)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {t('dataTools.preview.confirmImport', {
                        count: previewSummary.applicable,
                      })}
                    </span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>{t('dataTools.preview.rowNumber')}</TableHead>
                      <TableHead>{t('dataTools.preview.validationStatus')}</TableHead>
                      <TableHead>
                        {parsedPreview.target === 'products'
                          ? t('products.columns.product')
                          : t('customers.columns.customer')}
                      </TableHead>
                      <TableHead>
                        {parsedPreview.target === 'products'
                          ? t('products.columns.sku')
                          : t('customers.columns.contact')}
                      </TableHead>
                      <TableHead>{t('dataTools.preview.errors')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedPreview.rows.slice(0, 50).map((row) => (
                      <TableRow key={row.rowNumber}>
                        <TableCell className="font-mono text-xs">{row.rowNumber}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              row.validationStatus === 'valid'
                                ? 'success'
                                : row.validationStatus === 'duplicate'
                                  ? 'warning'
                                  : 'destructive'
                            }
                          >
                            {t(`dataTools.preview.${row.validationStatus}`)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {row.normalized.name || '—'}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {parsedPreview.target === 'products'
                            ? row.normalized.sku || '—'
                            : row.normalized.email || '—'}
                        </TableCell>
                        <TableCell className="text-xs text-destructive">
                          {row.errors.length > 0 ? (
                            <span className="inline-flex items-center gap-1">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              {row.errors.join('; ')}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        {/* EXPORT TAB */}
        <TabsContent value="export" className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
            <Label htmlFor="apply-filters-switch" className="text-sm font-medium cursor-pointer">
              {t('dataTools.export.useActiveFilters')}
            </Label>
            <Switch
              id="apply-filters-switch"
              checked={applyActiveFilters}
              onCheckedChange={setApplyActiveFilters}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Products export */}
            <Card>
              <CardHeader>
                <CardTitle>{t('dataTools.export.productsTitle')}</CardTitle>
                <CardDescription>
                  {t('dataTools.export.productsDesc', { count: exportProductsData.length })}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const filename = exportRowsToCsv(
                      mapProductsForExport(exportProductsData),
                      'shopsphere-products'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>{t('dataTools.export.csvBtn')}</span>
                </Button>
                <Button
                  onClick={() => {
                    const filename = exportRowsToXlsx(
                      mapProductsForExport(exportProductsData),
                      'Products',
                      'shopsphere-products'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>{t('dataTools.export.xlsxBtn')}</span>
                </Button>
              </CardContent>
            </Card>

            {/* Customers export */}
            <Card>
              <CardHeader>
                <CardTitle>{t('dataTools.export.customersTitle')}</CardTitle>
                <CardDescription>
                  {t('dataTools.export.customersDesc', { count: exportCustomersData.length })}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const filename = exportRowsToCsv(
                      mapCustomersForExport(exportCustomersData, customerStats),
                      'shopsphere-customers'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>{t('dataTools.export.csvBtn')}</span>
                </Button>
                <Button
                  onClick={() => {
                    const filename = exportRowsToXlsx(
                      mapCustomersForExport(exportCustomersData, customerStats),
                      'Customers',
                      'shopsphere-customers'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>{t('dataTools.export.xlsxBtn')}</span>
                </Button>
              </CardContent>
            </Card>

            {/* Orders export */}
            <Card>
              <CardHeader>
                <CardTitle>{t('dataTools.export.ordersTitle')}</CardTitle>
                <CardDescription>
                  {t('dataTools.export.ordersDesc', { count: exportOrdersData.length })}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const filename = exportRowsToCsv(
                      mapOrdersForExport(exportOrdersData, customers),
                      'shopsphere-orders'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <Download className="h-4 w-4" />
                  <span>{t('dataTools.export.csvBtn')}</span>
                </Button>
                <Button
                  onClick={() => {
                    const filename = exportRowsToXlsx(
                      mapOrdersForExport(exportOrdersData, customers),
                      'Orders',
                      'shopsphere-orders'
                    )
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>{t('dataTools.export.xlsxBtn')}</span>
                </Button>
              </CardContent>
            </Card>

            {/* PDF reports */}
            <Card>
              <CardHeader>
                <CardTitle>{t('dataTools.export.reportsTitle')}</CardTitle>
                <CardDescription>{t('dataTools.export.reportsDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const filename = exportSalesPdfReport({
                      metrics: analyticsMetrics,
                      currency,
                      dateRange: 'all',
                      adminName,
                    })
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <FileText className="h-4 w-4" />
                  <span>{t('dataTools.export.salesPdfBtn')}</span>
                </Button>
                <Button
                  onClick={() => {
                    const filename = exportOrdersPdfReport({
                      orders: exportOrdersData,
                      customers,
                      currency,
                      adminName,
                    })
                    toast.success(t('dataTools.toasts.exportSuccess', { filename }))
                  }}
                >
                  <FileText className="h-4 w-4" />
                  <span>{t('dataTools.export.ordersPdfBtn')}</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="default"
        title={t('dataTools.preview.confirmImport', {
          count: previewSummary?.applicable || 0,
        })}
        description={`${parsedPreview?.fileName || ''} (${duplicatePolicy})`}
        onConfirm={handleConfirmImport}
      />
    </div>
  )
}
