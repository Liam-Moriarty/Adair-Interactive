// The current portal's 43 manager permissions, in its order (read 15 Dec 2026,
// docs/user-stories.md "Managers page"). Labels are its full names,
// word for word: the owners already know them (owner, 16 Dec 2026).

export const PERMISSION_AREAS = [
  'Managers',
  'Compliance',
  'Annual report',
  'Training',
  'Diagram and manual',
  'Facility',
  'Tenants',
  'Wardens',
  'Equipment',
  'Recent contacts',
  'Site documents',
  'Customer documents',
  'Knowledge base',
  'Reports',
] as const;

export type PermissionArea = (typeof PERMISSION_AREAS)[number];

/** What a tick allows. "view" and "view-list" are the reading ones. */
export type Verb =
  | 'view-list'
  | 'view'
  | 'view-attachment-list'
  | 'view-attachment'
  | 'add'
  | 'upload'
  | 'update'
  | 'delete'
  | 'download'
  | 'download-attachment'
  | 'generate';

const def = <K extends string>(
  key: K,
  area: PermissionArea,
  verb: Verb,
  label: string
) => ({ key, area, verb, label });

export const PERMISSIONS = [
  def('managers-view-list', 'Managers', 'view-list', 'View Manager List'),
  def('compliance-view', 'Compliance', 'view', 'View Site Compliance Snapshot'),
  def(
    'annual-report-view',
    'Annual report',
    'view',
    'View Site Annual Compliance Report'
  ),
  def(
    'annual-report-download',
    'Annual report',
    'download',
    'Download Site Annual Compliance Report'
  ),
  def('training-view', 'Training', 'view', 'View Site Training'),
  def(
    'training-view-attachment-list',
    'Training',
    'view-attachment-list',
    'View Site Training Attachment List'
  ),
  def(
    'training-view-attachment',
    'Training',
    'view-attachment',
    'View Site Training Attachment'
  ),
  def(
    'training-download-attachment',
    'Training',
    'download-attachment',
    'Download Site Training Attachment'
  ),
  def(
    'diagram-manual-view',
    'Diagram and manual',
    'view',
    'View Site Diagram And Manual'
  ),
  def(
    'diagram-manual-add',
    'Diagram and manual',
    'add',
    'Add Site Diagram And Manual'
  ),
  def(
    'diagram-manual-update',
    'Diagram and manual',
    'update',
    'Update Site Diagram And Manual'
  ),
  def('facility-view', 'Facility', 'view', 'View Site Facility'),
  def(
    'facility-update',
    'Facility',
    'update',
    'Update Site Facility Information'
  ),
  def('tenants-view', 'Tenants', 'view', 'View Site Tenants'),
  def('tenants-add', 'Tenants', 'add', 'Add Site Tenant'),
  def('tenants-update', 'Tenants', 'update', 'Update Site Tenant'),
  def('tenants-delete', 'Tenants', 'delete', 'Delete Site Tenant'),
  def('wardens-view', 'Wardens', 'view', 'View Site Wardens'),
  def('wardens-add', 'Wardens', 'add', 'Add Site Warden'),
  def('wardens-update', 'Wardens', 'update', 'Update Site Warden'),
  def('wardens-delete', 'Wardens', 'delete', 'Delete Site Warden'),
  def('equipment-view', 'Equipment', 'view', 'View Site Equipment'),
  def('equipment-update', 'Equipment', 'update', 'Update Site Equipment'),
  def('contacts-view', 'Recent contacts', 'view', 'View Site Recent Contact'),
  def('contacts-add', 'Recent contacts', 'add', 'Add Site Recent Contact'),
  def(
    'contacts-update',
    'Recent contacts',
    'update',
    'Update Site Recent Contact'
  ),
  def(
    'contacts-delete',
    'Recent contacts',
    'delete',
    'Delete Site Recent Contact'
  ),
  def(
    'site-documents-view-list',
    'Site documents',
    'view-list',
    'View Site Document List'
  ),
  def('site-documents-view', 'Site documents', 'view', 'View Site Document'),
  def(
    'site-documents-upload',
    'Site documents',
    'upload',
    'Upload Site Document'
  ),
  def(
    'site-documents-download',
    'Site documents',
    'download',
    'Download Site Document'
  ),
  def(
    'site-documents-delete',
    'Site documents',
    'delete',
    'Delete Site Document'
  ),
  def(
    'customer-documents-view-list',
    'Customer documents',
    'view-list',
    'View Customer Document List'
  ),
  def(
    'customer-documents-view',
    'Customer documents',
    'view',
    'View Customer Document'
  ),
  def(
    'customer-documents-upload',
    'Customer documents',
    'upload',
    'Upload Customer Document'
  ),
  def(
    'customer-documents-download',
    'Customer documents',
    'download',
    'Download Customer Document'
  ),
  def(
    'customer-documents-delete',
    'Customer documents',
    'delete',
    'Delete Customer Document'
  ),
  def(
    'knowledge-base-view-list',
    'Knowledge base',
    'view-list',
    'View Knowledgebase List'
  ),
  def('reports-view-list', 'Reports', 'view-list', 'View Report List'),
  def('reports-view', 'Reports', 'view', 'View Report'),
  def('reports-generate', 'Reports', 'generate', 'Generate Report'),
  def('reports-download', 'Reports', 'download', 'Download Report'),
  def('reports-delete', 'Reports', 'delete', 'Delete Report'),
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]['key'];
export type Permission = (typeof PERMISSIONS)[number];

const READING: readonly Verb[] = [
  'view-list',
  'view',
  'view-attachment-list',
  'view-attachment',
  'download',
  'download-attachment',
];

const keysWhere = (test: (p: Permission) => boolean): PermissionKey[] =>
  PERMISSIONS.filter(test).map((p) => p.key);

const viewOnly = keysWhere(
  (p) => READING.includes(p.verb) && p.key !== 'managers-view-list'
);

const EDIT_RECORDS: readonly PermissionKey[] = [
  'tenants-add',
  'tenants-update',
  'tenants-delete',
  'wardens-add',
  'wardens-update',
  'wardens-delete',
  'contacts-add',
  'contacts-update',
  'contacts-delete',
  'facility-update',
  'equipment-update',
  'diagram-manual-add',
  'diagram-manual-update',
  'site-documents-upload',
  'site-documents-delete',
];

export type PresetKey = 'view-only' | 'edit-records' | 'everything';

/** Starting points for the permission list (spec, "Presets"). Kept in form
 * order so a preset's ticks read the same way as the list. */
export const PRESETS: Record<PresetKey, PermissionKey[]> = {
  'view-only': viewOnly,
  'edit-records': keysWhere(
    (p) => viewOnly.includes(p.key) || EDIT_RECORDS.includes(p.key)
  ),
  everything: keysWhere(() => true),
};

export const PRESET_LABELS: Record<PresetKey, string> = {
  'view-only': 'View only',
  'edit-records': 'Edit site records',
  everything: 'Everything',
};
