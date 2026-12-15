// The current portal's 43 manager permissions, in its order (read 15 Dec 2026,
// docs/user-stories.md "Managers page"). Labels are shortened within an area.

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
  def('managers-view-list', 'Managers', 'view-list', 'View list'),
  def('compliance-view', 'Compliance', 'view', 'View snapshot'),
  def('annual-report-view', 'Annual report', 'view', 'View'),
  def('annual-report-download', 'Annual report', 'download', 'Download'),
  def('training-view', 'Training', 'view', 'View'),
  def(
    'training-view-attachment-list',
    'Training',
    'view-attachment-list',
    'View attachment list'
  ),
  def(
    'training-view-attachment',
    'Training',
    'view-attachment',
    'View attachment'
  ),
  def(
    'training-download-attachment',
    'Training',
    'download-attachment',
    'Download attachment'
  ),
  def('diagram-manual-view', 'Diagram and manual', 'view', 'View'),
  def('diagram-manual-add', 'Diagram and manual', 'add', 'Add'),
  def('diagram-manual-update', 'Diagram and manual', 'update', 'Update'),
  def('facility-view', 'Facility', 'view', 'View'),
  def('facility-update', 'Facility', 'update', 'Update'),
  def('tenants-view', 'Tenants', 'view', 'View'),
  def('tenants-add', 'Tenants', 'add', 'Add'),
  def('tenants-update', 'Tenants', 'update', 'Update'),
  def('tenants-delete', 'Tenants', 'delete', 'Delete'),
  def('wardens-view', 'Wardens', 'view', 'View'),
  def('wardens-add', 'Wardens', 'add', 'Add'),
  def('wardens-update', 'Wardens', 'update', 'Update'),
  def('wardens-delete', 'Wardens', 'delete', 'Delete'),
  def('equipment-view', 'Equipment', 'view', 'View'),
  def('equipment-update', 'Equipment', 'update', 'Update'),
  def('contacts-view', 'Recent contacts', 'view', 'View'),
  def('contacts-add', 'Recent contacts', 'add', 'Add'),
  def('contacts-update', 'Recent contacts', 'update', 'Update'),
  def('contacts-delete', 'Recent contacts', 'delete', 'Delete'),
  def('site-documents-view-list', 'Site documents', 'view-list', 'View list'),
  def('site-documents-view', 'Site documents', 'view', 'View'),
  def('site-documents-upload', 'Site documents', 'upload', 'Upload'),
  def('site-documents-download', 'Site documents', 'download', 'Download'),
  def('site-documents-delete', 'Site documents', 'delete', 'Delete'),
  def(
    'customer-documents-view-list',
    'Customer documents',
    'view-list',
    'View list'
  ),
  def('customer-documents-view', 'Customer documents', 'view', 'View'),
  def('customer-documents-upload', 'Customer documents', 'upload', 'Upload'),
  def(
    'customer-documents-download',
    'Customer documents',
    'download',
    'Download'
  ),
  def('customer-documents-delete', 'Customer documents', 'delete', 'Delete'),
  def('knowledge-base-view-list', 'Knowledge base', 'view-list', 'View list'),
  def('reports-view-list', 'Reports', 'view-list', 'View list'),
  def('reports-view', 'Reports', 'view', 'View'),
  def('reports-generate', 'Reports', 'generate', 'Generate'),
  def('reports-download', 'Reports', 'download', 'Download'),
  def('reports-delete', 'Reports', 'delete', 'Delete'),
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

/** Starting points for the permission grid (spec, "Presets"). Kept in form
 * order so a preset's ticks read the same way as the grid. */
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
