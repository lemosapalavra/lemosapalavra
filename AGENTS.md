# Project Architecture

- Keep daily activity selection in `activityRotation.ts`; this makes yearly coverage independently testable and prevents hidden activities.
- Keep all age-range content controls in the single administrator configuration page; this prevents scattered, inconsistent access settings.
- Version icon configuration storage when replacing the active icon set; this prevents older browser preferences from restoring obsolete icons.
- Share the music and praise catalog between Veja and Ouça; this keeps administrator visibility controls consistent across both pages.
- Test the quiz HTTP handler with isolated auth and RPC doubles; regression tests must not change real users or balances, and mocked idempotence is not proof of live SQL behavior.
- Verify the caller's admin role with a user-scoped client before creating the privileged client in `admin-delete-user`; protect every admin account and test deletion only with isolated auth and API doubles.
