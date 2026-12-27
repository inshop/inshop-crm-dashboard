# Users and groups

The users of the admin and the groups they belong to. Who may do what is decided in one place, `src/components/rights.ts` (rule 11).

- Page paths: `/<e>`, `/<e>/create`, `/<e>/:id/show` and `/<e>/:id/update` for `user` and `group`.
- Section folder: `src/sections/users/`.
- Parity area: `parity/screens/users/`.
- Shared pieces from ARCHITECTURE.md: the table (rule 5), the form fields (rule 6), the page frame (rule 7), the show page (rule 8), the generated client (rule 9), rights (rule 11), the language file (rule 12).
- Screens, texts, errors and rights are those of the old admin as recorded in `parity/screens/users/`. This file adds no field, column or role.
