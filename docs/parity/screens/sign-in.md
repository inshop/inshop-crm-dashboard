# Sign-in and the shell

The sign-in page, the header, the menu, the footer and sign-out of the old admin, read from its own pages, layouts, middleware, plugins and store.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| sign-in-form-fields | the form shows a Username field, a Password field and a Sign in button | / | pending | |
| sign-in-form-prefilled | the form starts with the values demo in Username and demo in Password | / | pending | |
| sign-in-title | the toolbar of the form reads Sign in to start the session | / | pending | |
| sign-in-no-shell | the sign-in page shows no header and no menu, only the footer | / | pending | |
| sign-in-no-client-validation | the form has no check before sending: an empty Username or Password goes to the login API as typed | / | pending | |
| sign-in-enter-submits | pressing Enter in a field submits the form | / | pending | |
| sign-in-wrong-credentials | a wrong username or password shows "Username or password is incorrect" under both fields and stays on the page | / | pending | |
| sign-in-network-error | any failed login, including a network failure, shows the same "Username or password is incorrect" message | / | pending | |
| sign-in-error-clears | a new sign-in attempt clears the previous error before it is sent | / | pending | |
| sign-in-success | a correct sign-in stores the token, the refresh token and the roles in cookies and opens /dashboard | / | pending | |
| sign-in-logo-link | the logo links to inshopcrm.com and opens in a new tab | / | pending | |
| sign-in-page-title | the browser title is "Homepage title - v2" | / | pending | |
| sign-in-signed-in-redirect | a signed-in user who opens / is sent to /dashboard | / | pending | |
| sign-in-signed-out-page | a page opened with no valid token, such as /dashboard, clears the stored token and sends the user to / | /dashboard | pending | |
| sign-in-token-expiry | a token whose expiry has passed counts as no token: the next page opened sends the user to / | /dashboard | pending | |
| sign-in-refresh-not-used | no token refresh runs: the refresh action of the auth store is never dispatched | /dashboard | pending | |
| sign-in-401-signs-out | a 401 answer from the API signs the user out and sends them to / | /dashboard | pending | |
| sign-in-404-error-page | a 404 answer from the API opens the Nuxt error page with status 404 | /dashboard | pending | |
| sign-in-not-found-page | an address with no page opens the Nuxt default not-found page | /no-such-page | pending | |
| sign-in-shell-header-bar | the header is a primary-colour bar with a menu button, the title Inshop CRM, the signed-in user's name and a power button | /dashboard | pending | |
| sign-in-shell-header-title-small | the title Inshop CRM is hidden on small screens (sm and smaller) | /dashboard | pending | |
| sign-in-shell-header-name | the name in the header is the name in the signed-in token | /dashboard | pending | |
| sign-in-shell-menu-button | the menu button opens and closes the navigation drawer | /dashboard | pending | |
| sign-in-shell-menu-narrow-screen | on a narrow screen the menu button still opens and closes the drawer | /dashboard | pending | |
| sign-in-shell-menu-dashboard | the Dashboard item is shown only with ROLE_USER_DASHBOARD and opens /dashboard | /dashboard | pending | |
| sign-in-shell-menu-calendar | the Calendar item is shown only with ROLE_OTHER_CALENDAR and opens /calendar | /dashboard | pending | |
| sign-in-shell-menu-clients | the Clients item is shown only with ROLE_CLIENT_LIST and opens /client | /dashboard | pending | |
| sign-in-shell-menu-projects | the Projects item is shown only with ROLE_PROJECT_LIST and opens /project | /dashboard | pending | |
| sign-in-shell-menu-tasks | the Tasks item is shown only with ROLE_TASK_LIST and opens /task | /dashboard | pending | |
| sign-in-shell-menu-documents | the Documents item is shown only with ROLE_DOCUMENT_LIST and opens /document | /dashboard | pending | |
| sign-in-shell-menu-contacts-group | the Contacts group is listed when ROLE_CONTACT_LIST or ROLE_ADDRESS_LIST is held, and its header only opens and closes it | /dashboard | pending | |
| sign-in-shell-menu-contacts-item | the Contacts item in that group is shown only with ROLE_CONTACT_LIST and opens /contact | /dashboard | pending | |
| sign-in-shell-menu-address-item | the Address item in that group is shown only with ROLE_ADDRESS_LIST and opens /address | /dashboard | pending | |
| sign-in-shell-menu-dictionaries-group | the Dictionaries group is listed when one of its six items is held, and lists only the items whose rights are held | /dashboard | pending | |
| sign-in-shell-menu-users-group | the Users group is listed when ROLE_USER_LIST or ROLE_GROUP_LIST is held, with its Users item for /user and its Groups item for /group | /dashboard | pending | |
| sign-in-shell-menu-maintenance-group | the Maintenance group is listed when ROLE_HISTORY_LIST is held and its History item opens /history | /dashboard | pending | |
| sign-in-shell-menu-group-closed | a group that is closed hides its items, and an open group shows them | /dashboard | pending | |
| sign-in-shell-menu-no-active-highlight | the item of the page open is not highlighted and its group is not opened when the page loads, because the comparison is between a path and a route name | /dashboard | pending | |
| sign-in-shell-menu-hidden-by-right | an item whose right is not held is not listed at all | /dashboard | pending | |
| sign-in-shell-tasks-reminder-request | with ROLE_TASK_LIST the layout requests the deadline tasks once when it mounts; without that right no request is sent | /dashboard | pending | |
| sign-in-shell-tasks-reminder-dialog | a non-empty answer opens the dialog "Reminders about deadlines" | /dashboard | pending | |
| sign-in-shell-tasks-reminder-empty | an empty answer opens no dialog | /dashboard | pending | |
| sign-in-shell-tasks-reminder-columns | the reminder table shows ID, Name, Client, Assignee, Status, Deadline, Created at and an eye button | /dashboard | pending | |
| sign-in-shell-tasks-reminder-open-task | the eye button closes the dialog and opens the task's show page | /dashboard | pending | |
| sign-in-shell-tasks-reminder-close | the close icon closes the dialog and shows no task | /dashboard | pending | |
| sign-in-shell-footer-text | the footer shows the current year, "Inshop CRM, v3.0.1" and "Powered by Inshop Group" | /dashboard | pending | |
| sign-in-shell-footer-links | the Inshop CRM link opens inshopcrm.com in a new tab, and the Inshop Group link opens inshopgroup.com in the same tab | /dashboard | pending | |
| sign-in-shell-footer-narrow | on a narrow screen the two footer parts stack on separate lines | /dashboard | pending | |
| sign-in-shell-footer-on-sign-in | the sign-in page shows the same footer as the pages after it | / | pending | |
| sign-in-shell-sign-out | the power button removes the token, refresh token and roles from the cookies and sends the user to / | /dashboard | pending | |
| sign-in-shell-token-header | a request made with an unexpired token carries it as a Bearer authorization header; an expired token is not sent | /dashboard | pending | |
| sign-in-shell-loading-overlay | no loading overlay is shown during requests, because the Loader component is not used by any page or layout | /dashboard | pending | |
| sign-in-shell-no-language-switch | there is no language or theme switch; the only locale of the admin is English | /dashboard | pending | |
