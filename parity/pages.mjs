// The pages of the old admin that the smoke check opens and the screens of .swarmloop.json name:
// the sign-in page first, then the dashboard, calendar and history, then for each entity its list,
// create, show and update pages. The names are the ones the records use.
const ENTITIES = [
  'address',
  'client',
  'contact',
  'contact_type',
  'country',
  'document',
  'group',
  'label',
  'project',
  'project_status',
  'project_type',
  'task',
  'task_status',
  'user',
];

/** @typedef {{ name: string, path: string }} Page */

/** @type {readonly Page[]} */
export const PAGES = Object.freeze([
  { name: 'sign-in', path: '/' },
  { name: 'dashboard', path: '/dashboard' },
  { name: 'calendar', path: '/calendar' },
  { name: 'history', path: '/history' },
  // A page name is a lowercase slug, as the screens format requires, so an underscore in the
  // entity becomes a hyphen in the name only; the path keeps the entity as the admin routes it.
  ...ENTITIES.flatMap((entity) => {
    const name = entity.replaceAll('_', '-');
    return [
      { name: `${name}-list`, path: `/${entity}` },
      { name: `${name}-create`, path: `/${entity}/create` },
      { name: `${name}-show`, path: `/${entity}/1/show` },
      { name: `${name}-update`, path: `/${entity}/1/update` },
    ];
  }),
]);
