# Calendar and history

The calendar page at /calendar and the history page at /history of the old admin: the views, the period moves, the events and their dialog, the filters, the rights, and the history list.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| calendar-title | the page title reads Calendar | /calendar | pending | |
| calendar-default-view | the calendar opens in the Month view | /calendar | pending | |
| calendar-view-menu | the view menu offers Day, Week and Month and switches to the chosen view | /calendar | pending | |
| calendar-view-label | the view menu button shows the current view as Day, Week or Month | /calendar | pending | |
| calendar-today | the Today button moves the calendar to the current day | /calendar | pending | |
| calendar-prev | the left arrow moves the calendar back one month, week or day, as the view is | /calendar | pending | |
| calendar-next | the right arrow moves the calendar forward one month, week or day, as the view is | /calendar | pending | |
| calendar-title-month | in the Month view the title reads the month name and the year | /calendar | pending | |
| calendar-title-week-day | in the Week and Day views the title reads the month name, the day and the year | /calendar | pending | |
| calendar-load-month | the page requests the tasks of the month shown with status 1, ordered by deadline and 500 to a request, with deadline[after] as the first day of the month and deadline[before] as the first day of the next month, both as DD-MM-YYYY | /calendar | pending | |
| calendar-load-on-move | moving to another month requests that month's tasks again | /calendar | pending | |
| calendar-events-on-deadline | each task is shown on its deadline day with its name | /calendar | pending | |
| calendar-events-colour | each task is shown in the primary colour | /calendar | pending | |
| calendar-click-event | clicking an event opens a dialog with its name, its deadline, its description, its client, its assignee and its status | /calendar | pending | |
| calendar-event-client-link | the client name in the dialog links to the client's show page | /calendar | pending | |
| calendar-event-assignee-link | the assignee name in the dialog links to the user's show page | /calendar | pending | |
| calendar-event-edit | the pencil in the dialog opens the task's update page | /calendar | pending | |
| calendar-event-details | the More details button opens the task's show page | /calendar | pending | |
| calendar-event-close | the Close button closes the dialog without leaving the page | /calendar | pending | |
| calendar-click-more | the more link of a day opens that day in the Day view | /calendar | pending | |
| calendar-click-date | clicking a date opens that date in the Day view | /calendar | pending | |
| calendar-no-create | the calendar has no control that creates a task; a new task is made on the tasks list | /calendar | pending | |
| calendar-no-filter | the calendar has no filter of its own | /calendar | pending | |
| calendar-empty-month | a month with no tasks shows no events on its days and no message | /calendar | pending | |
| calendar-tasks-error | a failed tasks request shows no message on the calendar, because the error goes to the task store and the calendar has no error view; events already shown stay | /calendar | pending | |
| calendar-rights-menu | the Calendar menu item is shown only with ROLE_OTHER_CALENDAR | /calendar | pending | |
| calendar-rights-page | the calendar page itself checks only that the user is signed in | /calendar | pending | |
| calendar-history-title | the page title reads History list | /history | pending | |
| calendar-history-columns | the history list shows the columns Username, Action, Logged at, Object, Object ID and Changes | /history | pending | |
| calendar-history-empty | with no entries the history list shows no rows | /history | pending | |
| calendar-history-changes | the Changes column lists each changed property with its translated name and its new value | /history | pending | |
| calendar-history-logged-at | the Logged at column shows the date as DD-MM-YYYY | /history | pending | |
| calendar-history-filter-username | the Username filter sends the typed value as the username parameter | /history | pending | |
| calendar-history-filter-action | the Action filter sends the typed value as the action parameter | /history | pending | |
| calendar-history-filter-logged-at | the Logged at filter sends its value as the columnLoggedAt parameter, because that column is not in the date-column map of the list | /history | pending | |
| calendar-history-filter-object-id | the Object ID filter sends the typed value as the objectId parameter | /history | pending | |
| calendar-history-filter-object | the Object filter sends the typed value as the objectClass parameter | /history | pending | |
| calendar-history-filter-clear | clearing a filter sends the list again without that filter | /history | pending | |
| calendar-history-sort-username | sorting by Username sends order[username] as ASC or DESC | /history | pending | |
| calendar-history-sort-action | sorting by Action sends order[action] as ASC or DESC | /history | pending | |
| calendar-history-sort-logged-at | sorting by Logged at sends order[columnLoggedAt] as ASC or DESC, the column name as the list sends it | /history | pending | |
| calendar-history-sort-object-id | sorting by Object ID sends order[objectId] as ASC or DESC | /history | pending | |
| calendar-history-sort-object | sorting by Object sends order[objectClass] as ASC or DESC | /history | pending | |
| calendar-history-sort-default | with no column sorted no order parameter is sent | /history | pending | |
| calendar-history-paging | the history list shows 30 rows per page and offers no other page size | /history | pending | |
| calendar-history-page-first | page 1 sends no page parameter, and a later page sends page | /history | pending | |
| calendar-history-filter-from-address | filters given in the address bar, such as username, are applied when the history list opens | /history | pending | |
| calendar-history-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /history | pending | |
| calendar-history-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the history list opens | /history | pending | |
| calendar-history-sort-written-to-address | a column sorted in the history list is written to the address bar as orderBy.column and orderBy.ascending | /history | pending | |
| calendar-history-no-add | the history page has no add button | /history | pending | |
| calendar-history-no-row-actions | the history rows have no eye or pencil button | /history | pending | |
| calendar-history-rights | the Maintenance menu item with History is shown only with ROLE_HISTORY_LIST | /history | pending | |
| calendar-history-error | a failed history request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /history | pending | |
