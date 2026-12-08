# Student Records API (PHP + PDO + MySQL)

## Setup
1. Import `sql/schema.sql` in phpMyAdmin (or `mysql -u root -p < sql/schema.sql`).
2. Edit `config/database.php` if your DB password is not empty.
3. Replace `students_25.json` with your instructor's file, then run once:
   `php import.php`
4. Start the server from this folder: `php -S 127.0.0.1:8000`
5. Test: `bash test_requests.sh` (or use Postman).

## Endpoints (`/api/students.php`)
| Method | URL | Purpose |
|---|---|---|
| GET | `/api/students.php` | List (supports `program`, `search`, `limit`, `offset`) |
| GET | `/api/students.php?id=1` | One student |
| POST | `/api/students.php` | Create (JSON body) |
| PUT | `/api/students.php?id=1` | Replace all five fields |
| DELETE | `/api/students.php?id=1` | Delete |

Requires PHP 8.0+ with `pdo_mysql`.
