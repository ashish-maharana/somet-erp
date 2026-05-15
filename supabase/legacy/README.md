# Legacy Schema Handling

The old public tables remain untouched during the rebuild. They are used only as migration input:

- `inquiries`
- `operations`
- `design_files`
- `supervisor_visits`
- `service_requests`
- `service_visits`
- `profiles`

The new ERP schema uses `erp_` prefixed normalized tables. Run migration scripts only after backing up the Supabase database.
