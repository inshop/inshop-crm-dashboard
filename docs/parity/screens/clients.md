# Clients

The client, contact and address pages of the old admin: their lists, forms, show pages, deletes and rights, and the contacts and addresses nested on a client's show page.

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-client-list-columns | the list shows the columns ID, Name, Contacts, Description, Labels, Is active, Created at, Updated at and Actions | /client | pending | |
| clients-client-list-empty | with no clients the list shows no rows | /client | pending | |
| clients-client-list-contacts | the Contacts column shows each contact's value with an icon for its type: phone, mobile, fax, envelope or Internet Explorer for types 1 to 5 | /client | pending | |
| clients-client-list-labels | the Labels column shows each label as a grey chip with its name | /client | pending | |
| clients-client-list-rows | each row shows its ID, name, description and a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /client | pending | |
| clients-client-list-filter-id | the ID filter sends the typed value as the id parameter | /client | pending | |
| clients-client-list-filter-name | the Name filter sends the trimmed value as the name parameter | /client | pending | |
| clients-client-list-filter-contacts | the Contacts filter sends the trimmed value as the contacts.value parameter | /client | pending | |
| clients-client-list-filter-description | the Description filter sends the trimmed value as the description parameter | /client | pending | |
| clients-client-list-filter-labels | the Labels filter is a multi-select of labels that sends the ids of the chosen labels as labels.id | /client | pending | |
| clients-client-list-filter-labels-from-address | labels given in the address bar are selected in the Labels filter when the list opens | /client | pending | |
| clients-client-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /client | pending | |
| clients-client-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /client | pending | |
| clients-client-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /client | pending | |
| clients-client-list-filter-clear | clearing a filter sends the list again without that filter | /client | pending | |
| clients-client-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /client | pending | |
| clients-client-list-sort-name | sorting by Name sends order[name] as ASC or DESC | /client | pending | |
| clients-client-list-sort-description | sorting by Description sends order[description] as ASC or DESC | /client | pending | |
| clients-client-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /client | pending | |
| clients-client-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /client | pending | |
| clients-client-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /client | pending | |
| clients-client-list-sort-not-offered | the Contacts and Labels columns cannot be sorted | /client | pending | |
| clients-client-list-sort-default | with no column sorted no order parameter is sent | /client | pending | |
| clients-client-list-filter-from-address | filters given in the address bar, such as name, are applied when the list opens | /client | pending | |
| clients-client-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /client | pending | |
| clients-client-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /client | pending | |
| clients-client-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /client | pending | |
| clients-client-list-page-size | the list shows 30 rows per page and offers no other page size | /client | pending | |
| clients-client-list-page-first | page 1 sends no page parameter, and a later page sends page | /client | pending | |
| clients-client-list-add | the add button opens the create page and is shown to every signed-in user | /client | pending | |
| clients-client-list-row-show | the eye button opens the show page and is shown only with ROLE_CLIENT_SHOW | /client | pending | |
| clients-client-list-row-edit | the pencil button opens the update page and is shown only with ROLE_CLIENT_SHOW and ROLE_CLIENT_UPDATE | /client | pending | |
| clients-client-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /client | pending | |
| clients-client-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /client | pending | |
| clients-client-create-title | the title reads Add client | /client/create | pending | |
| clients-client-create-initial | the new form starts with an empty Name and Is active checked | /client/create | pending | |
| clients-client-create-fields | the form shows Email, Name, Description, Labels and Is active, in that order; Email is stored as username | /client/create | pending | |
| clients-client-create-labels-options | the Labels field is a multi-select of the label list | /client/create | pending | |
| clients-client-create-email-violation | a violation for username from the server shows under the Email field | /client/create | pending | |
| clients-client-create-name-violation | a violation for name from the server shows under the Name field | /client/create | pending | |
| clients-client-create-description-violation | a violation for description from the server shows under the Description field | /client/create | pending | |
| clients-client-create-labels-violation | a violation for labels from the server shows under the Labels field | /client/create | pending | |
| clients-client-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /client/create | pending | |
| clients-client-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /client/create | pending | |
| clients-client-create-success | a saved client opens its show page, with no message | /client/create | pending | |
| clients-client-create-buttons | the create form shows Submit and Back to list only, since a new client has no id | /client/create | pending | |
| clients-client-create-back-to-list | Back to list opens the list and is shown only with ROLE_CLIENT_LIST | /client/create | pending | |
| clients-client-create-rights | Submit is shown and the create page is not limited by a right | /client/create | pending | |
| clients-client-update-load | the form loads the client by its id and fills Email, Name, Description, Labels and Is active with its values | /client/1/update | pending | |
| clients-client-update-title | the title reads Edit client with the client's name in quotes | /client/1/update | pending | |
| clients-client-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /client/1/update | pending | |
| clients-client-update-violations | a violation for any field from the server shows under that field, as on the create form | /client/1/update | pending | |
| clients-client-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /client/1/update | pending | |
| clients-client-update-success | a saved client opens its show page, with no message | /client/1/update | pending | |
| clients-client-update-contacts-not-on-form | the contacts and addresses of the client are not on the update form; they are changed on the show page | /client/1/update | pending | |
| clients-client-update-buttons | Show appears with the id and ROLE_CLIENT_SHOW, Back to list with ROLE_CLIENT_LIST, and Delete with ROLE_CLIENT_DELETE | /client/1/update | pending | |
| clients-client-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the client | /client/1/update | pending | |
| clients-client-update-delete-confirm | confirming Delete removes the client and opens the list | /client/1/update | pending | |
| clients-client-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the client | /client/1/update | pending | |
| clients-client-update-delete-other-error | another delete error shows its message above the form and keeps the client | /client/1/update | pending | |
| clients-client-show-title | the title is the client's name | /client/1/show | pending | |
| clients-client-show-tabs | the page has the tabs General information, Contacts, Addresses and History | /client/1/show | pending | |
| clients-client-show-fields | the General information tab lists Username, Name, Description, Labels, Is active, Created at, Updated at and Updated by | /client/1/show | pending | |
| clients-client-show-labels | the Labels field shows each label as a grey chip | /client/1/show | pending | |
| clients-client-show-history | the History tab lists the client's changes with ID, Action, Username, Logged at and Changes, and it reloads after a contact or address is saved or deleted | /client/1/show | pending | |
| clients-client-show-edit | Edit opens the update page and is shown only with ROLE_CLIENT_UPDATE | /client/1/show | pending | |
| clients-client-show-back-to-list | Back to list opens the list and is shown only with ROLE_CLIENT_LIST | /client/1/show | pending | |
| clients-client-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the client | /client/1/show | pending | |
| clients-client-show-delete-confirm | Delete is shown only with ROLE_CLIENT_DELETE, and confirming it opens the list | /client/1/show | pending | |
| clients-client-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /client/1/show | pending | |
| clients-client-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /client/1/show | pending | |
| clients-client-show-contacts-tab | the Contacts tab lists the client's contacts with ID, Contact, Type and an actions column | /client/1/show | pending | |
| clients-client-show-contact-add | the Add contact button opens a dialog with the contact form, linked to this client | /client/1/show | pending | |
| clients-client-show-contact-save | saving a new contact closes the dialog, shows the toast "Contact {value} was saved", and reloads the History tab | /client/1/show | pending | |
| clients-client-show-contact-edit | the pencil of a contact opens the same dialog with the contact's values and the title Edit contact with its value in quotes | /client/1/show | pending | |
| clients-client-show-contact-eye | the eye of a contact opens the contact's show page | /client/1/show | pending | |
| clients-client-show-contact-delete-cancel | the trash of a contact asks with the browser's confirmation, and cancelling keeps the contact | /client/1/show | pending | |
| clients-client-show-contact-delete-confirm | confirming the trash of a contact deletes it, shows the toast "Contact {value} was deleted", and reloads the History tab | /client/1/show | pending | |
| clients-client-show-contact-violation | a violation from the server on the contact form shows under its field, and the dialog stays open | /client/1/show | pending | |
| clients-client-show-contact-close | the Close button and the close icon close the contact dialog without saving | /client/1/show | pending | |
| clients-client-show-addresses-tab | the Addresses tab lists the client's addresses with ID, Postcode, Country name, City, Region, District, Street, Building, Apartment, Comment and an actions column | /client/1/show | pending | |
| clients-client-show-address-add | the Add address button opens a wider dialog with the address form, linked to this client | /client/1/show | pending | |
| clients-client-show-address-save | saving a new address closes the dialog and reloads the History tab, and its toast is built with the key address while the message reads entity, so the name is not filled as the code intends | /client/1/show | pending | |
| clients-client-show-address-edit | the pencil of an address opens the address form with the store's current address item, because the edit commits ADDRESS_SET_ITEM, which the address store does not define | /client/1/show | pending | |
| clients-client-show-address-eye | the eye of an address opens the address's show page | /client/1/show | pending | |
| clients-client-show-address-delete-cancel | the trash of an address asks with the browser's confirmation, and cancelling keeps the address | /client/1/show | pending | |
| clients-client-show-address-delete-confirm | confirming the trash of an address deletes it and reloads the History tab; its toast names the address by its value field, which an address does not have | /client/1/show | pending | |
| clients-client-show-address-violation | a violation from the server on the address form shows under its field, and the dialog stays open | /client/1/show | pending | |
| clients-client-show-address-close | the Close button and the close icon close the address dialog without saving | /client/1/show | pending | |
| clients-client-rights-menu | the Clients menu item is shown only with ROLE_CLIENT_LIST | /client | pending | |
| clients-client-rights-list-without-right | a user without ROLE_CLIENT_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /client | pending | |
| clients-contact-list-columns | the list shows the columns ID, Contact, Type, Is active, Created at, Updated at and Actions | /contact | pending | |
| clients-contact-list-empty | with no contacts the list shows no rows | /contact | pending | |
| clients-contact-list-rows | each row shows its ID, value, contact type name, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /contact | pending | |
| clients-contact-list-filter-id | the ID filter sends the typed value as the id parameter | /contact | pending | |
| clients-contact-list-filter-value | the Contact filter sends the trimmed value as the value parameter | /contact | pending | |
| clients-contact-list-filter-type | the Type filter sends the trimmed value as the contactType.name parameter | /contact | pending | |
| clients-contact-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /contact | pending | |
| clients-contact-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /contact | pending | |
| clients-contact-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /contact | pending | |
| clients-contact-list-filter-clear | clearing a filter sends the list again without that filter | /contact | pending | |
| clients-contact-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-value | sorting by Contact sends order[value] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-type | sorting by Type sends order[contactType.name] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /contact | pending | |
| clients-contact-list-sort-default | with no column sorted no order parameter is sent | /contact | pending | |
| clients-contact-list-filter-from-address | filters given in the address bar, such as value, are applied when the list opens | /contact | pending | |
| clients-contact-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /contact | pending | |
| clients-contact-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /contact | pending | |
| clients-contact-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /contact | pending | |
| clients-contact-list-page-size | the list shows 30 rows per page and offers no other page size | /contact | pending | |
| clients-contact-list-page-first | page 1 sends no page parameter, and a later page sends page | /contact | pending | |
| clients-contact-list-add | the add button opens the create page and is shown to every signed-in user | /contact | pending | |
| clients-contact-list-row-show | the eye button opens the show page and is shown only with ROLE_CONTACT_SHOW | /contact | pending | |
| clients-contact-list-row-edit | the pencil button opens the update page and is shown only with ROLE_CONTACT_SHOW and ROLE_CONTACT_UPDATE | /contact | pending | |
| clients-contact-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /contact | pending | |
| clients-contact-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /contact | pending | |
| clients-contact-create-title | the title reads Add contact | /contact/create | pending | |
| clients-contact-create-initial | the new form starts with an empty Contact and Is active checked | /contact/create | pending | |
| clients-contact-create-fields | the form shows Contact, Type and Is active, in that order | /contact/create | pending | |
| clients-contact-create-type-options | the Type field is a select of the contact type list | /contact/create | pending | |
| clients-contact-create-value-violation | a violation for value from the server shows under the Contact field | /contact/create | pending | |
| clients-contact-create-type-violation | a violation for contactType from the server shows under the Type field | /contact/create | pending | |
| clients-contact-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /contact/create | pending | |
| clients-contact-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /contact/create | pending | |
| clients-contact-create-success | a saved contact opens its show page, with no message | /contact/create | pending | |
| clients-contact-create-no-client | a contact made on this page is linked to no client, since the page sends no client | /contact/create | pending | |
| clients-contact-create-buttons | the create form shows Submit and Back to list only, since a new contact has no id | /contact/create | pending | |
| clients-contact-create-rights | Submit is shown and the create page is not limited by a right | /contact/create | pending | |
| clients-contact-update-load | the form loads the contact by its id and fills Contact, Type and Is active with its values | /contact/1/update | pending | |
| clients-contact-update-title | the title reads Edit contact with the contact's value in quotes | /contact/1/update | pending | |
| clients-contact-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /contact/1/update | pending | |
| clients-contact-update-violations | a violation for any field from the server shows under that field, as on the create form | /contact/1/update | pending | |
| clients-contact-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /contact/1/update | pending | |
| clients-contact-update-success | a saved contact opens its show page, with no message | /contact/1/update | pending | |
| clients-contact-update-buttons | Show appears with the id and ROLE_CONTACT_SHOW, Back to list with ROLE_CONTACT_LIST, and Delete with ROLE_CONTACT_DELETE | /contact/1/update | pending | |
| clients-contact-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the contact | /contact/1/update | pending | |
| clients-contact-update-delete-confirm | confirming Delete removes the contact and opens the list | /contact/1/update | pending | |
| clients-contact-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the contact | /contact/1/update | pending | |
| clients-contact-update-delete-other-error | another delete error shows its message above the form and keeps the contact | /contact/1/update | pending | |
| clients-contact-show-title | no title is shown, since the title reads the item's name field, which a contact does not have | /contact/1/show | pending | |
| clients-contact-show-tabs | the page has the tabs General information and History | /contact/1/show | pending | |
| clients-contact-show-fields | the General information tab lists Contact, Type, Clients, Is active, Created at, Updated at and Updated by | /contact/1/show | pending | |
| clients-contact-show-clients-link | each client in the Clients field links to that client's show page | /contact/1/show | pending | |
| clients-contact-show-history | the History tab lists the contact's changes with ID, Action, Username, Logged at and Changes | /contact/1/show | pending | |
| clients-contact-show-edit | Edit opens the update page and is shown only with ROLE_CONTACT_UPDATE | /contact/1/show | pending | |
| clients-contact-show-back-to-list | Back to list opens the list and is shown only with ROLE_CONTACT_LIST | /contact/1/show | pending | |
| clients-contact-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the contact | /contact/1/show | pending | |
| clients-contact-show-delete-confirm | Delete is shown only with ROLE_CONTACT_DELETE, and confirming it opens the list | /contact/1/show | pending | |
| clients-contact-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /contact/1/show | pending | |
| clients-contact-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /contact/1/show | pending | |
| clients-contact-rights-menu | the Contacts menu item is shown only with ROLE_CONTACT_LIST | /contact | pending | |
| clients-contact-rights-list-without-right | a user without ROLE_CONTACT_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /contact | pending | |
| clients-address-list-columns | the list shows the columns ID, Postcode, Country, City, Region, District, Street, Building, Apartment, Comment, Is active, Created at, Updated at and Actions | /address | pending | |
| clients-address-list-empty | with no addresses the list shows no rows | /address | pending | |
| clients-address-list-rows | each row shows its ID, postcode, country name, city, region, district, street, building, apartment and comment, a Yes or No chip for Is active, and the created and updated dates as DD-MM-YYYY | /address | pending | |
| clients-address-list-filter-id | the ID filter sends the typed value as the id parameter | /address | pending | |
| clients-address-list-filter-post-code | the Postcode filter sends the trimmed value as the postCode parameter | /address | pending | |
| clients-address-list-filter-country | the Country name filter sends the trimmed value as the country.name parameter | /address | pending | |
| clients-address-list-filter-city | the City filter sends the trimmed value as the city parameter | /address | pending | |
| clients-address-list-filter-region | the Region filter sends the trimmed value as the region parameter | /address | pending | |
| clients-address-list-filter-district | the District filter sends the trimmed value as the district parameter | /address | pending | |
| clients-address-list-filter-street | the Street filter sends the trimmed value as the street parameter | /address | pending | |
| clients-address-list-filter-building | the Building filter sends the trimmed value as the building parameter | /address | pending | |
| clients-address-list-filter-apartment | the Apartment filter sends the trimmed value as the apartment parameter | /address | pending | |
| clients-address-list-filter-comment | the Comment filter sends the trimmed value as the comment parameter | /address | pending | |
| clients-address-list-filter-is-active | the Is active filter sends the chosen value as the isActive parameter | /address | pending | |
| clients-address-list-filter-created-at | the Created at filter sends createdAt[after] and createdAt[before] for the chosen days | /address | pending | |
| clients-address-list-filter-updated-at | the Updated at filter sends updatedAt[after] and updatedAt[before] for the chosen days | /address | pending | |
| clients-address-list-filter-clear | clearing a filter sends the list again without that filter | /address | pending | |
| clients-address-list-sort-id | sorting by ID sends order[id] as ASC or DESC | /address | pending | |
| clients-address-list-sort-post-code | sorting by Postcode sends order[postCode] as ASC or DESC | /address | pending | |
| clients-address-list-sort-country | sorting by Country name sends order[country.name] as ASC or DESC | /address | pending | |
| clients-address-list-sort-city | sorting by City sends order[city] as ASC or DESC | /address | pending | |
| clients-address-list-sort-region | sorting by Region sends order[region] as ASC or DESC | /address | pending | |
| clients-address-list-sort-district | sorting by District sends order[district] as ASC or DESC | /address | pending | |
| clients-address-list-sort-street | sorting by Street sends order[street] as ASC or DESC | /address | pending | |
| clients-address-list-sort-building | sorting by Building sends order[building] as ASC or DESC | /address | pending | |
| clients-address-list-sort-apartment | sorting by Apartment sends order[apartment] as ASC or DESC | /address | pending | |
| clients-address-list-sort-comment | sorting by Comment sends order[comment] as ASC or DESC | /address | pending | |
| clients-address-list-sort-is-active | sorting by Is active sends order[isActive] as ASC or DESC | /address | pending | |
| clients-address-list-sort-created-at | sorting by Created at sends order[createdAt] as ASC or DESC | /address | pending | |
| clients-address-list-sort-updated-at | sorting by Updated at sends order[updatedAt] as ASC or DESC | /address | pending | |
| clients-address-list-sort-default | with no column sorted no order parameter is sent | /address | pending | |
| clients-address-list-filter-from-address | filters given in the address bar, such as city, are applied when the list opens | /address | pending | |
| clients-address-list-page-from-address | a page number in the address bar opens that page, and page 1 is not written to the address bar | /address | pending | |
| clients-address-list-sort-from-address | orderBy.column and orderBy.ascending given in the address bar are applied when the list opens | /address | pending | |
| clients-address-list-sort-written-to-address | a column sorted in the list is written to the address bar as orderBy.column and orderBy.ascending | /address | pending | |
| clients-address-list-page-size | the list shows 30 rows per page and offers no other page size | /address | pending | |
| clients-address-list-page-first | page 1 sends no page parameter, and a later page sends page | /address | pending | |
| clients-address-list-add | the add button opens the create page and is shown to every signed-in user | /address | pending | |
| clients-address-list-row-show | the eye button opens the show page and is shown only with ROLE_ADDRESS_SHOW | /address | pending | |
| clients-address-list-row-edit | the pencil button opens the update page and is shown only with ROLE_ADDRESS_SHOW and ROLE_ADDRESS_UPDATE | /address | pending | |
| clients-address-list-no-bulk | the list has no row selection and no bulk action, and no delete control in a row | /address | pending | |
| clients-address-list-error | a failed list request shows no message, because it commits an error mutation named with the entity's upper-case name, which the store does not define | /address | pending | |
| clients-address-create-title | the title reads Add address | /address/create | pending | |
| clients-address-create-initial | the new form starts with Is active checked and no country chosen | /address/create | pending | |
| clients-address-create-fields | the form shows Country, City, Region, District, Postcode, Street, Building, Apartment, Comment and Is active | /address/create | pending | |
| clients-address-create-country-options | the Country field is a select of the country list | /address/create | pending | |
| clients-address-create-country-violation | a violation for country from the server shows under the Country field | /address/create | pending | |
| clients-address-create-city-violation | a violation for city from the server shows under the City field | /address/create | pending | |
| clients-address-create-post-code-violation | a violation for postCode from the server shows under the Postcode field | /address/create | pending | |
| clients-address-create-comment-violation | a violation for comment from the server shows under the Comment field | /address/create | pending | |
| clients-address-create-region-violation | a violation for region from the server shows under the Region field | /address/create | pending | |
| clients-address-create-district-violation | a violation for district from the server shows under the District field | /address/create | pending | |
| clients-address-create-street-violation | a violation for street from the server shows under the Street field | /address/create | pending | |
| clients-address-create-building-violation | a violation for building from the server shows under the Building field | /address/create | pending | |
| clients-address-create-apartment-violation | a violation for apartment from the server shows under the Apartment field | /address/create | pending | |
| clients-address-create-is-active-violation | a violation for is active from the server shows under the Is active checkbox | /address/create | pending | |
| clients-address-create-server-error | an error from the server with no field violations shows its message in an alert above the form | /address/create | pending | |
| clients-address-create-success | a saved address opens its show page, with no message | /address/create | pending | |
| clients-address-create-buttons | the create form shows Submit and Back to list only, since a new address has no id | /address/create | pending | |
| clients-address-create-rights | Submit is shown and the create page is not limited by a right | /address/create | pending | |
| clients-address-update-load | the form loads the address by its id and fills its fields with its values | /address/1/update | pending | |
| clients-address-update-title | the title reads Edit address with the address's id in quotes | /address/1/update | pending | |
| clients-address-update-missing | an id the API does not know opens the Nuxt error page with status 404 | /address/1/update | pending | |
| clients-address-update-violations | a violation for any field from the server shows under that field, as on the create form | /address/1/update | pending | |
| clients-address-update-server-error | an error from the server with no field violations shows its message in an alert above the form | /address/1/update | pending | |
| clients-address-update-success | a saved address opens its show page, with no message | /address/1/update | pending | |
| clients-address-update-buttons | Show appears with the id and ROLE_ADDRESS_SHOW, Back to list with ROLE_ADDRESS_LIST, and Delete with ROLE_ADDRESS_DELETE | /address/1/update | pending | |
| clients-address-update-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the address | /address/1/update | pending | |
| clients-address-update-delete-confirm | confirming Delete removes the address and opens the list | /address/1/update | pending | |
| clients-address-update-delete-conflict | a delete the API refuses with 409 shows "Not possible to remove. This record has relations." above the form and keeps the address | /address/1/update | pending | |
| clients-address-update-delete-other-error | another delete error shows its message above the form and keeps the address | /address/1/update | pending | |
| clients-address-show-title | no title is shown, since the title reads the item's name field, which an address does not have | /address/1/show | pending | |
| clients-address-show-tabs | the page has the tabs General information and History | /address/1/show | pending | |
| clients-address-show-fields | the General information tab lists Clients, Postcode, Country, City, Region, District, Street, Building, Apartment, Comment, Is active, Created at, Updated at and Updated by | /address/1/show | pending | |
| clients-address-show-country-link | the Country field links to the country's show page | /address/1/show | pending | |
| clients-address-show-clients-link | each client in the Clients field links to that client's show page | /address/1/show | pending | |
| clients-address-show-history | the History tab lists the address's changes with ID, Action, Username, Logged at and Changes | /address/1/show | pending | |
| clients-address-show-edit | Edit opens the update page and is shown only with ROLE_ADDRESS_UPDATE | /address/1/show | pending | |
| clients-address-show-back-to-list | Back to list opens the list and is shown only with ROLE_ADDRESS_LIST | /address/1/show | pending | |
| clients-address-show-delete-cancel | Delete asks with the browser's confirmation, and cancelling keeps the address | /address/1/show | pending | |
| clients-address-show-delete-confirm | Delete is shown only with ROLE_ADDRESS_DELETE, and confirming it opens the list | /address/1/show | pending | |
| clients-address-show-delete-conflict | a delete the API refuses with 409 shows no message on the show page, which has no error view | /address/1/show | pending | |
| clients-address-show-missing | an id the API does not know opens the Nuxt error page with status 404 | /address/1/show | pending | |
| clients-address-rights-menu | the Address menu item is shown only with ROLE_ADDRESS_LIST | /address | pending | |
| clients-address-rights-list-without-right | a user without ROLE_ADDRESS_LIST who opens the list address is not sent away: the page checks only that the user is signed in | /address | pending | |
