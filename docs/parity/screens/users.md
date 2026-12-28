# Users

The user and group pages of the old admin: their lists, forms, show pages, deletes and rights, and how a group's rights (roles) are chosen and shown.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| users-user-list-columns | the list shows the columns ID, Name, Email, Groups, Language, Is active, Created at, Updated at and Actions | /user | pending | |
| users-user-list-empty | with no users the list shows no rows | /user | pending | |
| users-user-list-rows | each row shows its ID, name, email, the group names, the language name, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /user | pending | |
| users-user-list-groups-column | the Groups column lists each group name with a user icon | /user | pending | |
| users-user-list-filter-id | the ID filter sends the typed value as the id parameter | /user | pending | |
| users-user-list-filter-name | the Name filter sends the trimmed value as the name parameter | /user | pending | |
| users-user-list-filter-email | the Email filter sends the trimmed value as the email parameter | /user | pending | |
| users-user-list-filter-groups | the Groups filter sends the trimmed value as the groups.name parameter | /user | pending | |
| users-user-list-filter-language | the Language filter sends the trimmed value as the language.name parameter | /user | pending | |
| users-user-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /user | pending | |
| users-user-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /user | pending | |
| users-user-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /user | pending | |
| users-user-list-filter-clear | clearing a filter sends the list again without that filter | /user | pending | |
| users-user-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /user | pending | |
| users-user-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /user | pending | |
| users-user-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /user | pending | |
| users-user-list-sort-email | sorting by Email sends order[email] as ASC or DESC | /user | pending | |
| users-user-list-sort-groups | sorting by Groups sends order[groups.name] as ASC or DESC | /user | pending | |
| users-user-list-sort-language | sorting by Language sends order[language.name] as ASC or DESC | /user | pending | |
| users-user-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /user | pending | |
| users-user-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /user | pending | |
| users-user-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /user | pending | |
| users-user-list-sort-default | with no column sorted no order parameter is sent | /user | pending | |
| users-user-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /user | pending | |
| users-user-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /user | pending | |
| users-user-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /user | pending | |
| users-user-list-page-size | the list shows 30 rows per page and offers no other page size | /user | pending | |
| users-user-list-page-first | page 1 sends no page parameter, and a later page sends page | /user | pending | |
| users-user-list-add | the add button opens the create page and is shown to every signed-in user | /user | pending | |
| users-user-list-row-show | the eye button opens the show page and is shown only with ROLE_USER_SHOW | /user | pending | |
| users-user-list-row-edit | the pencil button opens the update page and is shown only with ROLE_USER_SHOW and ROLE_USER_UPDATE | /user | pending | |
| users-user-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /user | pending | |
| users-user-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /user | pending | |
| users-user-create-title | the title reads Add user | /user/create | pending | |
| users-user-create-initial | the new form starts with an empty Name and Is active checked | /user/create | pending | |
| users-user-create-fields | the form shows Name, Email, Password, Groups, Language and Is active, in that order | /user/create | pending | |
| users-user-create-password-eye | the password field hides its text and an eye button shows or hides it | /user/create | pending | |
| users-user-create-groups-options | the Groups field is a multi-select that loads the group list when it appears and keeps each chosen group as an object | /user/create | pending | |
| users-user-create-language-options | the Language field loads the language list when it appears and keeps one choice | /user/create | pending | |
| users-user-create-name-violation | a violation for name from the server shows under the Name field | /user/create | pending | |
| users-user-create-email-violation | a violation for the email, stored as username, shows under the Email field | /user/create | pending | |
| users-user-create-password-violation | a violation for plainPassword from the server shows under the Password field | /user/create | pending | |
| users-user-create-groups-violation | a violation for groups from the server shows under the Groups field | /user/create | pending | |
| users-user-create-language-violation | a violation for language from the server shows under the Language field | /user/create | pending | |
| users-user-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /user/create | pending | |
| users-user-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /user/create | pending | |
| users-user-create-success | a saved user opens its show page, with no message | /user/create | pending | |
| users-user-create-buttons | the create form shows Submit and Back to list only, since a new user has no id | /user/create | pending | |
| users-user-create-back-to-list | Back to list opens the list and is shown only with ROLE_USER_LIST | /user/create | pending | |
| users-user-create-rights | Submit is shown and the create page is not limited by a right | /user/create | pending | |
| users-user-update-load | the form loads the user by its id and fills Name, Email, Groups, Language and Is active with its values | /user/1/update | pending | |
| users-user-update-title | the title reads Edit user with the user's name in quotes | /user/1/update | pending | |
| users-user-update-password-empty | the password field starts empty, and the saved user carries a password only when one is typed | /user/1/update | pending | |
| users-user-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /user/1/update | pending | |
| users-user-update-violations | a violation for any field from the server shows under that field, as on the create form | /user/1/update | pending | |
| users-user-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /user/1/update | pending | |
| users-user-update-success | a saved user opens its show page, with no message | /user/1/update | pending | |
| users-user-update-buttons | Show appears with the id and ROLE_USER_SHOW, Back to list with ROLE_USER_LIST, and Delete with ROLE_USER_DELETE | /user/1/update | pending | |
| users-user-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the user | /user/1/update | pending | |
| users-user-update-delete-confirm | confirming Delete removes the user and opens the list | /user/1/update | pending | |
| users-user-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the user | /user/1/update | pending | |
| users-user-update-delete-other-error | another delete error shows its message above the form and keeps the user | /user/1/update | pending | |
| users-user-show-title | the title is the user's name | /user/1/show | pending | |
| users-user-show-tabs | the page has the tabs General information and History | /user/1/show | pending | |
| users-user-show-fields | the General information tab lists Name, Email, Groups, Language, Is active, Created at, Updated at and Updated by | /user/1/show | pending | |
| users-user-show-groups | the Groups field shows each group as a chip | /user/1/show | pending | |
| users-user-show-history | the History tab lists the user's changes with ID, Action, Username, Logged at and Changes | /user/1/show | pending | |
| users-user-show-edit | Edit opens the update page and is shown only with ROLE_USER_UPDATE | /user/1/show | pending | |
| users-user-show-back-to-list | Back to list opens the list and is shown only with ROLE_USER_LIST | /user/1/show | pending | |
| users-user-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the user | /user/1/show | pending | |
| users-user-show-delete-confirm | Delete is shown only with ROLE_USER_DELETE, and confirming it opens the list | /user/1/show | pending | |
| users-user-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /user/1/show | pending | |
| users-user-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /user/1/show | pending | |
| users-user-rights-menu | the Users menu item is shown only with ROLE_USER_LIST | /user | pending | |
| users-user-rights-list-without-right | a user without ROLE_USER_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /user | pending | |
| users-group-list-columns | the list shows the columns ID, Name, Is active, Created at, Updated at and Actions | /group | pending | |
| users-group-list-empty | with no groups the list shows no rows | /group | pending | |
| users-group-list-rows | each row shows its ID, name, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /group | pending | |
| users-group-list-filter-id | the ID filter sends the typed value as the id parameter | /group | pending | |
| users-group-list-filter-name | the Name filter sends the trimmed value as the name parameter | /group | pending | |
| users-group-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /group | pending | |
| users-group-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /group | pending | |
| users-group-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /group | pending | |
| users-group-list-filter-clear | clearing a filter sends the list again without that filter | /group | pending | |
| users-group-list-filter-from-address | filters and sorting given in the address bar are applied when the list opens | /group | pending | |
| users-group-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /group | pending | |
| users-group-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /group | pending | |
| users-group-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /group | pending | |
| users-group-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /group | pending | |
| users-group-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /group | pending | |
| users-group-list-sort-default | with no column sorted no order parameter is sent | /group | pending | |
| users-group-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /group | pending | |
| users-group-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /group | pending | |
| users-group-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /group | pending | |
| users-group-list-page-size | the list shows 30 rows per page and offers no other page size | /group | pending | |
| users-group-list-page-first | page 1 sends no page parameter, and a later page sends page | /group | pending | |
| users-group-list-add | the add button opens the create page and is shown to every signed-in user | /group | pending | |
| users-group-list-row-show | the eye button opens the show page and is shown only with ROLE_GROUP_SHOW | /group | pending | |
| users-group-list-row-edit | the pencil button opens the update page and is shown only with ROLE_GROUP_SHOW and ROLE_GROUP_UPDATE | /group | pending | |
| users-group-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /group | pending | |
| users-group-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /group | pending | |
| users-group-create-title | the title reads Add group | /group/create | pending | |
| users-group-create-modules-request | the create form requests the module list with 500 items when it mounts | /group/create | pending | |
| users-group-create-hidden-while-loading | the form is hidden while a request is in flight, because the page hides it when the loading count is not zero | /group/create | pending | |
| users-group-create-initial | the new form starts with an empty Name, Is active checked and no role chosen | /group/create | pending | |
| users-group-create-module-cards | each module is a card titled with its name, translated when the language file has a key for it and shown as the key otherwise | /group/create | pending | |
| users-group-create-role-checkbox | each role is a checkbox labelled with the role name in lower case | /group/create | pending | |
| users-group-create-role-toggle | a role checkbox adds the role to the group when it is not chosen and removes it when it is chosen | /group/create | pending | |
| users-group-create-module-batch | the batch button of a module toggles each role of that module one by one: chosen roles are removed and the others added | /group/create | pending | |
| users-group-create-name-violation | a violation for name from the server shows under the Name field | /group/create | pending | |
| users-group-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /group/create | pending | |
| users-group-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /group/create | pending | |
| users-group-create-success | a saved group opens its show page, with no message, and sends the chosen roles as the roles list | /group/create | pending | |
| users-group-create-buttons | the create form shows Submit and Back to list only, since a new group has no id | /group/create | pending | |
| users-group-create-back-to-list | Back to list opens the list and is shown only with ROLE_GROUP_LIST | /group/create | pending | |
| users-group-create-rights | Submit is shown and the create page is not limited by a right | /group/create | pending | |
| users-group-update-load | the form loads the group by its id, and a role checkbox is checked for each role the group holds | /group/1/update | pending | |
| users-group-update-title | the title reads Edit group with the group's name in quotes | /group/1/update | pending | |
| users-group-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /group/1/update | pending | |
| users-group-update-roles-saved | a saved group sends the chosen roles as its roles list, which replaces the roles it held | /group/1/update | pending | |
| users-group-update-violations | a violation for name or is active from the server shows under that field | /group/1/update | pending | |
| users-group-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /group/1/update | pending | |
| users-group-update-success | a saved group opens its show page, with no message | /group/1/update | pending | |
| users-group-update-buttons | Show appears with the id and ROLE_GROUP_SHOW, Back to list with ROLE_GROUP_LIST, and Delete with ROLE_GROUP_DELETE | /group/1/update | pending | |
| users-group-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the group | /group/1/update | pending | |
| users-group-update-delete-confirm | confirming Delete removes the group and opens the list | /group/1/update | pending | |
| users-group-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the group | /group/1/update | pending | |
| users-group-update-delete-other-error | another delete error shows its message above the form and keeps the group | /group/1/update | pending | |
| users-group-show-title | the title is the group's name | /group/1/show | pending | |
| users-group-show-tabs | the page has the tabs General information, Roles and History | /group/1/show | pending | |
| users-group-show-fields | the General information tab lists Name, Is active, Created at, Updated at and Updated by | /group/1/show | pending | |
| users-group-show-roles-tab | the Roles tab shows one card per module, and each card lists the names of the group's roles in that module | /group/1/show | pending | |
| users-group-show-roles-empty | a module with no role held by the group shows an empty card | /group/1/show | pending | |
| users-group-show-history | the History tab lists the group's changes with ID, Action, Username, Logged at and Changes | /group/1/show | pending | |
| users-group-show-edit | Edit opens the update page and is shown only with ROLE_GROUP_UPDATE | /group/1/show | pending | |
| users-group-show-back-to-list | Back to list opens the list and is shown only with ROLE_GROUP_LIST | /group/1/show | pending | |
| users-group-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the group | /group/1/show | pending | |
| users-group-show-delete-confirm | Delete is shown only with ROLE_GROUP_DELETE, and confirming it opens the list | /group/1/show | pending | |
| users-group-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /group/1/show | pending | |
| users-group-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /group/1/show | pending | |
| users-group-rights-menu | the Groups menu item is shown only with ROLE_GROUP_LIST | /group | pending | |
| users-group-rights-list-without-right | a user without ROLE_GROUP_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /group | pending | |
