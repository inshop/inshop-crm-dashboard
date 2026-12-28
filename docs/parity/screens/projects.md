# Projects

The project, task and document pages of the old admin: their lists, forms, show pages, deletes and rights, and the file upload, download and preview of a document.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| projects-project-list-columns | the list shows the columns ID, Name, Client, Status, Type, Is active, Created at, Updated at and Actions | /project | pending | |
| projects-project-list-empty | with no projects the list shows no rows | /project | pending | |
| projects-project-list-rows | each row shows its ID, name, client name, status name, type name, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /project | pending | |
| projects-project-list-filter-id | the ID filter sends the typed value as the id parameter | /project | pending | |
| projects-project-list-filter-name | the Name filter sends the trimmed value as the name parameter | /project | pending | |
| projects-project-list-filter-client | the Client filter sends the trimmed value as the client.name parameter | /project | pending | |
| projects-project-list-filter-status | the Status filter is a multi-select of project statuses that sends the chosen ids as status.id | /project | pending | |
| projects-project-list-filter-status-from-address | statuses given in the address bar are selected in the Status filter when the list opens | /project | pending | |
| projects-project-list-filter-type | the Type filter is a multi-select of project types that sends the chosen ids as type.id | /project | pending | |
| projects-project-list-filter-type-from-address | types given in the address bar are selected in the Type filter when the list opens | /project | pending | |
| projects-project-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /project | pending | |
| projects-project-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /project | pending | |
| projects-project-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /project | pending | |
| projects-project-list-filter-clear | clearing a filter sends the list again without that filter | /project | pending | |
| projects-project-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /project | pending | |
| projects-project-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /project | pending | |
| projects-project-list-sort-client | sorting by Client sends order[client.name] as ASC or DESC | /project | pending | |
| projects-project-list-sort-status | sorting by Status sends order[status.id] as ASC or DESC | /project | pending | |
| projects-project-list-sort-type | sorting by Type sends order[type.id] as ASC or DESC | /project | pending | |
| projects-project-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /project | pending | |
| projects-project-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /project | pending | |
| projects-project-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /project | pending | |
| projects-project-list-sort-default | with no column sorted no order parameter is sent | /project | pending | |
| projects-project-list-filter-from-address | filters given in the address bar, such as name, are applied when the list opens | /project | pending | |
| projects-project-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /project | pending | |
| projects-project-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /project | pending | |
| projects-project-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /project | pending | |
| projects-project-list-page-size | the list shows 30 rows per page and offers no other page size | /project | pending | |
| projects-project-list-page-first | page 1 sends no page parameter, and a later page sends page | /project | pending | |
| projects-project-list-add | the add button opens the create page and is shown to every signed-in user | /project | pending | |
| projects-project-list-row-show | the eye button opens the show page and is shown only with ROLE_PROJECT_SHOW | /project | pending | |
| projects-project-list-row-edit | the pencil button opens the update page and is shown only with ROLE_PROJECT_SHOW and ROLE_PROJECT_UPDATE | /project | pending | |
| projects-project-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /project | pending | |
| projects-project-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /project | pending | |
| projects-project-create-title | the title reads Add project | /project/create | pending | |
| projects-project-create-initial | the new form starts with an empty Name and Is active checked | /project/create | pending | |
| projects-project-create-fields | the form shows Name, Description, Type, Status, Client and Is active, in that order | /project/create | pending | |
| projects-project-create-type-options | the Type field is a select of the project type list | /project/create | pending | |
| projects-project-create-status-options | the Status field is a select of the project status list | /project/create | pending | |
| projects-project-create-client-search | the Client field searches clients by the typed name, 200 ms after the last key, and shows a loading indicator while it searches | /project/create | pending | |
| projects-project-create-client-choice | the Client field keeps one client chosen from the search results | /project/create | pending | |
| projects-project-create-name-violation | a violation for name from the server shows under the Name field | /project/create | pending | |
| projects-project-create-description-violation | a violation for description from the server shows under the Description field | /project/create | pending | |
| projects-project-create-type-violation | a violation for type from the server shows under the Type field | /project/create | pending | |
| projects-project-create-status-violation | a violation for status from the server shows under the Status field | /project/create | pending | |
| projects-project-create-client-violation | a violation for client from the server shows under the Client field | /project/create | pending | |
| projects-project-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /project/create | pending | |
| projects-project-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /project/create | pending | |
| projects-project-create-success | a saved project opens its show page, with no message | /project/create | pending | |
| projects-project-create-buttons | the create form shows Submit and Back to list only, since a new project has no id | /project/create | pending | |
| projects-project-create-back-to-list | Back to list opens the list and is shown only with ROLE_PROJECT_LIST | /project/create | pending | |
| projects-project-create-rights | Submit is shown and the create page is not limited by a right | /project/create | pending | |
| projects-project-update-load | the form loads the project by its id and fills its fields with its values, the Client field with the client chosen | /project/1/update | pending | |
| projects-project-update-title | the title reads Edit project with the project's name in quotes | /project/1/update | pending | |
| projects-project-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /project/1/update | pending | |
| projects-project-update-violations | a violation for any field from the server shows under that field, as on the create form | /project/1/update | pending | |
| projects-project-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /project/1/update | pending | |
| projects-project-update-success | a saved project opens its show page, with no message | /project/1/update | pending | |
| projects-project-update-buttons | Show appears with the id and ROLE_PROJECT_SHOW, Back to list with ROLE_PROJECT_LIST, and Delete with ROLE_PROJECT_DELETE | /project/1/update | pending | |
| projects-project-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the project | /project/1/update | pending | |
| projects-project-update-delete-confirm | confirming Delete removes the project and opens the list | /project/1/update | pending | |
| projects-project-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the project | /project/1/update | pending | |
| projects-project-update-delete-other-error | another delete error shows its message above the form and keeps the project | /project/1/update | pending | |
| projects-project-show-title | the title is the project's name | /project/1/show | pending | |
| projects-project-show-tabs | the page has the tabs General information and History | /project/1/show | pending | |
| projects-project-show-fields | the General information tab lists Name, Description, Type, Status, Client, Is active, Created at, Updated at and Updated by | /project/1/show | pending | |
| projects-project-show-client-link | the Client field links to the client's show page | /project/1/show | pending | |
| projects-project-show-history | the History tab lists the project's changes with ID, Action, Username, Logged at and Changes | /project/1/show | pending | |
| projects-project-show-edit | Edit opens the update page and is shown only with ROLE_PROJECT_UPDATE | /project/1/show | pending | |
| projects-project-show-back-to-list | Back to list opens the list and is shown only with ROLE_PROJECT_LIST | /project/1/show | pending | |
| projects-project-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the project | /project/1/show | pending | |
| projects-project-show-delete-confirm | Delete is shown only with ROLE_PROJECT_DELETE, and confirming it opens the list | /project/1/show | pending | |
| projects-project-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /project/1/show | pending | |
| projects-project-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /project/1/show | pending | |
| projects-project-rights-menu | the Projects menu item is shown only with ROLE_PROJECT_LIST | /project | pending | |
| projects-project-rights-list-without-right | a user without ROLE_PROJECT_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /project | pending | |
| projects-task-list-columns | the list shows the columns ID, Name, Status, Project, Assignee, Deadline, Estimated time, Spent time, Is active, Created at, Updated at and Actions | /task | pending | |
| projects-task-list-empty | with no tasks the list shows no rows | /task | pending | |
| projects-task-list-rows | each row shows its ID, name, status name, project name, assignee name, deadline day, the estimated and spent times, a Yes or No chip for Is active, and the created and updated dates | /task | pending | |
| projects-task-list-filter-id | the ID filter sends the typed value as the id parameter | /task | pending | |
| projects-task-list-filter-name | the Name filter sends the trimmed value as the name parameter | /task | pending | |
| projects-task-list-filter-project | the Project filter sends the trimmed value as the project.name parameter | /task | pending | |
| projects-task-list-filter-assignee | the Assignee filter sends the trimmed value as the assignee.name parameter | /task | pending | |
| projects-task-list-filter-deadline | the Deadline filter sends deadline[after] as the start day and deadline[before] as the end day plus one day | /task | pending | |
| projects-task-list-filter-status | the Status filter is a multi-select of task statuses that sends the chosen ids as status.id | /task | pending | |
| projects-task-list-filter-status-from-address | statuses given in the address bar are selected in the Status filter when the list opens | /task | pending | |
| projects-task-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /task | pending | |
| projects-task-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /task | pending | |
| projects-task-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /task | pending | |
| projects-task-list-filter-clear | clearing a filter sends the list again without that filter | /task | pending | |
| projects-task-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /task | pending | |
| projects-task-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /task | pending | |
| projects-task-list-sort-status | sorting by Status sends order[status.id] as ASC or DESC | /task | pending | |
| projects-task-list-sort-project | sorting by Project sends order[project.name] as ASC or DESC | /task | pending | |
| projects-task-list-sort-assignee | sorting by Assignee sends order[assignee.name] as ASC or DESC | /task | pending | |
| projects-task-list-sort-deadline | sorting by Deadline sends order[deadline] as ASC or DESC | /task | pending | |
| projects-task-list-sort-time-estimated | sorting by Estimated time sends order[timeEstimated] as ASC or DESC | /task | pending | |
| projects-task-list-sort-time-spent | sorting by Spent time sends order[timeSpent] as ASC or DESC | /task | pending | |
| projects-task-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /task | pending | |
| projects-task-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /task | pending | |
| projects-task-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /task | pending | |
| projects-task-list-sort-default | with no column sorted no order parameter is sent | /task | pending | |
| projects-task-list-filter-from-address | filters given in the address bar, such as name, are applied when the list opens | /task | pending | |
| projects-task-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /task | pending | |
| projects-task-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /task | pending | |
| projects-task-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /task | pending | |
| projects-task-list-page-size | the list shows 30 rows per page and offers no other page size | /task | pending | |
| projects-task-list-page-first | page 1 sends no page parameter, and a later page sends page | /task | pending | |
| projects-task-list-add | the add button opens the create page and is shown to every signed-in user | /task | pending | |
| projects-task-list-row-show | the eye button opens the show page and is shown only with ROLE_TASK_SHOW | /task | pending | |
| projects-task-list-row-edit | the pencil button opens the update page and is shown only with ROLE_TASK_SHOW and ROLE_TASK_UPDATE | /task | pending | |
| projects-task-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /task | pending | |
| projects-task-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /task | pending | |
| projects-task-create-title | the title reads Add task | /task/create | pending | |
| projects-task-create-initial | the new form starts with an empty Name and Is active checked | /task/create | pending | |
| projects-task-create-fields | the form shows Name, Description, Status, Assignee, Deadline, Project, Estimated time, Spent time and Is active, in that order | /task/create | pending | |
| projects-task-create-status-options | the Status field is a select of the task status list | /task/create | pending | |
| projects-task-create-assignee-options | the Assignee field is a select of the user list | /task/create | pending | |
| projects-task-create-deadline-picker | the Deadline field opens a date picker, and a chosen day is saved at midnight of that day | /task/create | pending | |
| projects-task-create-project-options | the Project field is a select of the project list | /task/create | pending | |
| projects-task-create-number-fields | the Estimated time and Spent time fields send their values as numbers | /task/create | pending | |
| projects-task-create-name-violation | a violation for name from the server shows under the Name field | /task/create | pending | |
| projects-task-create-description-violation | a violation for description from the server shows under the Description field | /task/create | pending | |
| projects-task-create-status-violation | a violation for status from the server shows under the Status field | /task/create | pending | |
| projects-task-create-assignee-violation | a violation for assignee from the server shows under the Assignee field | /task/create | pending | |
| projects-task-create-deadline-violation | a violation for deadline from the server shows under the Deadline field | /task/create | pending | |
| projects-task-create-project-violation | a violation for project from the server shows under the Project field | /task/create | pending | |
| projects-task-create-time-estimated-violation | a violation for timeEstimated from the server shows under the Estimated time field | /task/create | pending | |
| projects-task-create-time-spent-violation | a violation for timeSpent from the server shows under the Spent time field | /task/create | pending | |
| projects-task-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /task/create | pending | |
| projects-task-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /task/create | pending | |
| projects-task-create-success | a saved task opens its show page, with no message | /task/create | pending | |
| projects-task-create-buttons | the create form shows Submit and Back to list only, since a new task has no id | /task/create | pending | |
| projects-task-create-back-to-list | Back to list opens the list and is shown only with ROLE_TASK_LIST | /task/create | pending | |
| projects-task-create-rights | Submit is shown and the create page is not limited by a right | /task/create | pending | |
| projects-task-update-load | the form loads the task by its id and fills its fields with its values | /task/1/update | pending | |
| projects-task-update-title | the title reads Task edit, with no task name, since its message has no name place | /task/1/update | pending | |
| projects-task-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /task/1/update | pending | |
| projects-task-update-violations | a violation for any field from the server shows under that field, as on the create form | /task/1/update | pending | |
| projects-task-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /task/1/update | pending | |
| projects-task-update-success | a saved task opens its show page, with no message | /task/1/update | pending | |
| projects-task-update-buttons | Show appears with the id and ROLE_TASK_SHOW, Back to list with ROLE_TASK_LIST, and Delete with ROLE_TASK_DELETE | /task/1/update | pending | |
| projects-task-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the task | /task/1/update | pending | |
| projects-task-update-delete-confirm | confirming Delete removes the task and opens the list | /task/1/update | pending | |
| projects-task-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the task | /task/1/update | pending | |
| projects-task-update-delete-other-error | another delete error shows its message above the form and keeps the task | /task/1/update | pending | |
| projects-task-show-title | the title is the task's name | /task/1/show | pending | |
| projects-task-show-tabs | the page has the tabs General information and History | /task/1/show | pending | |
| projects-task-show-fields | the General information tab lists Name, Description, Status, Deadline, Project, Assignee, Estimated time, Spent time, Is active, Created at, Updated at and Updated by | /task/1/show | pending | |
| projects-task-show-deadline | Deadline shows the day as DD-MM-YYYY, without the time | /task/1/show | pending | |
| projects-task-show-links | the Project field links to the project's show page, and the Assignee field links to the user's show page | /task/1/show | pending | |
| projects-task-show-history | the History tab lists the task's changes with ID, Action, Username, Logged at and Changes | /task/1/show | pending | |
| projects-task-show-edit | Edit opens the update page and is shown only with ROLE_TASK_UPDATE | /task/1/show | pending | |
| projects-task-show-back-to-list | Back to list opens the list and is shown only with ROLE_TASK_LIST | /task/1/show | pending | |
| projects-task-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the task | /task/1/show | pending | |
| projects-task-show-delete-confirm | Delete is shown only with ROLE_TASK_DELETE, and confirming it opens the list | /task/1/show | pending | |
| projects-task-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /task/1/show | pending | |
| projects-task-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /task/1/show | pending | |
| projects-task-rights-menu | the Tasks menu item is shown only with ROLE_TASK_LIST | /task | pending | |
| projects-task-rights-list-without-right | a user without ROLE_TASK_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /task | pending | |
| projects-document-list-columns | the list shows the columns ID, Name, Client, Is active, Created at, Updated at and Actions | /document | pending | |
| projects-document-list-empty | with no documents the list shows no rows | /document | pending | |
| projects-document-list-rows | each row shows its ID, name, client name, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /document | pending | |
| projects-document-list-filter-id | the ID filter sends the typed value as the id parameter | /document | pending | |
| projects-document-list-filter-name | the Name filter sends the trimmed value as the name parameter | /document | pending | |
| projects-document-list-filter-client | the Client filter sends the trimmed value as the client.name parameter | /document | pending | |
| projects-document-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /document | pending | |
| projects-document-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /document | pending | |
| projects-document-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /document | pending | |
| projects-document-list-filter-clear | clearing a filter sends the list again without that filter | /document | pending | |
| projects-document-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /document | pending | |
| projects-document-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /document | pending | |
| projects-document-list-sort-client | sorting by Client sends order[client.name] as ASC or DESC | /document | pending | |
| projects-document-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /document | pending | |
| projects-document-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /document | pending | |
| projects-document-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /document | pending | |
| projects-document-list-sort-default | with no column sorted no order parameter is sent | /document | pending | |
| projects-document-list-filter-from-address | filters given in the address bar, such as name, are applied when the list opens | /document | pending | |
| projects-document-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /document | pending | |
| projects-document-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /document | pending | |
| projects-document-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /document | pending | |
| projects-document-list-page-size | the list shows 30 rows per page and offers no other page size | /document | pending | |
| projects-document-list-page-first | page 1 sends no page parameter, and a later page sends page | /document | pending | |
| projects-document-list-add | the add button opens the create page and is shown to every signed-in user | /document | pending | |
| projects-document-list-row-show | the eye button opens the show page and is shown only with ROLE_DOCUMENT_SHOW | /document | pending | |
| projects-document-list-row-edit | the pencil button opens the update page and is shown only with ROLE_DOCUMENT_SHOW and ROLE_DOCUMENT_UPDATE | /document | pending | |
| projects-document-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /document | pending | |
| projects-document-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /document | pending | |
| projects-document-create-title | the title reads Add document | /document/create | pending | |
| projects-document-create-initial | the new form starts with an empty Name, no files and Is active checked | /document/create | pending | |
| projects-document-create-fields | the form shows Name, Client, Files and Is active, in that order | /document/create | pending | |
| projects-document-create-client-options | the Client field is a select of the client list and keeps one client | /document/create | pending | |
| projects-document-create-upload | choosing files sends each one at once to the files address, before the document is saved, and adds it to the Files list when the upload answers | /document/create | pending | |
| projects-document-create-upload-failure | a failed upload shows nothing: the failure is emitted and no part of the page handles it | /document/create | pending | |
| projects-document-create-file-delete-confirm | the Delete button of a file asks "Are you sure?" in the browser's own words, and confirming removes the file from the Files list of the form | /document/create | pending | |
| projects-document-create-file-delete-no-request | deleting a file in the form sends no delete request; the file leaves the form only, and it is kept on the server until the document is saved | /document/create | pending | |
| projects-document-create-file-cancel | cancelling the delete question keeps the file in the Files list | /document/create | pending | |
| projects-document-create-name-violation | a violation for name from the server shows under the Name field | /document/create | pending | |
| projects-document-create-client-violation | a violation for client from the server shows under the Client field | /document/create | pending | |
| projects-document-create-files-violation | a violation for files from the server shows under the Files field | /document/create | pending | |
| projects-document-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /document/create | pending | |
| projects-document-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /document/create | pending | |
| projects-document-create-success | a saved document opens its show page, with no message | /document/create | pending | |
| projects-document-create-buttons | the create form shows Submit and Back to list only, since a new document has no id | /document/create | pending | |
| projects-document-create-back-to-list | Back to list opens the list and is shown only with ROLE_DOCUMENT_LIST | /document/create | pending | |
| projects-document-create-rights | Submit is shown and the create page is not limited by a right | /document/create | pending | |
| projects-document-update-load | the form loads the document by its id, with its files in the Files list | /document/1/update | pending | |
| projects-document-update-title | the title reads Edit document with the document's name in quotes | /document/1/update | pending | |
| projects-document-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /document/1/update | pending | |
| projects-document-update-violations | a violation for any field from the server shows under that field, as on the create form | /document/1/update | pending | |
| projects-document-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /document/1/update | pending | |
| projects-document-update-success | a saved document opens its show page, with no message | /document/1/update | pending | |
| projects-document-update-buttons | Show appears with the id and ROLE_DOCUMENT_SHOW, Back to list with ROLE_DOCUMENT_LIST, and Delete with ROLE_DOCUMENT_DELETE | /document/1/update | pending | |
| projects-document-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the document | /document/1/update | pending | |
| projects-document-update-delete-confirm | confirming Delete removes the document and opens the list | /document/1/update | pending | |
| projects-document-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the document | /document/1/update | pending | |
| projects-document-update-delete-other-error | another delete error shows its message above the form and keeps the document | /document/1/update | pending | |
| projects-document-show-title | the title is the document's name | /document/1/show | pending | |
| projects-document-show-tabs | the page has the tabs General information, Files and History | /document/1/show | pending | |
| projects-document-show-fields | the General information tab lists Name, Client, Is active, Created at, Updated at and Updated by | /document/1/show | pending | |
| projects-document-show-client-link | the Client field links to the client's show page | /document/1/show | pending | |
| projects-document-show-files-tab | the Files tab lists the document's files with ID, Original name, Size, Mime type, Created at and a File download button | /document/1/show | pending | |
| projects-document-show-files-size | the Size column shows the size in human units, such as kB or MB | /document/1/show | pending | |
| projects-document-show-files-empty | a document with no files shows no files table | /document/1/show | pending | |
| projects-document-show-download | the File download button downloads the file with its original name, through the download address of the file | /document/1/show | pending | |
| projects-document-show-preview | no file preview is shown on any page: the preview component is registered but no page uses it | /document/1/show | pending | |
| projects-document-show-history | the History tab lists the document's changes with ID, Action, Username, Logged at and Changes | /document/1/show | pending | |
| projects-document-show-edit | Edit opens the update page and is shown only with ROLE_DOCUMENT_UPDATE | /document/1/show | pending | |
| projects-document-show-back-to-list | Back to list opens the list and is shown only with ROLE_DOCUMENT_LIST | /document/1/show | pending | |
| projects-document-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the document | /document/1/show | pending | |
| projects-document-show-delete-confirm | Delete is shown only with ROLE_DOCUMENT_DELETE, and confirming it opens the list | /document/1/show | pending | |
| projects-document-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /document/1/show | pending | |
| projects-document-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /document/1/show | pending | |
| projects-document-rights-menu | the Documents menu item is shown only with ROLE_DOCUMENT_LIST | /document | pending | |
| projects-document-rights-list-without-right | a user without ROLE_DOCUMENT_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /document | pending | |
