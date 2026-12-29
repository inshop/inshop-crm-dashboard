# Dictionaries

The six dictionaries (countries, contact types, project types, project statuses, task statuses and labels) share one list, one create and update form, one show page and one delete, so their rows are the same per entity.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| dictionaries-country-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /country | pending | |
| dictionaries-country-list-empty | with no records the list shows no rows | /country | pending | |
| dictionaries-country-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /country | pending | |
| dictionaries-country-list-filter-id | the ID filter sends the typed value as the id parameter | /country | pending | |
| dictionaries-country-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /country | pending | |
| dictionaries-country-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /country | pending | |
| dictionaries-country-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /country | pending | |
| dictionaries-country-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /country | pending | |
| dictionaries-country-list-filter-clear | clearing a filter sends the list again without that filter | /country | pending | |
| dictionaries-country-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /country | pending | |
| dictionaries-country-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /country | pending | |
| dictionaries-country-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /country | pending | |
| dictionaries-country-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /country | pending | |
| dictionaries-country-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /country | pending | |
| dictionaries-country-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /country | pending | |
| dictionaries-country-list-sort-default | with no column sorted no order parameter is sent | /country | pending | |
| dictionaries-country-list-page-size | the list shows 30 rows per page and offers no other page size | /country | pending | |
| dictionaries-country-list-page-first | page 1 sends no page parameter, and a later page sends page | /country | pending | |
| dictionaries-country-list-page-from-address | a page number in the address bar opens that page | /country | pending | |
| dictionaries-country-list-add | the add button opens the create page and is shown to every signed-in user | /country | pending | |
| dictionaries-country-list-row-show | the eye button opens the show page and is shown only with the ROLE_COUNTRY_SHOW right | /country | pending | |
| dictionaries-country-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /country | pending | |
| dictionaries-country-list-bulk | the list has no row selection and no bulk action | /country | pending | |
| dictionaries-country-list-no-delete | a row has no delete control; delete is on the show and update pages | /country | pending | |
| dictionaries-country-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /country | pending | |
| dictionaries-country-create-title | the title reads Add country | /country/create | pending | |
| dictionaries-country-create-initial | the new form starts with an empty Name and Is active checked | /country/create | pending | |
| dictionaries-country-create-name-violation | a violation for name from the server shows under the Name field | /country/create | pending | |
| dictionaries-country-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /country/create | pending | |
| dictionaries-country-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /country/create | pending | |
| dictionaries-country-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /country/create | pending | |
| dictionaries-country-create-success | a saved record opens its show page, with no message | /country/create | pending | |
| dictionaries-country-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /country/create | pending | |
| dictionaries-country-create-back-to-list | Back to list opens the list and is shown only with the ROLE_COUNTRY_LIST right | /country/create | pending | |
| dictionaries-country-create-submit-rights | Submit is shown without any right check | /country/create | pending | |
| dictionaries-country-update-load | the form loads the record by its id and fills its fields with the record's values | /country/1/update | pending | |
| dictionaries-country-update-title | the title reads the edit title with the record's name | /country/1/update | pending | |
| dictionaries-country-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /country/1/update | pending | |
| dictionaries-country-update-name-violation | a violation for name from the server shows under the Name field | /country/1/update | pending | |
| dictionaries-country-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /country/1/update | pending | |
| dictionaries-country-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /country/1/update | pending | |
| dictionaries-country-update-success | a saved record opens its show page, with no message | /country/1/update | pending | |
| dictionaries-country-update-buttons | Show appears only with the record's id and the ROLE_COUNTRY_SHOW right; Back to list needs the list right; Delete needs the delete right | /country/1/update | pending | |
| dictionaries-country-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /country/1/update | pending | |
| dictionaries-country-update-delete-confirm | confirming Delete removes the record and opens the list | /country/1/update | pending | |
| dictionaries-country-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /country/1/update | pending | |
| dictionaries-country-update-delete-other-error | another delete error shows its message above the form and keeps the record | /country/1/update | pending | |
| dictionaries-country-show-title | the title is the record's name | /country/1/show | pending | |
| dictionaries-country-show-tabs | the page has the tabs General information and History | /country/1/show | pending | |
| dictionaries-country-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /country/1/show | pending | |
| dictionaries-country-show-is-active | Is active shows as a Yes or No chip | /country/1/show | pending | |
| dictionaries-country-show-dates | Created at and Updated at show as DD-MM-YYYY | /country/1/show | pending | |
| dictionaries-country-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /country/1/show | pending | |
| dictionaries-country-show-edit | Edit opens the update page and is shown only with the ROLE_COUNTRY_UPDATE right | /country/1/show | pending | |
| dictionaries-country-show-back-to-list | Back to list opens the list and is shown only with the ROLE_COUNTRY_LIST right | /country/1/show | pending | |
| dictionaries-country-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /country/1/show | pending | |
| dictionaries-country-show-delete-confirm | Delete is shown only with the ROLE_COUNTRY_DELETE right, and confirming it opens the list | /country/1/show | pending | |
| dictionaries-country-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /country/1/show | pending | |
| dictionaries-country-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /country/1/show | pending | |
| dictionaries-country-rights-menu | the menu item Countries is shown only with the ROLE_COUNTRY_LIST right | /country | pending | |
| dictionaries-country-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /country | pending | |
| dictionaries-country-rights-create-without-right | the create page is not limited by a right | /country/create | pending | |
| dictionaries-country-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /country/1/update | pending | |
| dictionaries-contact-type-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /contact_type | pending | |
| dictionaries-contact-type-list-empty | with no records the list shows no rows | /contact_type | pending | |
| dictionaries-contact-type-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /contact_type | pending | |
| dictionaries-contact-type-list-filter-id | the ID filter sends the typed value as the id parameter | /contact_type | pending | |
| dictionaries-contact-type-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /contact_type | pending | |
| dictionaries-contact-type-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /contact_type | pending | |
| dictionaries-contact-type-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /contact_type | pending | |
| dictionaries-contact-type-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /contact_type | pending | |
| dictionaries-contact-type-list-filter-clear | clearing a filter sends the list again without that filter | /contact_type | pending | |
| dictionaries-contact-type-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /contact_type | pending | |
| dictionaries-contact-type-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /contact_type | pending | |
| dictionaries-contact-type-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /contact_type | pending | |
| dictionaries-contact-type-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /contact_type | pending | |
| dictionaries-contact-type-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /contact_type | pending | |
| dictionaries-contact-type-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /contact_type | pending | |
| dictionaries-contact-type-list-sort-default | with no column sorted no order parameter is sent | /contact_type | pending | |
| dictionaries-contact-type-list-page-size | the list shows 30 rows per page and offers no other page size | /contact_type | pending | |
| dictionaries-contact-type-list-page-first | page 1 sends no page parameter, and a later page sends page | /contact_type | pending | |
| dictionaries-contact-type-list-page-from-address | a page number in the address bar opens that page | /contact_type | pending | |
| dictionaries-contact-type-list-add | the add button opens the create page and is shown to every signed-in user | /contact_type | pending | |
| dictionaries-contact-type-list-row-show | the eye button opens the show page and is shown only with the ROLE_CONTACT_TYPE_SHOW right | /contact_type | pending | |
| dictionaries-contact-type-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /contact_type | pending | |
| dictionaries-contact-type-list-bulk | the list has no row selection and no bulk action | /contact_type | pending | |
| dictionaries-contact-type-list-no-delete | a row has no delete control; delete is on the show and update pages | /contact_type | pending | |
| dictionaries-contact-type-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /contact_type | pending | |
| dictionaries-contact-type-create-title | the title reads Add contact_type | /contact_type/create | pending | |
| dictionaries-contact-type-create-initial | the new form starts with an empty Name and Is active checked | /contact_type/create | pending | |
| dictionaries-contact-type-create-name-violation | a violation for name from the server shows under the Name field | /contact_type/create | pending | |
| dictionaries-contact-type-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /contact_type/create | pending | |
| dictionaries-contact-type-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /contact_type/create | pending | |
| dictionaries-contact-type-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /contact_type/create | pending | |
| dictionaries-contact-type-create-success | a saved record opens its show page, with no message | /contact_type/create | pending | |
| dictionaries-contact-type-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /contact_type/create | pending | |
| dictionaries-contact-type-create-back-to-list | Back to list opens the list and is shown only with the ROLE_CONTACT_TYPE_LIST right | /contact_type/create | pending | |
| dictionaries-contact-type-create-submit-rights | Submit is shown without any right check | /contact_type/create | pending | |
| dictionaries-contact-type-update-load | the form loads the record by its id and fills its fields with the record's values | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-title | the title reads the edit title with the record's name | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-name-violation | a violation for name from the server shows under the Name field | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-success | a saved record opens its show page, with no message | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-buttons | Show appears only with the record's id and the ROLE_CONTACT_TYPE_SHOW right; Back to list needs the list right; Delete needs the delete right | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-delete-confirm | confirming Delete removes the record and opens the list | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /contact_type/1/update | pending | |
| dictionaries-contact-type-update-delete-other-error | another delete error shows its message above the form and keeps the record | /contact_type/1/update | pending | |
| dictionaries-contact-type-show-title | the title is the record's name | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-tabs | the page has the tabs General information and History | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-is-active | Is active shows as a Yes or No chip | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-dates | Created at and Updated at show as DD-MM-YYYY | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-edit | Edit opens the update page and is shown only with the ROLE_CONTACT_TYPE_UPDATE right | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-back-to-list | Back to list opens the list and is shown only with the ROLE_CONTACT_TYPE_LIST right | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-delete-confirm | Delete is shown only with the ROLE_CONTACT_TYPE_DELETE right, and confirming it opens the list | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /contact_type/1/show | pending | |
| dictionaries-contact-type-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /contact_type/1/show | pending | |
| dictionaries-contact-type-rights-menu | the menu item Contact types is shown only with the ROLE_CONTACT_TYPE_LIST right | /contact_type | pending | |
| dictionaries-contact-type-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /contact_type | pending | |
| dictionaries-contact-type-rights-create-without-right | the create page is not limited by a right | /contact_type/create | pending | |
| dictionaries-contact-type-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /contact_type/1/update | pending | |
| dictionaries-project-type-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /project_type | pending | |
| dictionaries-project-type-list-empty | with no records the list shows no rows | /project_type | pending | |
| dictionaries-project-type-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /project_type | pending | |
| dictionaries-project-type-list-filter-id | the ID filter sends the typed value as the id parameter | /project_type | pending | |
| dictionaries-project-type-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /project_type | pending | |
| dictionaries-project-type-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /project_type | pending | |
| dictionaries-project-type-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /project_type | pending | |
| dictionaries-project-type-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /project_type | pending | |
| dictionaries-project-type-list-filter-clear | clearing a filter sends the list again without that filter | /project_type | pending | |
| dictionaries-project-type-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /project_type | pending | |
| dictionaries-project-type-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /project_type | pending | |
| dictionaries-project-type-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /project_type | pending | |
| dictionaries-project-type-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /project_type | pending | |
| dictionaries-project-type-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /project_type | pending | |
| dictionaries-project-type-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /project_type | pending | |
| dictionaries-project-type-list-sort-default | with no column sorted no order parameter is sent | /project_type | pending | |
| dictionaries-project-type-list-page-size | the list shows 30 rows per page and offers no other page size | /project_type | pending | |
| dictionaries-project-type-list-page-first | page 1 sends no page parameter, and a later page sends page | /project_type | pending | |
| dictionaries-project-type-list-page-from-address | a page number in the address bar opens that page | /project_type | pending | |
| dictionaries-project-type-list-add | the add button opens the create page and is shown to every signed-in user | /project_type | pending | |
| dictionaries-project-type-list-row-show | the eye button opens the show page and is shown only with the ROLE_PROJECT_TYPE_SHOW right | /project_type | pending | |
| dictionaries-project-type-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /project_type | pending | |
| dictionaries-project-type-list-bulk | the list has no row selection and no bulk action | /project_type | pending | |
| dictionaries-project-type-list-no-delete | a row has no delete control; delete is on the show and update pages | /project_type | pending | |
| dictionaries-project-type-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /project_type | pending | |
| dictionaries-project-type-create-title | the title reads Add project type | /project_type/create | pending | |
| dictionaries-project-type-create-initial | the new form starts with an empty Name and Is active checked | /project_type/create | pending | |
| dictionaries-project-type-create-name-violation | a violation for name from the server shows under the Name field | /project_type/create | pending | |
| dictionaries-project-type-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /project_type/create | pending | |
| dictionaries-project-type-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /project_type/create | pending | |
| dictionaries-project-type-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /project_type/create | pending | |
| dictionaries-project-type-create-success | a saved record opens its show page, with no message | /project_type/create | pending | |
| dictionaries-project-type-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /project_type/create | pending | |
| dictionaries-project-type-create-back-to-list | Back to list opens the list and is shown only with the ROLE_PROJECT_TYPE_LIST right | /project_type/create | pending | |
| dictionaries-project-type-create-submit-rights | Submit is shown without any right check | /project_type/create | pending | |
| dictionaries-project-type-update-load | the form loads the record by its id and fills its fields with the record's values | /project_type/1/update | pending | |
| dictionaries-project-type-update-title | the title reads the edit title with the record's name | /project_type/1/update | pending | |
| dictionaries-project-type-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /project_type/1/update | pending | |
| dictionaries-project-type-update-name-violation | a violation for name from the server shows under the Name field | /project_type/1/update | pending | |
| dictionaries-project-type-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /project_type/1/update | pending | |
| dictionaries-project-type-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /project_type/1/update | pending | |
| dictionaries-project-type-update-success | a saved record opens its show page, with no message | /project_type/1/update | pending | |
| dictionaries-project-type-update-buttons | Show appears only with the record's id and the ROLE_PROJECT_TYPE_SHOW right; Back to list needs the list right; Delete needs the delete right | /project_type/1/update | pending | |
| dictionaries-project-type-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /project_type/1/update | pending | |
| dictionaries-project-type-update-delete-confirm | confirming Delete removes the record and opens the list | /project_type/1/update | pending | |
| dictionaries-project-type-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /project_type/1/update | pending | |
| dictionaries-project-type-update-delete-other-error | another delete error shows its message above the form and keeps the record | /project_type/1/update | pending | |
| dictionaries-project-type-show-title | the title is the record's name | /project_type/1/show | pending | |
| dictionaries-project-type-show-tabs | the page has the tabs General information and History | /project_type/1/show | pending | |
| dictionaries-project-type-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /project_type/1/show | pending | |
| dictionaries-project-type-show-is-active | Is active shows as a Yes or No chip | /project_type/1/show | pending | |
| dictionaries-project-type-show-dates | Created at and Updated at show as DD-MM-YYYY | /project_type/1/show | pending | |
| dictionaries-project-type-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /project_type/1/show | pending | |
| dictionaries-project-type-show-edit | Edit opens the update page and is shown only with the ROLE_PROJECT_TYPE_UPDATE right | /project_type/1/show | pending | |
| dictionaries-project-type-show-back-to-list | Back to list opens the list and is shown only with the ROLE_PROJECT_TYPE_LIST right | /project_type/1/show | pending | |
| dictionaries-project-type-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /project_type/1/show | pending | |
| dictionaries-project-type-show-delete-confirm | Delete is shown only with the ROLE_PROJECT_TYPE_DELETE right, and confirming it opens the list | /project_type/1/show | pending | |
| dictionaries-project-type-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /project_type/1/show | pending | |
| dictionaries-project-type-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /project_type/1/show | pending | |
| dictionaries-project-type-rights-menu | the menu item Project types is shown only with the ROLE_PROJECT_TYPE_LIST right | /project_type | pending | |
| dictionaries-project-type-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /project_type | pending | |
| dictionaries-project-type-rights-create-without-right | the create page is not limited by a right | /project_type/create | pending | |
| dictionaries-project-type-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /project_type/1/update | pending | |
| dictionaries-project-status-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /project_status | pending | |
| dictionaries-project-status-list-empty | with no records the list shows no rows | /project_status | pending | |
| dictionaries-project-status-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /project_status | pending | |
| dictionaries-project-status-list-filter-id | the ID filter sends the typed value as the id parameter | /project_status | pending | |
| dictionaries-project-status-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /project_status | pending | |
| dictionaries-project-status-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /project_status | pending | |
| dictionaries-project-status-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /project_status | pending | |
| dictionaries-project-status-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /project_status | pending | |
| dictionaries-project-status-list-filter-clear | clearing a filter sends the list again without that filter | /project_status | pending | |
| dictionaries-project-status-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /project_status | pending | |
| dictionaries-project-status-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /project_status | pending | |
| dictionaries-project-status-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /project_status | pending | |
| dictionaries-project-status-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /project_status | pending | |
| dictionaries-project-status-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /project_status | pending | |
| dictionaries-project-status-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /project_status | pending | |
| dictionaries-project-status-list-sort-default | with no column sorted no order parameter is sent | /project_status | pending | |
| dictionaries-project-status-list-page-size | the list shows 30 rows per page and offers no other page size | /project_status | pending | |
| dictionaries-project-status-list-page-first | page 1 sends no page parameter, and a later page sends page | /project_status | pending | |
| dictionaries-project-status-list-page-from-address | a page number in the address bar opens that page | /project_status | pending | |
| dictionaries-project-status-list-add | the add button opens the create page and is shown to every signed-in user | /project_status | pending | |
| dictionaries-project-status-list-row-show | the eye button opens the show page and is shown only with the ROLE_PROJECT_STATUS_SHOW right | /project_status | pending | |
| dictionaries-project-status-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /project_status | pending | |
| dictionaries-project-status-list-bulk | the list has no row selection and no bulk action | /project_status | pending | |
| dictionaries-project-status-list-no-delete | a row has no delete control; delete is on the show and update pages | /project_status | pending | |
| dictionaries-project-status-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /project_status | pending | |
| dictionaries-project-status-create-title | the title reads Add project status | /project_status/create | pending | |
| dictionaries-project-status-create-initial | the new form starts with an empty Name and Is active checked | /project_status/create | pending | |
| dictionaries-project-status-create-name-violation | a violation for name from the server shows under the Name field | /project_status/create | pending | |
| dictionaries-project-status-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /project_status/create | pending | |
| dictionaries-project-status-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /project_status/create | pending | |
| dictionaries-project-status-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /project_status/create | pending | |
| dictionaries-project-status-create-success | a saved record opens its show page, with no message | /project_status/create | pending | |
| dictionaries-project-status-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /project_status/create | pending | |
| dictionaries-project-status-create-back-to-list | Back to list opens the list and is shown only with the ROLE_PROJECT_STATUS_LIST right | /project_status/create | pending | |
| dictionaries-project-status-create-submit-rights | Submit is shown without any right check | /project_status/create | pending | |
| dictionaries-project-status-update-load | the form loads the record by its id and fills its fields with the record's values | /project_status/1/update | pending | |
| dictionaries-project-status-update-title | the title reads the edit title with the record's name | /project_status/1/update | pending | |
| dictionaries-project-status-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /project_status/1/update | pending | |
| dictionaries-project-status-update-name-violation | a violation for name from the server shows under the Name field | /project_status/1/update | pending | |
| dictionaries-project-status-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /project_status/1/update | pending | |
| dictionaries-project-status-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /project_status/1/update | pending | |
| dictionaries-project-status-update-success | a saved record opens its show page, with no message | /project_status/1/update | pending | |
| dictionaries-project-status-update-buttons | Show appears only with the record's id and the ROLE_PROJECT_STATUS_SHOW right; Back to list needs the list right; Delete needs the delete right | /project_status/1/update | pending | |
| dictionaries-project-status-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /project_status/1/update | pending | |
| dictionaries-project-status-update-delete-confirm | confirming Delete removes the record and opens the list | /project_status/1/update | pending | |
| dictionaries-project-status-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /project_status/1/update | pending | |
| dictionaries-project-status-update-delete-other-error | another delete error shows its message above the form and keeps the record | /project_status/1/update | pending | |
| dictionaries-project-status-show-title | the title is the record's name | /project_status/1/show | pending | |
| dictionaries-project-status-show-tabs | the page has the tabs General information and History | /project_status/1/show | pending | |
| dictionaries-project-status-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /project_status/1/show | pending | |
| dictionaries-project-status-show-is-active | Is active shows as a Yes or No chip | /project_status/1/show | pending | |
| dictionaries-project-status-show-dates | Created at and Updated at show as DD-MM-YYYY | /project_status/1/show | pending | |
| dictionaries-project-status-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /project_status/1/show | pending | |
| dictionaries-project-status-show-edit | Edit opens the update page and is shown only with the ROLE_PROJECT_STATUS_UPDATE right | /project_status/1/show | pending | |
| dictionaries-project-status-show-back-to-list | Back to list opens the list and is shown only with the ROLE_PROJECT_STATUS_LIST right | /project_status/1/show | pending | |
| dictionaries-project-status-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /project_status/1/show | pending | |
| dictionaries-project-status-show-delete-confirm | Delete is shown only with the ROLE_PROJECT_STATUS_DELETE right, and confirming it opens the list | /project_status/1/show | pending | |
| dictionaries-project-status-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /project_status/1/show | pending | |
| dictionaries-project-status-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /project_status/1/show | pending | |
| dictionaries-project-status-rights-menu | the menu item Project status is shown only with the ROLE_PROJECT_STATUS_LIST right | /project_status | pending | |
| dictionaries-project-status-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /project_status | pending | |
| dictionaries-project-status-rights-create-without-right | the create page is not limited by a right | /project_status/create | pending | |
| dictionaries-project-status-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /project_status/1/update | pending | |
| dictionaries-task-status-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /task_status | pending | |
| dictionaries-task-status-list-empty | with no records the list shows no rows | /task_status | pending | |
| dictionaries-task-status-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /task_status | pending | |
| dictionaries-task-status-list-filter-id | the ID filter sends the typed value as the id parameter | /task_status | pending | |
| dictionaries-task-status-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /task_status | pending | |
| dictionaries-task-status-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /task_status | pending | |
| dictionaries-task-status-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /task_status | pending | |
| dictionaries-task-status-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /task_status | pending | |
| dictionaries-task-status-list-filter-clear | clearing a filter sends the list again without that filter | /task_status | pending | |
| dictionaries-task-status-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /task_status | pending | |
| dictionaries-task-status-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /task_status | pending | |
| dictionaries-task-status-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /task_status | pending | |
| dictionaries-task-status-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /task_status | pending | |
| dictionaries-task-status-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /task_status | pending | |
| dictionaries-task-status-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /task_status | pending | |
| dictionaries-task-status-list-sort-default | with no column sorted no order parameter is sent | /task_status | pending | |
| dictionaries-task-status-list-page-size | the list shows 30 rows per page and offers no other page size | /task_status | pending | |
| dictionaries-task-status-list-page-first | page 1 sends no page parameter, and a later page sends page | /task_status | pending | |
| dictionaries-task-status-list-page-from-address | a page number in the address bar opens that page | /task_status | pending | |
| dictionaries-task-status-list-add | the add button opens the create page and is shown to every signed-in user | /task_status | pending | |
| dictionaries-task-status-list-row-show | the eye button opens the show page and is shown only with the ROLE_TASK_STATUS_SHOW right | /task_status | pending | |
| dictionaries-task-status-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /task_status | pending | |
| dictionaries-task-status-list-bulk | the list has no row selection and no bulk action | /task_status | pending | |
| dictionaries-task-status-list-no-delete | a row has no delete control; delete is on the show and update pages | /task_status | pending | |
| dictionaries-task-status-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /task_status | pending | |
| dictionaries-task-status-create-title | the title reads Add task_status | /task_status/create | pending | |
| dictionaries-task-status-create-initial | the new form starts with an empty Name and Is active checked | /task_status/create | pending | |
| dictionaries-task-status-create-name-violation | a violation for name from the server shows under the Name field | /task_status/create | pending | |
| dictionaries-task-status-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /task_status/create | pending | |
| dictionaries-task-status-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /task_status/create | pending | |
| dictionaries-task-status-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /task_status/create | pending | |
| dictionaries-task-status-create-success | a saved record opens its show page, with no message | /task_status/create | pending | |
| dictionaries-task-status-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /task_status/create | pending | |
| dictionaries-task-status-create-back-to-list | Back to list opens the list and is shown only with the ROLE_TASK_STATUS_LIST right | /task_status/create | pending | |
| dictionaries-task-status-create-submit-rights | Submit is shown without any right check | /task_status/create | pending | |
| dictionaries-task-status-update-load | the form loads the record by its id and fills its fields with the record's values | /task_status/1/update | pending | |
| dictionaries-task-status-update-title | the title reads the edit title with the record's name | /task_status/1/update | pending | |
| dictionaries-task-status-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /task_status/1/update | pending | |
| dictionaries-task-status-update-name-violation | a violation for name from the server shows under the Name field | /task_status/1/update | pending | |
| dictionaries-task-status-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /task_status/1/update | pending | |
| dictionaries-task-status-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /task_status/1/update | pending | |
| dictionaries-task-status-update-success | a saved record opens its show page, with no message | /task_status/1/update | pending | |
| dictionaries-task-status-update-buttons | Show appears only with the record's id and the ROLE_TASK_STATUS_SHOW right; Back to list needs the list right; Delete needs the delete right | /task_status/1/update | pending | |
| dictionaries-task-status-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /task_status/1/update | pending | |
| dictionaries-task-status-update-delete-confirm | confirming Delete removes the record and opens the list | /task_status/1/update | pending | |
| dictionaries-task-status-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /task_status/1/update | pending | |
| dictionaries-task-status-update-delete-other-error | another delete error shows its message above the form and keeps the record | /task_status/1/update | pending | |
| dictionaries-task-status-show-title | the title is the record's name | /task_status/1/show | pending | |
| dictionaries-task-status-show-tabs | the page has the tabs General information and History | /task_status/1/show | pending | |
| dictionaries-task-status-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /task_status/1/show | pending | |
| dictionaries-task-status-show-is-active | Is active shows as a Yes or No chip | /task_status/1/show | pending | |
| dictionaries-task-status-show-dates | Created at and Updated at show as DD-MM-YYYY | /task_status/1/show | pending | |
| dictionaries-task-status-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /task_status/1/show | pending | |
| dictionaries-task-status-show-edit | Edit opens the update page and is shown only with the ROLE_TASK_STATUS_UPDATE right | /task_status/1/show | pending | |
| dictionaries-task-status-show-back-to-list | Back to list opens the list and is shown only with the ROLE_TASK_STATUS_LIST right | /task_status/1/show | pending | |
| dictionaries-task-status-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /task_status/1/show | pending | |
| dictionaries-task-status-show-delete-confirm | Delete is shown only with the ROLE_TASK_STATUS_DELETE right, and confirming it opens the list | /task_status/1/show | pending | |
| dictionaries-task-status-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /task_status/1/show | pending | |
| dictionaries-task-status-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /task_status/1/show | pending | |
| dictionaries-task-status-rights-menu | the menu item Task statuses is shown only with the ROLE_TASK_STATUS_LIST right | /task_status | pending | |
| dictionaries-task-status-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /task_status | pending | |
| dictionaries-task-status-rights-create-without-right | the create page is not limited by a right | /task_status/create | pending | |
| dictionaries-task-status-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /task_status/1/update | pending | |
| dictionaries-label-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /label | pending | |
| dictionaries-label-list-empty | with no records the list shows no rows | /label | pending | |
| dictionaries-label-list-rows | each row shows its ID, its name, a Yes or No chip for Is active, and its created and updated dates as DD-MM-YYYY | /label | pending | |
| dictionaries-label-list-filter-id | the ID filter sends the typed value as the id parameter | /label | pending | |
| dictionaries-label-list-filter-name | the Name filter sends the typed value, trimmed, as the name parameter | /label | pending | |
| dictionaries-label-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /label | pending | |
| dictionaries-label-list-filter-created-at | the Created at filter sends createdAt[after] as the start day and createdAt[before] as the end day plus one day | /label | pending | |
| dictionaries-label-list-filter-updated-at | the Updated at filter sends updatedAt[after] as the start day and updatedAt[before] as the end day plus one day | /label | pending | |
| dictionaries-label-list-filter-clear | clearing a filter sends the list again without that filter | /label | pending | |
| dictionaries-label-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /label | pending | |
| dictionaries-label-list-sort-id | sorting by ID sends order[id] as ASC or DESC and keeps orderBy.column and orderBy.ascending in the address bar | /label | pending | |
| dictionaries-label-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /label | pending | |
| dictionaries-label-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /label | pending | |
| dictionaries-label-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /label | pending | |
| dictionaries-label-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /label | pending | |
| dictionaries-label-list-sort-default | with no column sorted no order parameter is sent | /label | pending | |
| dictionaries-label-list-page-size | the list shows 30 rows per page and offers no other page size | /label | pending | |
| dictionaries-label-list-page-first | page 1 sends no page parameter, and a later page sends page | /label | pending | |
| dictionaries-label-list-page-from-address | a page number in the address bar opens that page | /label | pending | |
| dictionaries-label-list-add | the add button opens the create page and is shown to every signed-in user | /label | pending | |
| dictionaries-label-list-row-show | the eye button opens the show page and is shown only with the ROLE_LABEL_SHOW right | /label | pending | |
| dictionaries-label-list-row-edit | the pencil button opens the update page and is shown only with the show and the update rights | /label | pending | |
| dictionaries-label-list-bulk | the list has no row selection and no bulk action | /label | pending | |
| dictionaries-label-list-no-delete | a row has no delete control; delete is on the show and update pages | /label | pending | |
| dictionaries-label-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /label | pending | |
| dictionaries-label-create-title | the title reads Add label | /label/create | pending | |
| dictionaries-label-create-initial | the new form starts with an empty Name and Is active checked | /label/create | pending | |
| dictionaries-label-create-name-violation | a violation for name from the server shows under the Name field | /label/create | pending | |
| dictionaries-label-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /label/create | pending | |
| dictionaries-label-create-no-client-check | the form has no check before sending: the request carries whatever the fields hold | /label/create | pending | |
| dictionaries-label-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /label/create | pending | |
| dictionaries-label-create-success | a saved record opens its show page, with no message | /label/create | pending | |
| dictionaries-label-create-buttons | the create form shows Submit and Back to list only, since a new record has no id | /label/create | pending | |
| dictionaries-label-create-back-to-list | Back to list opens the list and is shown only with the ROLE_LABEL_LIST right | /label/create | pending | |
| dictionaries-label-create-submit-rights | Submit is shown without any right check | /label/create | pending | |
| dictionaries-label-update-load | the form loads the record by its id and fills its fields with the record's values | /label/1/update | pending | |
| dictionaries-label-update-title | the title reads the edit title with the record's name | /label/1/update | pending | |
| dictionaries-label-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /label/1/update | pending | |
| dictionaries-label-update-name-violation | a violation for name from the server shows under the Name field | /label/1/update | pending | |
| dictionaries-label-update-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /label/1/update | pending | |
| dictionaries-label-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /label/1/update | pending | |
| dictionaries-label-update-success | a saved record opens its show page, with no message | /label/1/update | pending | |
| dictionaries-label-update-buttons | Show appears only with the record's id and the ROLE_LABEL_SHOW right; Back to list needs the list right; Delete needs the delete right | /label/1/update | pending | |
| dictionaries-label-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /label/1/update | pending | |
| dictionaries-label-update-delete-confirm | confirming Delete removes the record and opens the list | /label/1/update | pending | |
| dictionaries-label-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the record | /label/1/update | pending | |
| dictionaries-label-update-delete-other-error | another delete error shows its message above the form and keeps the record | /label/1/update | pending | |
| dictionaries-label-show-title | the title is the record's name | /label/1/show | pending | |
| dictionaries-label-show-tabs | the page has the tabs General information and History | /label/1/show | pending | |
| dictionaries-label-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /label/1/show | pending | |
| dictionaries-label-show-is-active | Is active shows as a Yes or No chip | /label/1/show | pending | |
| dictionaries-label-show-dates | Created at and Updated at show as DD-MM-YYYY | /label/1/show | pending | |
| dictionaries-label-show-history | the History tab lists the record's changes with ID, Action, Username, Logged at and Changes | /label/1/show | pending | |
| dictionaries-label-show-edit | Edit opens the update page and is shown only with the ROLE_LABEL_UPDATE right | /label/1/show | pending | |
| dictionaries-label-show-back-to-list | Back to list opens the list and is shown only with the ROLE_LABEL_LIST right | /label/1/show | pending | |
| dictionaries-label-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the record | /label/1/show | pending | |
| dictionaries-label-show-delete-confirm | Delete is shown only with the ROLE_LABEL_DELETE right, and confirming it opens the list | /label/1/show | pending | |
| dictionaries-label-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /label/1/show | pending | |
| dictionaries-label-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /label/1/show | pending | |
| dictionaries-label-rights-menu | the menu item Labels is shown only with the ROLE_LABEL_LIST right | /label | pending | |
| dictionaries-label-rights-list-without-right | a user without the list right who opens the list address is not sent away: the page checks only that the user is signed in | /label | pending | |
| dictionaries-label-rights-create-without-right | the create page is not limited by a right | /label/create | pending | |
| dictionaries-label-rights-update-without-right | the update page is not limited by a right; the API decides what is saved | /label/1/update | pending | |
