# Mock API

A local stand-in for the admin API, built on json-server, so the portal runs
without the real backend.

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm run dev`        | Mock API on port 3000 and the portal on port 4200    |
| `npm run mock`       | Mock API only (use beside an `ng serve` you started) |
| `npm run mock:reset` | Restore the sample data; restart the mock afterwards |

Every account uses the password `Admin@123`:

| Email                    | Role                                           |
| ------------------------ | ---------------------------------------------- |
| `admin@example.com`      | Admin, full access                             |
| `operator@example.com`   | Operator for one location                      |
| `instructor@example.com` | Instructor                                     |
| `unassigned@example.com` | Operator with no location (pending assignment) |
| `newhire@example.com`    | First login, must set a password               |

The forgot-password code is always `12345`. No emails or payments are sent.

- Changes are saved to `db.json` (not committed). Sample dates are relative to
  the day it was generated, so reset when they go stale.
- Raw data can be browsed at <http://localhost:3000/db>.
- A call the mock does not know returns 404 `error_route_not_mocked` and is
  logged in the terminal. Add it under `routes/`.
- To use a real backend, swap `apiUrl` in `src/environments/environment.ts`.
