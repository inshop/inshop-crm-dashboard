# Dashboard

The dashboard page of the old admin: its title, its two bar charts and its six doughnut charts, and their data, states and rights.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| dashboard-title | the page title reads Dashboard | /dashboard | pending | |
| dashboard-request | the page requests /users/dashboard once when it mounts and uses the first item of its answer | /dashboard | pending | |
| dashboard-bar-clients-30 | the first bar chart is titled "New client for last 30 days" and shows one bar per name with its count from clients_30 | /dashboard | pending | |
| dashboard-bar-events-30 | the second bar chart is titled "Closed tasks for last 30 days" and shows one bar per name with its count from events_30 | /dashboard | pending | |
| dashboard-bar-axis | the bar charts start their value axis at zero and show no legend | /dashboard | pending | |
| dashboard-bar-hover | hovering a bar shows the chart's default tooltip with the name and the count, because the bar chart sets no tooltip option | /dashboard | pending | |
| dashboard-doughnut-user-7 | the doughnut chart "Closed tasks per user - 7 days" shows one slice per user name with its count from user_7 | /dashboard | pending | |
| dashboard-doughnut-user-30 | the doughnut chart "Closed tasks per user - 30 days" shows one slice per user name with its count from user_30 | /dashboard | pending | |
| dashboard-doughnut-user-365 | the doughnut chart "Closed tasks per user - 1 year" shows one slice per user name with its count from user_365 | /dashboard | pending | |
| dashboard-doughnut-user-time-7 | the doughnut chart "Spent time - 7 days (hours)" shows one slice per user name with its time from user_time_7 | /dashboard | pending | |
| dashboard-doughnut-user-time-30 | the doughnut chart "Spent time - 30 days (hours)" shows one slice per user name with its time from user_time_30 | /dashboard | pending | |
| dashboard-doughnut-user-time-365 | the doughnut chart "Spent time - 1 year (hours)" shows one slice per user name with its time from user_time_365 | /dashboard | pending | |
| dashboard-doughnut-colours | the slices of a doughnut chart take shades of one violet, rotated by slice | /dashboard | pending | |
| dashboard-doughnut-legend-count | each legend line of a doughnut chart shows its colour, its name and an empty count, because the count reads a key of the whole list | /dashboard | pending | |
| dashboard-doughnut-hover | hovering a slice shows the chart's default tooltip with the slice's name and count, because the doughnut chart sets no tooltip option | /dashboard | pending | |
| dashboard-doughnut-hover-colour | a hovered slice keeps its colour, because its hover colour is the same as its slice colour | /dashboard | pending | |
| dashboard-before-answer | before the answer arrives the charts show no data | /dashboard | pending | |
| dashboard-request-failure | a failed request shows no message and leaves the charts without data, because the request has no error handling | /dashboard | pending | |
| dashboard-no-right | a user without ROLE_USER_DASHBOARD is sent to / when the page mounts, and the page still sends its request | /dashboard | pending | |
| dashboard-no-right-loop | as the code reads, the sign-in page sends a signed-in user back to /dashboard, so the redirect to / repeats between the two pages | /dashboard | pending | |
| dashboard-no-filters | the dashboard has no filter, no link and no control of its own | /dashboard | pending | |
| dashboard-layout | the page uses the dashboard layout, with the header, the menu and the footer | /dashboard | pending | |
